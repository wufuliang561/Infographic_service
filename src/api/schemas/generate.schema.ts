import { z } from 'zod';

export const GenerateRequestSchema = z.object({
  content: z.string().min(1, 'Content is required').max(10000, 'Content too long'),
  format: z.enum(['svg', 'png']).optional().default('svg'),
  templateHint: z.string().optional(),
  themePreferences: z.string().optional(),
  exportOptions: z
    .object({
      dpr: z.number().int().min(1).max(4).optional().default(2),
      quality: z.number().min(0).max(1).optional().default(0.95),
    })
    .optional(),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const GenerateResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .object({
      syntax: z.string(),
      templateName: z.string(),
      svg: z.string(),
      png: z.string().optional(),
      metadata: z.object({
        width: z.number(),
        height: z.number(),
        llmUsage: z
          .object({
            promptTokens: z.number(),
            completionTokens: z.number(),
            totalTokens: z.number(),
          })
          .optional(),
      }),
    })
    .optional(),
  error: z
    .object({
      message: z.string(),
      code: z.string(),
    })
    .optional(),
});

export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;
