export interface Logger {
  error(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  debug(message: string, meta?: Record<string, unknown>): void;
}

const createLogger = (): Logger => ({
  error: (message, meta) => console.error(JSON.stringify({ level: 'error', message, ...meta })),
  warn: (message, meta) => console.warn(JSON.stringify({ level: 'warn', message, ...meta })),
  info: (message, meta) => console.info(JSON.stringify({ level: 'info', message, ...meta })),
  debug: (message, meta) => console.debug(JSON.stringify({ level: 'debug', message, ...meta })),
});

export const logger = createLogger();
