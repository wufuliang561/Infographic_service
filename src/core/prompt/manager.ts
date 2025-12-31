import { readFile } from 'fs/promises';
import { join, resolve } from 'path';
import type { PromptTemplate, PromptContext, CompiledPrompt } from './types.js';
import type { ChatMessage } from '../llm/types.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class PromptManager {
  private promptsDir: string;
  private cache: Map<string, string> = new Map();

  constructor(promptsDir: string) {
    this.promptsDir = resolve(promptsDir);
    logger.info({ promptsDir: this.promptsDir }, 'Prompt Manager initialized');
  }

  async load(name: string): Promise<string> {
    if (this.cache.has(name)) {
      logger.debug({ name }, 'Loading prompt from cache');
      return this.cache.get(name)!;
    }

    const filePath = join(this.promptsDir, `${name}.txt`);

    try {
      const content = await readFile(filePath, 'utf-8');
      this.cache.set(name, content);
      logger.info({ name, filePath }, 'Prompt loaded successfully');
      return content;
    } catch (error) {
      logger.error({ name, filePath, error }, 'Failed to load prompt');
      throw new Error(`Failed to load prompt "${name}": ${error}`);
    }
  }

  async compile(context: PromptContext): Promise<PromptTemplate> {
    const system = await this.load('system');
    let compiledSystem = system;

    if (context.templateHint) {
      compiledSystem += `\n\n推荐模板：${context.templateHint}`;
    }

    if (context.themePreferences) {
      compiledSystem += `\n\n用户主题偏好：${context.themePreferences}`;
    }

    if (context.additionalContext) {
      for (const [key, value] of Object.entries(context.additionalContext)) {
        compiledSystem += `\n\n${key}: ${JSON.stringify(value)}`;
      }
    }

    let examples: string | undefined;
    try {
      examples = await this.load('examples');
    } catch {
      logger.debug('No examples file found, continuing without examples');
    }

    logger.debug({ hasExamples: !!examples }, 'Prompt compiled');

    return {
      system: compiledSystem,
      examples,
    };
  }

  buildMessages(context: PromptContext, template: PromptTemplate): CompiledPrompt {
    const messages: ChatMessage[] = [
      { role: 'system', content: template.system },
    ];

    if (template.examples) {
      messages.push({ role: 'system', content: template.examples });
    }

    messages.push({
      role: 'user',
      content: context.userContent,
    });

    logger.debug({ messageCount: messages.length }, 'Messages built');

    return { messages };
  }

  clearCache(): void {
    this.cache.clear();
    logger.info('Prompt cache cleared');
  }
}
