import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export interface CacheOptions {
  cacheDir?: string;
  ttlMs?: number;
}

export class OpenAICache {
  private cacheDir: string;
  private ttlMs: number;

  constructor(options: CacheOptions = {}) {
    this.cacheDir = options.cacheDir || path.join(process.cwd(), '.cache');
    this.ttlMs = options.ttlMs || 7 * 24 * 60 * 60 * 1000; // 7 days default

    // Ensure cache directory exists
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  private generateCacheKey(input: any): string {
    const hash = crypto.createHash('sha256');
    hash.update(JSON.stringify(input, Object.keys(input).sort()));
    return hash.digest('hex');
  }

  private getCachePath(key: string): string {
    return path.join(this.cacheDir, `${key}.json`);
  }

  private isExpired(timestamp: number): boolean {
    return Date.now() - timestamp > this.ttlMs;
  }

  get<T>(input: any): T | null {
    const key = this.generateCacheKey(input);
    const cachePath = this.getCachePath(key);

    if (!fs.existsSync(cachePath)) {
      return null;
    }

    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

      if (this.isExpired(cached.timestamp)) {
        // Clean up expired cache
        fs.unlinkSync(cachePath);
        return null;
      }

      return cached.data;
    } catch (error) {
      // If we can't read/parse the cache, treat it as miss
      return null;
    }
  }

  set<T>(input: any, data: T): void {
    const key = this.generateCacheKey(input);
    const cachePath = this.getCachePath(key);

    const cacheEntry = {
      timestamp: Date.now(),
      input,
      data
    };

    fs.writeFileSync(cachePath, JSON.stringify(cacheEntry, null, 2));
  }

  clear(): void {
    if (fs.existsSync(this.cacheDir)) {
      const files = fs.readdirSync(this.cacheDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          fs.unlinkSync(path.join(this.cacheDir, file));
        }
      }
    }
  }

  // Clean up expired entries
  cleanup(): void {
    if (!fs.existsSync(this.cacheDir)) return;

    const files = fs.readdirSync(this.cacheDir);
    for (const file of files) {
      if (!file.endsWith('.json')) continue;

      const filePath = path.join(this.cacheDir, file);
      try {
        const cached = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (this.isExpired(cached.timestamp)) {
          fs.unlinkSync(filePath);
        }
      } catch (error) {
        // Remove corrupted cache files
        fs.unlinkSync(filePath);
      }
    }
  }
}

export async function cachedOpenAICall<T>(
  cache: OpenAICache,
  openaiFunction: () => Promise<T>,
  cacheKey: any
): Promise<T> {
  // Try to get from cache first
  const cached = cache.get<T>(cacheKey);
  if (cached) {
    console.log('Cache hit - using cached response');
    return cached;
  }

  // Cache miss - make the actual API call
  console.log('Cache miss - calling OpenAI API');
  const result = await openaiFunction();

  // Store in cache
  cache.set(cacheKey, result);

  return result;
}