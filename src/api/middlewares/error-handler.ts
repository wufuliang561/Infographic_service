import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import {
  SyntaxParseError,
  RenderError,
  LLMError,
  ValidationError,
  ConfigError,
} from '../../utils/errors.js';
import { getLogger } from '../../utils/logger.js';

const logger = getLogger();

export async function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  logger.error(
    {
      error,
      url: request.url,
      method: request.method,
    },
    'Request error'
  );

  if (error instanceof ValidationError) {
    return reply.status(400).send({
      success: false,
      error: {
        message: error.message,
        code: 'VALIDATION_ERROR',
        details: error.details,
      },
    });
  }

  if (error instanceof SyntaxParseError) {
    return reply.status(400).send({
      success: false,
      error: {
        message: error.message,
        code: 'SYNTAX_ERROR',
      },
    });
  }

  if (error instanceof LLMError) {
    return reply.status(502).send({
      success: false,
      error: {
        message: 'LLM service error',
        code: 'LLM_ERROR',
      },
    });
  }

  if (error instanceof RenderError) {
    return reply.status(500).send({
      success: false,
      error: {
        message: 'Rendering failed',
        code: 'RENDER_ERROR',
      },
    });
  }

  if (error instanceof ConfigError) {
    return reply.status(500).send({
      success: false,
      error: {
        message: 'Configuration error',
        code: 'CONFIG_ERROR',
      },
    });
  }

  return reply.status(500).send({
    success: false,
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
  });
}
