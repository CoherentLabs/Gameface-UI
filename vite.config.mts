import { defineConfig } from 'vite';
import solidPlugin from 'vite-plugin-solid';
import solidSvg from 'vite-plugin-solid-svg';
import path, { resolve } from 'node:path';
import solidStyleToCssPlugin from 'vite-solid-style-to-css';
import solidGameface from 'vite-gameface';
import eslint from 'vite-plugin-eslint';
import gamefaceViews from './scripts/vite/views-plugin.mts';
import gamefaceImages from './scripts/vite/images-plugin.mts';
import styleTomPlugin from './scripts/babel/style-tom-plugin.mts';
import { styleTomReport } from './scripts/babel/style-tom-report.mts';
import { projectRoots, overlayAlias, listTemplates, readTemplate } from './scripts/vite/project-roots.mjs';

// The template picked on the dev server's views page. It is kept on `globalThis`
// because the server restarts with the same `--mode` and re-imports this file.
const SELECTED = Symbol.for('gameface-ui.selected-template');
const store = globalThis as { [SELECTED]?: string };

/** `--mode <id>` picks the template; Vite's own default modes leave it at Starter. */
function templateFromMode(mode: string) {
  if (mode === 'test') return 'starter'; // the test fixtures import Starter's assets
  if (store[SELECTED]) return store[SELECTED];
  return mode === 'development' || mode === 'production' ? undefined : mode;
}

export default defineConfig(({ mode }) => {
  const root = mode === 'test' ? 'tests/src/views' : 'src/views';
  // `src/`, plus the active template laid over it (see docs/concepts/template.mdx).
  const roots = projectRoots(__dirname, templateFromMode(mode));

  // The views' pages are generated in memory, so Vite finds no HTML to scan for
  // dependencies and would discover them on a page's first load, re-bundle and
  // reload it halfway. Scanning every view up front - every template's too, so
  // switching templates finds nothing new - bundles them all before the first page.
  const viewDirs = mode === 'test'
    ? [resolve(__dirname, root)]
    : [roots.views[0], ...listTemplates(__dirname).map((id) => resolve(__dirname, 'templates', id, 'src/views'))];
  const scanEntries = viewDirs.map((dir) => `${path.relative(resolve(__dirname, root), dir).split(path.sep).join('/') || '.'}/**/*.{tsx,jsx}`);

  return {
    root: root,
    plugins: [
      gamefaceViews({
        root: resolve(__dirname, root),
        overlays: mode === 'test' ? [] : roots.views.slice(1),
        templates: mode === 'test' || !roots.template ? undefined : {
          current: roots.template,
          templates: listTemplates(__dirname).map((id) => ({
            ...readTemplate(__dirname, id),
            views: resolve(__dirname, 'templates', id, 'src/views'),
          })),
          // The views plugin restarts the server after this, and the config reads the selection again.
          select: (id) => { store[SELECTED] = id; },
        },
      }),
      eslint({
        include: roots.src.flatMap((dir) => {
          const relative = path.relative(__dirname, dir).split(path.sep).join('/');
          return [`${relative}/**/*.ts`, `${relative}/**/*.tsx`];
        }),
        emitWarning: true,
        emitError: false,
      }),
      solidStyleToCssPlugin(),
      gamefaceImages({
        assets: roots.assets,
        types: resolve(__dirname, 'src/components/Media/Image/ImageTypes.ts'),
      }),
      styleTomReport(),
      solidPlugin({
        babel: {
          plugins: [styleTomPlugin]
        },
        solid: {
          moduleName: path.resolve(__dirname, './src/components/BaseComponent/gameface-dom.ts')
        }
      }),
      solidSvg({
        defaultAsComponent: false,
        svgo: { enabled: false }
      }),
      solidGameface()
    ],
    server: {
      port: 3000,
    },
    optimizeDeps: {
      entries: scanEntries,
    },
    base: './',
    build: {
      assetsInlineLimit: 0,
      cssMinify: false,
      outDir: resolve(__dirname, 'dist'),
      emptyOutDir: true,
      target: 'esnext',
      modulePreload: false,
      rollupOptions: {
        // `input` is filled in by the gameface-views plugin, one entry per view.
        output: {
          format: 'es',
          entryFileNames: '[name].js',
        },
      },
    },
    resolve: {
      alias: [
        { find: '@components', replacement: path.resolve(__dirname, "./src/components") },
        overlayAlias('@custom-components', roots.customComponents),
        { find: '@recipes', replacement: path.resolve(__dirname, "./src/recipes") },
        overlayAlias('@assets', roots.assets),
      ]
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
          @use '@assets/scss/variables' as *;
        `,
          api: 'modern',
        }
      }
    }
  }
});
