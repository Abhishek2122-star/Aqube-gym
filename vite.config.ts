import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Each page is built as one self-contained file: index.html, then admin.html (--mode admin).
export default defineConfig(({ mode }) => ({
  base: './', // works at any address, including GitHub Pages
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { emptyOutDir: mode !== 'admin', rollupOptions: { input: mode === 'admin' ? 'admin.html' : 'index.html' } },
  server: { proxy: { '/api': 'http://localhost:3000', '/uploads': 'http://localhost:3000' } },
}));
