import { z } from 'zod';

export const ConfigSchema = z.object({
  server: z.object({
    port: z.number().int().min(1).max(65535).default(3000),
    host: z.string().default('0.0.0.0'),
  }),

  llm: z.object({
    apiKey: z.string().min(1, 'LLM API key is required'),
    baseURL: z.string().url('LLM base URL must be a valid URL'),
    model: z.string().min(1, 'LLM model is required'),
    temperature: z.number().min(0).max(2).default(0.7),
    maxTokens: z.number().int().positive().optional(),
    timeout: z.number().int().positive().default(30000),
  }),

  prompts: z.object({
    dir: z.string().default('./prompts'),
  }),

  rendering: z.object({
    defaultWidth: z.number().int().positive().default(800),
    defaultHeight: z.number().int().positive().default(600),
  }),

  logger: z.object({
    level: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
    pretty: z.boolean().default(true),
  }),
});

export type Config = z.infer<typeof ConfigSchema>;
