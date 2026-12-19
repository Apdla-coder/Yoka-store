import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    base: '/Yoka-store/',
    plugins: [react()],
    build: {
        // The built site is committed to docs/ so GitHub Pages can serve it
        // straight from the branch, with no build step on the server.
        outDir: 'docs',
        emptyOutDir: true,
    },
});
