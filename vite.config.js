import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build` makes the normal site with real paths.
// `vite build --mode single` makes one self-contained preview file that keeps its path in the hash.
export default defineConfig(({ mode }) => ({
  // the single file has no files beside it, so it keeps only the inline icon
  plugins: [
    react(),
    ...(mode === 'single'
      ? [
          {
            name: 'no-side-files',
            transformIndexHtml: (html) => html.replace(/<link rel="(?:icon" sizes|apple-touch-icon|manifest)[^>]*>\n/g, ''),
          },
          viteSingleFile(),
        ]
      : []),
  ],
  publicDir: mode === 'single' ? false : 'public',
  // __DEMO__ keeps the "sample version" notices and the saved sample data. Set it to false once a real server is behind the forms.
  define: { __HASH__: JSON.stringify(mode === 'single'), __DEMO__: 'true' },
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
