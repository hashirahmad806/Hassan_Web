import path from 'node:path';
import type { Plugin } from 'vite';

/** Runs api/video-cover.ts on the local website, as Vercel does on the live one. */
export function apiPlugin(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/video-cover', async (request, response) => {
        const { GET } = await server.ssrLoadModule(
          path.resolve(server.config.root, '../api/video-cover.ts'),
        );
        const reply: Response = await GET(
          new Request(new URL(request.url ?? '', 'http://localhost')),
        );
        response.statusCode = reply.status;
        reply.headers.forEach((value, name) => response.setHeader(name, value));
        response.end(new Uint8Array(await reply.arrayBuffer()));
      });
    },
  };
}
