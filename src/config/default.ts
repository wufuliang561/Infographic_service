export const DEFAULT_CONFIG = {
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  llm: {
    temperature: 0.7,
    timeout: 30000,
  },
  prompts: {
    dir: './prompts',
  },
  rendering: {
    defaultWidth: 800,
    defaultHeight: 600,
  },
  logger: {
    level: 'info' as const,
    pretty: true,
  },
};
