import type { FastifyInstance } from 'fastify';
import { TemplateRepository } from '../../core/template/repository.js';
import { TemplateCategory } from '../../core/template/types.js';

export async function templatesRoutes(
  fastify: FastifyInstance,
  options: { repository: TemplateRepository }
) {
  fastify.get('/templates', async (request, reply) => {
    const query = request.query as any;
    const category = query.category as TemplateCategory | undefined;

    const templates = category
      ? options.repository.searchByCategory(category)
      : options.repository.list();

    return reply.send({
      success: true,
      data: templates,
    });
  });
}
