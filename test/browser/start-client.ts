import { createServer } from 'vite';

export default async function startClient() {
  const previousApiBase = process.env.VITE_API_BASE_URL;
  process.env.VITE_API_BASE_URL = '/api';
  const server = await createServer({
    server: { host: '127.0.0.1', port: 5182, strictPort: true },
  });
  await server.listen();
  return async () => {
    await server.close();
    if (previousApiBase === undefined) delete process.env.VITE_API_BASE_URL;
    else process.env.VITE_API_BASE_URL = previousApiBase;
  };
}