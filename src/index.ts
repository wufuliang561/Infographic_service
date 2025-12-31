import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ConfigLoader } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { errorHandler } from './api/middlewares/error-handler.js';
import { LLMClient } from './core/llm/client.js';
import { PromptManager } from './core/prompt/manager.js';
import { TemplateRepository } from './core/template/repository.js';
import { TemplateRecommender } from './core/template/recommender.js';
import { SyntaxParser } from './core/parser/syntax-parser.js';
import { SVGRenderer } from './core/renderer/svg-renderer.js';
import { SVGExporter } from './core/exporter/svg-exporter.js';
import { PNGExporter } from './core/exporter/png-exporter.js';
import { DOMFactory } from './core/renderer/dom-factory.js';
import { InfographicService } from './services/infographic.service.js';
import { generateRoutes } from './api/routes/generate.js';
import { templatesRoutes } from './api/routes/templates.js';
import { healthRoutes } from './api/routes/health.js';

async function bootstrap() {
  try {
    const config = ConfigLoader.load();
    const logger = createLogger(config.logger.level, config.logger.pretty);

    logger.info('🚀 Starting Infographic Service...');

    DOMFactory.getDOM();
    logger.info('✓ JSDOM environment initialized');

    const llmClient = new LLMClient(config.llm);
    const promptManager = new PromptManager(config.prompts.dir);
    const templateRepository = new TemplateRepository();
    const templateRecommender = new TemplateRecommender(templateRepository);
    const syntaxParser = new SyntaxParser();
    const svgRenderer = new SVGRenderer();
    const svgExporter = new SVGExporter();
    const pngExporter = new PNGExporter();

    logger.info('✓ Core modules initialized');

    const infographicService = new InfographicService(
      llmClient,
      promptManager,
      templateRecommender,
      syntaxParser,
      svgRenderer,
      svgExporter,
      pngExporter
    );

    logger.info('✓ Services initialized');

    const fastify = Fastify({
      logger: config.logger.level === 'debug',
      requestIdHeader: 'x-request-id',
      requestIdLogLabel: 'requestId',
    });

    await fastify.register(cors, {
      origin: true,
    });

    fastify.setErrorHandler(errorHandler);

    await fastify.register(healthRoutes, { prefix: '/api' });
    await fastify.register(generateRoutes, {
      prefix: '/api',
      service: infographicService,
    });
    await fastify.register(templatesRoutes, {
      prefix: '/api',
      repository: templateRepository,
    });

    logger.info('✓ Routes registered');

    await fastify.listen({
      port: config.server.port,
      host: config.server.host,
    });

    logger.info(
      `🎉 Server running at http://${config.server.host}:${config.server.port}`
    );

    logger.info('Available endpoints:');
    logger.info('  POST /api/generate    - Generate infographic');
    logger.info('  GET  /api/templates   - List templates');
    logger.info('  GET  /api/health      - Health check');

    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);

      try {
        await fastify.close();
        logger.info('Server closed successfully');
        process.exit(0);
      } catch (error) {
        logger.error({ error }, 'Error during shutdown');
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Bootstrap failed:', error);
    process.exit(1);
  }
}

bootstrap();
