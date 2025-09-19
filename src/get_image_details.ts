import * as _ from "lodash";
import { ArcadeFlow, ChapterStep } from "./types";

export const get_image_details = async (flow: ArcadeFlow) => {
  // get the information needed
  const name = flow.name
  const useCase = flow.useCase
  const chapter = _.filter(flow.steps, step => step.type === 'CHAPTER').map((step: ChapterStep) => { return {
    title: step.title,
    subtitle: step.subtitle,
  }})[0]

  return {
    name,
    useCase,
    title: chapter.title,
    subtitle: chapter.subtitle,
  }
}