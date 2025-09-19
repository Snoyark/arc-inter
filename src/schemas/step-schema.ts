export const stepAnalysisSchema = {
  type: "object",
  properties: {
    video: {
      type: "object",
      properties: {
        overall_description: {
          type: "string",
          description: "Overall description of what the user did in this video step"
        },
        asset_id: {
          type: "string",
          description: "The asset ID of the video"
        }
      },
      required: ["overall_description", "asset_id"],
      additionalProperties: {
        type: "string",
        description: "Timeline entries with decimal keys like '0', '0.1', '0.2', etc."
      }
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
  additionalProperties: false
};

export interface VideoAnalysis {
  overall_description: string;
  asset_id: string;
  [key: string]: string; // Allows timeline entries like "0", "0.1", "0.2", etc. directly on the video object
}

export interface ImageAnalysis {
  description: string;
}

export interface StepAnalysis {
  video?: VideoAnalysis;
  image?: ImageAnalysis;
}