/** @purpose Runs an isolated shared-renderer example with one React instance and the existing form engine. */
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: { dedupe: ['react', 'react-dom'], alias: {
    '@hots/page-engine/react': fileURLToPath(new URL('../dist/react/index.js', import.meta.url)),
    '@hots/page-engine/adapters/dynamic-form': fileURLToPath(new URL('../dist/adapters/dynamicForm.js', import.meta.url)),
    '@hots/page-engine': fileURLToPath(new URL('../dist/index.js', import.meta.url)),
  } },
});
