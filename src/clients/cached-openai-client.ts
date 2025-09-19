import OpenAI from 'openai';
import { OpenAICache, cachedOpenAICall } from './cache';

export interface JSONSchemaResponse<T = any> {
  content: T;
  rawResponse: string;
}

export interface ImageGenerationResponse {
  url: string;
  revised_prompt?: string;
}

export interface ImageGenerationParams {
  prompt: string;
  model?: 'dall-e-2' | 'dall-e-3';
  n?: number;
  size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
  response_format?: 'url' | 'b64_json';
  style?: 'vivid' | 'natural';
  user?: string;
}

export class CachedOpenAIClient {
  private openai: OpenAI;
  private cache: OpenAICache;

  constructor(apiKey?: string, cacheOptions?: { cacheDir?: string; ttlMs?: number }) {
    this.openai = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY,
    });

    this.cache = new OpenAICache(cacheOptions);
  }

  async chatCompletion(params: OpenAI.Chat.Completions.ChatCompletionCreateParams): Promise<string> {
    // Create a cache key from the request parameters
    const cacheKey = {
      model: params.model,
      messages: params.messages,
      temperature: params.temperature,
      max_tokens: params.max_tokens,
      response_format: params.response_format,
      // Add other relevant parameters that affect the response
    };

    return cachedOpenAICall(
      this.cache,
      async () => {
        const response = await this.openai.chat.completions.create(params);
        const content = (response as any).choices[0]?.message?.content;
        if (!content) {
          throw new Error('No response from OpenAI');
        }
        return content;
      },
      cacheKey
    );
  }

  async chatCompletionWithJsonSchema<T = any>(
    params: Omit<OpenAI.Chat.Completions.ChatCompletionCreateParams, 'response_format'> & {
      response_format: {
        type: 'json_schema';
        json_schema: {
          name: string;
          schema: object;
          strict?: boolean;
        };
      };
    }
  ): Promise<JSONSchemaResponse<T>> {
    // Create a cache key from the request parameters including the schema
    const cacheKey = {
      model: params.model,
      messages: params.messages,
      temperature: params.temperature,
      max_tokens: params.max_tokens,
      response_format: params.response_format,
    };

    return cachedOpenAICall(
      this.cache,
      async () => {
        const response = await this.openai.chat.completions.create(params as any);
        const rawContent = response.choices[0]?.message?.content;

        if (!rawContent) {
          throw new Error('No response from OpenAI');
        }

        let parsedContent: T;
        try {
          parsedContent = JSON.parse(rawContent);
        } catch (error) {
          throw new Error(`Failed to parse JSON response: ${error}. Raw content: ${rawContent}`);
        }

        return {
          content: parsedContent,
          rawResponse: rawContent
        };
      },
      cacheKey
    );
  }

  async generateImage(params: ImageGenerationParams): Promise<ImageGenerationResponse[]> {
    // Create a cache key from the image generation parameters
    const cacheKey = {
      prompt: params.prompt,
      model: params.model || 'dall-e-3',
      size: params.size || '1024x1024',
      quality: params.quality || 'standard',
      style: params.style || 'vivid',
      n: 1
    };

    return cachedOpenAICall(
      this.cache,
      async () => {
        const response = await this.openai.images.generate({
          prompt: params.prompt,
          model: params.model || 'dall-e-3',
          n: params.n || 1,
          size: params.size || '1024x1024',
          quality: params.quality || 'standard',
          response_format: params.response_format || 'url',
          style: params.style || 'vivid',
          user: params.user,
          output_format: 'png',
        });
        if (response.data === undefined) throw new Error('No response from OpenAI');
        return response.data.map(image => ({
          url: image.url!,
          revised_prompt: image.revised_prompt
        }));
      },
      cacheKey
    );
  }

  // Generate image based on image details from your flow
  async generateImageFromDetails(imageDetails: any): Promise<ImageGenerationResponse[]> {
    // Construct prompt from image details
    let prompt = 'Create a marketing image based on the name of this flow and the following additional context: ' + ' The name of the flow:' + imageDetails.name + ', The use case of the flow:' + imageDetails.useCase + ', The specific title of the process' + imageDetails.title + ', The specific subtitle of the process' + imageDetails.subtitle + '. This is used to sell a demo of a product.';

    // image details looks like {     
    // name,
    // useCase,
    // title: chapter.title,
    // subtitle: chapter.subtitle,}


    return this.generateImage({
      prompt: prompt.trim(),
      model: 'dall-e-3',
      size: '1024x1024',
      quality: 'standard',
      style: 'natural' // More realistic for webpage screenshots
    });
  }

  // Method to clear cache when needed
  clearCache(): void {
    this.cache.clear();
  }

  // Method to clean up expired cache entries
  cleanupCache(): void {
    this.cache.cleanup();
  }
}