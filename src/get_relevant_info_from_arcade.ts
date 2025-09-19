import * as fs from 'fs'
import * as _ from 'lodash'
import { ArcadeStep, ImageStep, VideoStep } from './types'


const analyze_image_step = (step: ImageStep) => {
  const image_url = step.url
  const hotspot_labels = _.map(step.hotspots, hotspot => hotspot.label)
  const assetId = step.assetId // might be able to use this for caching
  const page_description = step.pageContext.description
  return {
    image_url,
    hotspot_labels,
    assetId,
    page_description
  }
}

const analyze_video_step = (step: VideoStep) => {
  const video_url = step.url
  const assetId = step.assetId
  return {
    video_url,
    assetId
  }
}

// Figure out what this should return later
export const get_relevant_info_from_arcade = async (arcade_file_path: string): Promise<any> => {
  // seems like the important parts are the steps, and _maybe_ captured_events
  let flow;
  try {
    flow = JSON.parse(fs.readFileSync(arcade_file_path, 'utf8'))
  } catch (err) {
    console.error('Error reading flow file:', err)
    throw err
  }

  const steps = { flow }
  return _.map(steps, (step: ArcadeStep) => {
    if (step.type === 'IMAGE') {
      return analyze_image_step(step as ImageStep)
    } else if (step.type === 'VIDEO') {
      return analyze_video_step(step as VideoStep)
    } else {
      throw new Error(`Unknown step type: ${(step as any).type}`)
    }
  })
}