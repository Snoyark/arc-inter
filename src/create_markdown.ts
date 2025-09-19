const argv = require('minimist')(process.argv.slice(2))
import * as fs from 'fs'
import { get_relevant_info_from_arcade } from './get_relevant_info_from_arcade'
import { CachedOpenAIClient } from './clients/cached-openai-client'
import  { Promise as Bluebird } from 'bluebird'
import { StepAnalysis, stepAnalysisSchema } from './schemas/step-schema'
import { get_image_details } from './get_image_details'

import * as dotenv from 'dotenv';
dotenv.config();

const main = async () => {
  const { file, md_path }: { file: string, md_path: string | undefined } = argv

  if (!file) {
    throw new Error('Please provide a flow file')
  }

  // get the flow file
  const flow = JSON.parse(fs.readFileSync(file, 'utf8'))
  const steps = await get_relevant_info_from_arcade(flow)
  // call openai with it
  const client = new CachedOpenAIClient(undefined, {
    cacheDir: './.openai-cache',
    ttlMs: 7 * 24 * 60 * 60 * 1000 // Cache for 7 days
  });

  // send each individual step first so we can cache that, and then we can send the summary afterwards without caching
  const step_analysis = await Bluebird.map(steps, async (step: any) => {
    // return await client.chatCompletion({
    //    model: 'gpt-4o',
    //   messages: [
    //     {
    //       role: 'system',
    //       content: `You are analyzing steps from a web automation flow. For VIDEO steps, 
    //       * describe what happens in 10% increments (0, 0.1, 0.2, etc.). These should be keys in a JSON object that go like 0.0, 0.1, 0.2, etc.
    //       * provide an overall description in this json object
    //       * If there is no video, simply return an empty description. 
    //       For IMAGE steps, provide a description of what is happening.`
    //     },
    //     {
    //       role: 'user',
    //       content: `Analyze this step: ${JSON.stringify(step)}`
    //     }
    //   ],
    // })
    return await client.chatCompletionWithJsonSchema<StepAnalysis>({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are analyzing steps from a web automation flow. For VIDEO steps, describe what happens in 10% increments (0, 0.1, 0.2, etc.) and provide an overall description. Video steps are defined by the presence of a video_url. If there is no video_url or image_url, act like a video and return an empty description. For IMAGE steps (steps with an image_url), provide a description of what is happening.'
        },
        {
          role: 'user',
          content: `Analyze this step: ${JSON.stringify(step)}`
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'step_analysis',
          schema: stepAnalysisSchema,
          strict: false,
        }
      }
    })
  }, { concurrency: 1 })

  // move the video stuff around
  // assume that some videos don't have any info
  let index = 0
  const seen_videos: { [key: string]: any } = {}
  // while (index < step_analysis.length) {
  //   const original_step = steps[index]
  //   if (original_step.video_url) {
  //     const step = step_analysis[index]
  //     console.log(JSON.stringify(step))
  //     // has a startTimeFrac and endTimeFrac, and asset_id
  //     const asset_id: string = original_step.asset_id
  //     if (!(asset_id in seen_videos)) {
  //       seen_videos[asset_id] = step.content.video
  //     }
  //     const start = (Math.ceil(original_step.startTimeFrac * 10) / 10).toFixed(1);
  //     const end = (Math.ceil(original_step.endTimeFrac * 10) / 10).toFixed(1);
  //     const descriptions = []
  //     for (let i = start; i <= end; i += 0.1) {
  //       descriptions.push(seen_videos[asset_id][i])
  //     }
  //     if (step.content.video !== undefined) {
  //       step.content.video.overall_description = descriptions.join('\n')
  //       step_analysis[index] = step
  //     } else {
  //       console.log('no video, when we should have had one. Index:', index)
  //     }
  //   }
  //   index += 1
  // }

  let markdown_content = await client.chatCompletion({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are analyzing steps from a web automation flow. Your goal is to list out the actions the user did (such as "Clicked on this button", "Searched for X". End the response with an overall summary of what happened. The entire response should be valid Markdown.'
      },
      {
        role: 'user',
        content: `Analyze these steps: ${JSON.stringify(step_analysis)}`
      }
    ],
  })

  const image_metadata = get_image_details(flow)
  const image_response = await client.generateImageFromDetails(image_metadata)
  const dl_image_response = await fetch(image_response[0].url)
  const local_file = './image.png'
  if (dl_image_response.ok) {
    const image_data = await dl_image_response.arrayBuffer()
    fs.writeFileSync(local_file, Buffer.from(image_data))
  }

  markdown_content = `![Marketing image](${local_file})\n\n${markdown_content}`

  // write to a markdown file with markdown_content
  fs.writeFileSync(md_path ?? 'output.md', markdown_content)

  // finish
  console.log('done')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
}).then(() => {
  process.exit(0)
})