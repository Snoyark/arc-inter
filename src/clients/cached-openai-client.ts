import OpenAI from 'openai';
import { OpenAICache, cachedOpenAICall } from './cache';

export interface JSONSchemaResponse<T = any> {
  content: T;
  rawResponse: string;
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

  // Method to clear cache when needed
  clearCache(): void {
    this.cache.clear();
  }

  // Method to clean up expired cache entries
  cleanupCache(): void {
    this.cache.cleanup();
  }
}