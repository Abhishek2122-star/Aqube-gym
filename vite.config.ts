import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build is one self-contained index.html, so it opens with a double-click.
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()] });
