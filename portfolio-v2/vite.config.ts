import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Pede cedo o que o Hero usa: sem isto, o navegador só descobre as fontes depois do CSS. */
function preloadHero(): Plugin {
  const wanted = [/space-grotesk-latin-wght-normal/, /inter-latin-wght-normal/, /retrato-mapa/];
  return {
    name: 'preload-hero',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const files = Object.keys(bundle ?? {});
        return wanted.flatMap((pattern) => {
          const file = files.find((name) => pattern.test(name));
          if (!file) return [];
          const font = file.endsWith('.woff2');
          return [
            {
              tag: 'link',
              injectTo: 'head-prepend' as const,
              attrs: { rel: 'preload', href: `/${file}`, as: font ? 'font' : 'image', ...(font && { type: 'font/woff2', crossorigin: '' }) },
            },
          ];
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadHero()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
