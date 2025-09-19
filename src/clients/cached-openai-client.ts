import OpenAI from 'openai';
import { OpenAICache, cachedOpenAICall } from './cache';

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

  // Method to clear cache when needed
  clearCache(): void {
    this.cache.clear();
  }

  // Method to clean up expired cache entries
  cleanupCache(): void {
    this.cache.cleanup();
  }
}
