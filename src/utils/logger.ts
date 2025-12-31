import pino from 'pino';

let logger: pino.Logger;

export function createLogger(level: string = 'info', pretty: boolean = true): pino.Logger {
  if (logger) {
    return logger;
  }

  logger = pino({
    level,
    transport: pretty
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  });

  return logger;
}

export function getLogger(): pino.Logger {
  if (!logger) {
    return createLogger();
  }
  return logger;
}
