import OpenAI from 'openai';
import type {
  LLMConfig,
  GenerateRequest,
  GenerateResponse,
} from './types.js';
import { LLMError } from '../../utils/errors.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class LLMClient {
  private client: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
    });

    logger.info({
      baseURL: config.baseURL,
      model: config.model,
    }, 'LLM Client initialized');
  }

  async generate(request: GenerateRequest): Promise<GenerateResponse> {
    try {
      logger.debug({
        messageCount: request.messages.length,
        temperature: request.temperature ?? this.config.temperature,
      }, 'Generating LLM response');

      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: request.messages,
        temperature: request.temperature ?? this.config.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? this.config.maxTokens,
      });

      const content = response.choices[0]?.message?.content || '';

      if (!content) {
        throw new LLMError('Empty response from LLM');
      }

      const usage = response.usage ? {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
        totalTokens: response.usage.total_tokens,
      } : undefined;

      logger.info({
        usage,
        contentLength: content.length,
      }, 'LLM response generated successfully');

      return {
        content,
        usage,
      };
    } catch (error) {
      logger.error({ error }, 'LLM generation failed');

      if (error instanceof OpenAI.APIError) {
        throw new LLMError(
          `LLM API error: ${error.message}`,
          error as Error
        );
      }

      throw new LLMError(
        `LLM generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error as Error
      );
    }
  }

  async *stream(request: GenerateRequest): AsyncGenerator<string> {
    try {
      logger.debug('Starting LLM stream');

      const stream = await this.client.chat.completions.create({
        model: this.config.model,
        messages: request.messages,
        temperature: request.temperature ?? this.config.temperature ?? 0.7,
        max_tokens: request.maxTokens ?? this.config.maxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }

      logger.info('LLM stream completed');
    } catch (error) {
      logger.error({ error }, 'LLM streaming failed');
      throw new LLMError(
        `LLM streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error as Error
      );
    }
  }
}
