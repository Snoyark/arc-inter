import * as fs from 'fs'
import * as _ from 'lodash'
import { ArcadeStep, ImageStep, VideoStep } from './types'


/*
{
      "id": "35a736c7-0838-464c-9d31-5a859c805dad",
      "type": "IMAGE",
      "url": "https://cdn.arcade.software/extension-uploads/2RnSqfsV4EsODmUiPKoW/image/2c19ffc5-8d36-42ad-9a99-db5788a16a55.png",
      "originalImageUrl": "https://cdn.arcade.software/extension-uploads/2RnSqfsV4EsODmUiPKoW/image/2c19ffc5-8d36-42ad-9a99-db5788a16a55.png",
      "blurhash": "UPSPR$Rjx]%M~qxuV@RjIAM{kCtR-;o#azaJ",
      "hasHTML": true,
      "size": {
        "height": 1668,
        "width": 3418
      },
      "hotspots": [
        {
          "id": "87196d87-bd0b-40b4-93b6-19a0048050c2",
          "width": 40,
          "height": 40,
          "label": "Explore even more color choices to find your perfect match.",
          "style": "pulsating",
          "defaultOpen": true,
          "textColor": "#fdfdff",
          "bgColor": "#2142e7",
          "x": 0.556129772527794,
          "y": 0.4414249850119904
        }
      ],
      "pageContext": {
        "url": "https://www.target.com/p/razor-a5-lux-2-wheel-kick-scooter/-/A-52933428?preselect=14566415#lnk=sametab",
        "title": "Razor A5 Lux Kick Scooter - Cherry Red: Steel Frame, Urethane Wheels, 220 lb Capacity : Target",
        "description": "Shop Razor A5 Lux Kick Scooter - Cherry Red: Steel Frame, Urethane Wheels, 220 lb Capacity at Target. Choose from Same Day Delivery, Drive Up or Order Pickup. Free standard shipping with $35 orders. ",
        "width": 1709,
        "height": 834,
        "language": "en-US"
      },
      "clickContext": {
        "cssSelector": "div[id=\"above-the-fold-information\"] > div:nth-of-type(7) > div > div > div:nth-of-type(2) > ul > li:nth-of-type(2) > a > div > div > div > picture > img",
        "text": "Pink",
        "elementType": "image",
        "sections": [
          "Footer"
        ],
        "originalRect": {
          "x": 925,
          "y": 341,
          "width": 64,
          "height": 64
        }
      },
      "assetId": "35a736c7-0838-464c-9d31-5a859c805dad"
    },
*/
const analyze_image_step = (step: ImageStep) => {
  const image_url = step.url
  const hotspot_labels = _.map(step.hotspots, hotspot => hotspot.label)
  const assetId = step.assetId // might be able to use this for caching
}

const analyze_video_step = (step: VideoStep) => {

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