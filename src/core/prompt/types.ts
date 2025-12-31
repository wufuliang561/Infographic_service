import type { ChatMessage } from '../llm/types.js';

export interface PromptTemplate {
  system: string;
  examples?: string;
}

export interface PromptContext {
  userContent: string;
  templateHint?: string;
  themePreferences?: string;
  additionalContext?: Record<string, any>;
}

export interface CompiledPrompt {
  messages: ChatMessage[];
}
