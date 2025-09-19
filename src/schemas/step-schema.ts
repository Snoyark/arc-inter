export const stepAnalysisSchema = {
  type: "object",
  properties: {
    video: {
      type: "object",
      properties: {
        "0": { type: "string", description: "Description of what happens in the first 10% (0-10%)" },
        "0.1": { type: "string", description: "Description of what happens in 10-20%" },
        "0.2": { type: "string", description: "Description of what happens in 20-30%" },
        "0.3": { type: "string", description: "Description of what happens in 30-40%" },
        "0.4": { type: "string", description: "Description of what happens in 40-50%" },
        "0.5": { type: "string", description: "Description of what happens in 50-60%" },
        "0.6": { type: "string", description: "Description of what happens in 60-70%" },
        "0.7": { type: "string", description: "Description of what happens in 70-80%" },
        "0.8": { type: "string", description: "Description of what happens in 80-90%" },
        "0.9": { type: "string", description: "Description of what happens in 90-100%" },
        overall_description: {
          type: "string",
          description: "Overall description of what the user did in this video step"
        },
        asset_id: {
          type: "string",
          description: "The asset ID of the video"
        }
      },
      required: ["overall_description"],
      additionalProperties: false
    },
    image: {
      type: "object",
      properties: {
        description: {
          type: "string",
          description: "Description of what is happening in this image step"
        }
      },
      required: ["description"],
      additionalProperties: false
    }
  },
  oneOf: [
    {
      required: ["video"],
      not: { required: ["image"] }
    },
    {
      required: ["image"],
      not: { required: ["video"] }
    }
  ],
  additionalProperties: false
};

export interface VideoAnalysis {
  "0"?: string;
  "0.1"?: string;
  "0.2"?: string;
  "0.3"?: string;
  "0.4"?: string;
  "0.5"?: string;
  "0.6"?: string;
  "0.7"?: string;
  "0.8"?: string;
  "0.9"?: string;
  overall_description: string;
  asset_id?: string;
}

export interface ImageAnalysis {
  description: string;
}

export interface StepAnalysis {
  video?: VideoAnalysis;
  image?: ImageAnalysis;
}