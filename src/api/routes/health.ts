import type { FastifyInstance } from 'fastify';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/health', async (request, reply) => {
    return reply.send({
      success: true,
      data: {
        status: 'healthy',
        uptime: process.uptime(),
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      },
    });
  });
}
