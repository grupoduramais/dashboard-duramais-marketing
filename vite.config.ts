import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  /* porta em que a prévia do Lovable procura o app */
  server: { host: true, port: 8080 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
