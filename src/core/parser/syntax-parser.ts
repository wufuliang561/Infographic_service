import { parseSyntax } from '@antv/infographic';
import type { ParseResult, ValidationResult } from './types.js';
import { SyntaxParseError } from '../../utils/errors.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export class SyntaxParser {
  parse(syntax: string): ParseResult {
    try {
      logger.debug({ syntaxLength: syntax.length }, 'Parsing syntax');

      const result = parseSyntax(syntax);

      logger.info({
        hasOptions: !!result.options,
        errorCount: result.errors?.length || 0,
        warningCount: result.warnings?.length || 0,
      }, 'Syntax parsed successfully');

      return {
        valid: true,
        options: result.options,
        errors: result.errors,
        warnings: result.warnings,
      };
    } catch (error) {
      logger.error({ error }, 'Syntax parsing failed');
      throw new SyntaxParseError(
        `Invalid syntax: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  validate(syntax: string): ValidationResult {
    try {
      this.parse(syntax);
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      };
    }
  }

  extractTemplateName(syntax: string): string | null {
    const match = syntax.match(/^infographic\s+(.+?)$/m);
    if (match) {
      const templateName = match[1].trim();
      logger.debug({ templateName }, 'Template name extracted');
      return templateName;
    }

    logger.debug('No template name found in syntax');
    return null;
  }

  extractSyntaxFromLLMOutput(llmOutput: string): string {
    const codeBlockMatch = llmOutput.match(/```(?:plain|yaml|infographic)?\s*\n([\s\S]*?)\n```/);
    if (codeBlockMatch) {
      logger.debug('Extracted syntax from code block');
      return codeBlockMatch[1].trim();
    }

    logger.debug('No code block found, using raw output');
    return llmOutput.trim();
  }
}
