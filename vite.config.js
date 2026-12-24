import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build` makes the normal site with real paths.
// `vite build --mode single` makes one self-contained preview file that keeps its path in the hash.
export default defineConfig(({ mode }) => ({
  // the single file has no files beside it, so it keeps only the inline icon
  plugins: [
    react(),
    {
      // the Persian font starts loading with the page, and shared links get a full picture address
      name: 'head',
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          if (mode === 'single' || !bundle) return html;
          const font = Object.keys(bundle).find((f) => /vazirmatn-arabic-wght.*woff2$/.test(f));
          const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
          return html
            .replace('<title>', `<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin>\n<title>`)
            .replace('content="/share.jpg"', `content="${host ? 'https://' + host : ''}/share.jpg"`);
        },
      },
    },
    ...(mode === 'single'
      ? [
          {
            name: 'no-side-files',
            transformIndexHtml: (html) =>
              html.replace(
                /<link rel="(?:icon" sizes|apple-touch-icon|manifest)[^>]*>\n|<meta (?:property="og|name="twitter)[^>]*>\n|<script src="\/boot.js"><\/script>\n/g,
                '',
              ),
          },
          viteSingleFile(),
        ]
      : []),
  ],
  publicDir: mode === 'single' ? false : 'public',
  // __DEMO__ keeps the "sample version" notices and the saved sample data. Set it to false once a real server is behind the forms.
  define: { __HASH__: JSON.stringify(mode === 'single'), __DEMO__: 'true' },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    // the staff office is a page of its own: its code is not part of the members' site
    ...(mode === 'single' ? {} : { rollupOptions: { input: ['index.html', 'admin.html'] } }),
  },
}));
