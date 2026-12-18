import starlight from '@astrojs/starlight';
import solid from '@astrojs/solid-js';
import solidSvg from 'vite-plugin-solid-svg';
import { defineConfig } from 'astro/config';
import starlightLinksValidator from 'starlight-links-validator';
import coherentTheme from 'coherent-docs-theme';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { componentSidebarItems, recipesSidebarItems } from './src/config/sidebarItems';
import { projectRoots, overlayAlias } from '../scripts/vite/project-roots.mjs';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The demos import the Starter template's assets and custom components (the wheel
// images, the HUD), so the aliases look in templates/starter/src first, then in src/.
const roots = projectRoots(path.resolve(__dirname, '..'), 'starter');

// Packages that src/ components import but that only exist in docs/node_modules on CI
// (root node_modules is deleted by the deploy script). Vite aliases bypass ancestor-
// directory traversal, so these are always resolved from docs/node_modules regardless
// of where the importing file lives.
function resolveDocsDep(pkg: string): string {
    return path.resolve(__dirname, 'node_modules', pkg);
}

const sidebarTopics = [
  {
    id: 'documentation',
    label: 'Documentation',
    link: '/docs/',
    items: [
      {
        label: 'Getting Started',
        autogenerate: { directory: 'docs/getting-started' },
      },
      {
        label: 'Concepts',
        autogenerate: { directory: 'docs/concepts' },
      },
    ],
  },
  {
    id: 'components',
    label: 'Components',
    link: '/components/',
    items: componentSidebarItems(),
  },
  {
    id: 'recipes',
    label: 'Community Recipes',
    link: '/recipes/',
    items: recipesSidebarItems(),
  },
  {
    id: 'changelog',
    label: 'Changelog',
    link: '/changelog/',
    items: []
  },
  {
    id: 'submit-recipe',
    label: 'Submit Recipe',
    link: '/submit-recipe/',
    items: []
  },
];

import { gfuiDemoPlugin } from './src/components/CodePreviewGFUI/plugins/vite-plugin-gfui-demo';
import { remarkGfuiDemo } from './src/components/CodePreviewGFUI/plugins/remark-gfui-demo';
import { gfuiLibrarySvgUrlPlugin } from './src/components/CodePreviewGFUI/plugins/vite-plugin-gfui-svg-url';

/** @type {import('@astrojs/starlight/expressive-code').StarlightExpressiveCodeOptions} */
export default defineConfig({
  markdown: {
    remarkPlugins: [remarkGfuiDemo],
  },
  vite: {
    plugins: [
      gfuiLibrarySvgUrlPlugin(path.resolve(__dirname, '../src')),
      gfuiDemoPlugin(),
      solidSvg({
        defaultAsComponent: false,
        svgo: { enabled: false },
      }),
    ],
    build: {
      cssCodeSplit: true,
      minify: false,
      // To match the gf ui's behavior.
      assetsInlineLimit: 0,
    },
    resolve: {
      preserveSymlinks: true,
      dedupe: ['solid-js', 'solid-js/web', 'solid-js/store'],
      alias: [
        { find: '@components', replacement: path.resolve(__dirname, '../src/components') },
        overlayAlias('@custom-components', roots.customComponents),
        { find: '@recipes', replacement: path.resolve(__dirname, '../src/recipes') },
        overlayAlias('@assets', roots.assets),
        { find: '@docs-components', replacement: path.resolve(__dirname, './src/components') },
        { find: 'coherent-gameface-interaction-manager', replacement: resolveDocsDep('coherent-gameface-interaction-manager') },
        { find: '@solid-primitives/jsx-tokenizer', replacement: resolveDocsDep('@solid-primitives/jsx-tokenizer') },
        { find: 'd3-array', replacement: resolveDocsDep('d3-array') },
        { find: 'd3-shape', replacement: resolveDocsDep('d3-shape') },
        { find: 'gameface-motion', replacement: resolveDocsDep('gameface-motion') },
      ],
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
          @use '@assets/scss/variables' as *;
        `,
          api: 'modern',
        },
      },
    },
  },
  integrations: [
    starlight({
      expressiveCode: {},
      components: {
        Sidebar: '@docs-components/CustomSidebar.astro',
      },
      favicon: '/favicon-32x32.png',
      credits: false,
      customCss: ['./src/styles/custom.css'],
      plugins: [
        ...coherentTheme({
          documentation: "Gameface UI"
        }),
        starlightSidebarTopics(sidebarTopics, {
          exclude: ['/'],
          topics: {
            recipes: ['/recipes', '/recipes/**'],
          },
        }),
        starlightLinksValidator(),
      ],
      social: [
        {
          icon: 'seti:github',
          label: 'Git',
          href: 'https://github.com/CoherentLabs/Gameface-UI',
        },
        {
          icon: 'laptop',
          label: 'Site',
          href: 'https://coherent-labs.com/',
        },
        {
          icon: 'email',
          label: 'Email',
          href: 'https://coherent-labs.com/get-in-touch'
        },
      ],
      title: 'GamefaceUI',
    }),
    solid(),
  ],
  site: 'https://gameface-ui.coherent-labs.com',
})
