const argv = require('minimist')(process.argv.slice(2))
import * as fs from 'fs'
import { get_relevant_info_from_arcade } from './get_relevant_info_from_arcade'
import { CachedOpenAIClient } from './clients/cached-openai-client'
import * as Bluebird from 'bluebird'
import { StepAnalysis, stepAnalysisSchema } from './schemas/step-schema'

const main = async () => {
  const { file, md_path }: { file: string, md_path: string | undefined } = argv
  // get the flow file
  const steps = await get_relevant_info_from_arcade(file)
  // call openai with it
  const client = new CachedOpenAIClient(undefined, {
    cacheDir: './.openai-cache',
    ttlMs: 7 * 24 * 60 * 60 * 1000 // Cache for 7 days
  });

  // send each individual step first so we can cache that, and then we can send the summary afterwards without caching
  const step_analysis = await Bluebird.map(steps, async (step: any) => {
    return await client.chatCompletionWithJsonSchema<StepAnalysis>({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are analyzing steps from a web automation flow. For VIDEO steps, describe what happens in 10% increments (0, 0.1, 0.2, etc.) and provide an overall description. If there is no video, simply return an empty description. For IMAGE steps, provide a description of what is happening.'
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
          strict: true,
        }
      }
    })
  })

  // move the video stuff around
  // assu
  for (let step in step_analysis) {

  }

  await client.chatCompletion({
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

  let markdown_content = ''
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