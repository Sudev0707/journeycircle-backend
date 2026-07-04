const SENSITIVE_KEYS = new Set(['password', 'token', 'otp', 'refreshToken', 'accessToken']);

export function sanitizeForLog<T extends Record<string, unknown>>(body: T): T {
  const result = { ...body };
  for (const key of Object.keys(result)) {
    if (SENSITIVE_KEYS.has(key)) {
      (result as Record<string, unknown>)[key] = '[REDACTED]';
    }
  }
  return result;
}
