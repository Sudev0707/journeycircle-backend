declare module 'express-xss-sanitizer' {
  import type { RequestHandler } from 'express';

  export interface XssSanitizerOptions {
    maxDepth?: number;
    allowedKeys?: string[];
    allowedAttributes?: Record<string, string[]>;
    allowedTags?: string[];
  }

  export function xss(options?: XssSanitizerOptions): RequestHandler;
}
