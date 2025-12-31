import type { FastifyInstance } from 'fastify';
import { InfographicService } from '../../services/infographic.service.js';
import { GenerateRequestSchema } from '../schemas/generate.schema.js';
import { createValidator } from '../middlewares/validator.js';

export async function generateRoutes(
  fastify: FastifyInstance,
  options: { service: InfographicService }
) {
  fastify.post(
    '/generate',
    {
      preHandler: createValidator(GenerateRequestSchema),
    },
    async (request, reply) => {
      const body = request.body as any;

      const result = await options.service.generate(body);

      return reply.send({
        success: true,
        data: result,
      });
    }
  );
}
