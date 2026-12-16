import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

/**
 * Serves every folder in the views root as a page without asking the author to
 * write the boilerplate that used to live in each view: `index.html`,
 * `index.tsx` and `index.css`.
 *
 * A view is a folder holding a component file named after it - `hud/Hud.tsx`,
 * `chart-playground/ChartPlayground.tsx` - with the page as its default export.
 * The HTML document and the module that renders the component are generated in
 * memory, both in dev and in the production build.
 *
 * Overlay roots add views from other folders as if they were in the views root:
 * the GFUI repo keeps the editor's template views in `templates/<id>/src/views`
 * and lays them over `src/views`, the same way the editor copies a template over
 * the boilerplate. A view in an overlay replaces a view of the same name below
 * it, and so does an overlay's root `global.scss`.
 *
 * With `templates` set, the page at `/` lists every template with its views.
 * Only one template is laid over the views root at a time; opening a view of
 * another one POSTs `/__template/<id>`, which restarts the dev server with that
 * template, and the page opens the view once the new server answers.
 */

const ENTRY_FILE = '__view-entry.js';
const HTML_FILE = 'index.html';
const COMPONENT_EXTENSIONS = ['.tsx', '.jsx'];
const GLOBAL_STYLE_NAMES = ['global.scss', 'global.css'];

export interface View {
    /** Folder name, which is also the URL segment the view is served from. */
    name: string;
    /** Absolute path to the view folder. */
    dir: string;
    /** Absolute path to the component file rendered as the page. */
    component: string;
}

const toPosix = (value: string) => value.replace(/\\/g, '/');

/** `chart-playground` and `ChartPlayground` are the same name to us. */
const toComparable = (value: string) => value.replace(/[^a-z0-9]/gi, '').toLowerCase();

const cleanUrl = (url: string) => url.replace(/[?#].*$/, '');

/** Path part of a request URL, or null when it is not decodable. */
function toPathname(url: string) {
    try {
        return decodeURI(cleanUrl(url));
    } catch {
        return null;
    }
}

function findComponent(dir: string, viewName: string) {
    const wanted = toComparable(viewName);

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isFile()) continue;

        const extension = path.extname(entry.name);
        if (!COMPONENT_EXTENSIONS.includes(extension)) continue;
        if (toComparable(path.basename(entry.name, extension)) !== wanted) continue;

        return path.join(dir, entry.name);
    }

    return null;
}

function findGlobalStyle(dir: string) {
    for (const name of GLOBAL_STYLE_NAMES) {
        const file = path.join(dir, name);
        if (fs.existsSync(file)) return file;
    }

    return null;
}

/** Every folder under `viewsRoot` that holds a component named after it. */
export function discoverViews(viewsRoot: string): View[] {
    if (!fs.existsSync(viewsRoot)) return [];

    const views: View[] = [];

    for (const entry of fs.readdirSync(viewsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;

        const dir = path.join(viewsRoot, entry.name);
        const component = findComponent(dir, entry.name);
        if (!component) continue;

        views.push({ name: entry.name, dir, component });
    }

    return views;
}

/**
 * Every view across `roots`, which are laid over each other in order: a view in a
 * later root replaces a view of the same name in an earlier one.
 */
function discoverAllViews(roots: string[]): View[] {
    const byName = new Map<string, View>();

    for (const root of roots) {
        for (const view of discoverViews(root)) byName.set(view.name, view);
    }

    return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * The root `global.scss` of the topmost root that has one. A template's replaces
 * the boilerplate's, as it does when the editor copies the template over the
 * boilerplate.
 */
function findRootGlobalStyle(roots: string[]) {
    for (const root of [...roots].reverse()) {
        const file = findGlobalStyle(root);
        if (file) return file;
    }

    return null;
}

/**
 * Import specifier for `file`, written relative to the folder the generated
 * entry sits in: `<views root>/<view>/`. That folder is the view's own folder,
 * except for a view that comes from an overlay root.
 */
function importSpecifier(entryDir: string, file: string) {
    const relative = toPosix(path.relative(entryDir, file));
    return relative.startsWith('.') ? relative : `./${relative}`;
}

/**
 * The module the generated document loads. It is plain JS on purpose - no JSX
 * to compile and nothing for the linter to pick up on a file that is not on
 * disk. `createComponent` is what JSX compiles to anyway.
 */
function generateEntry(view: View, viewsRoot: string, roots: string[]) {
    const entryDir = path.join(viewsRoot, view.name);
    const styles = [findRootGlobalStyle(roots), findGlobalStyle(view.dir)]
        .filter((file): file is string => file !== null)
        .map((file) => `import '${importSpecifier(entryDir, file)}';`);

    return [
        `import { render } from 'solid-js/web';`,
        `import { createComponent } from 'solid-js';`,
        ...styles,
        `import View from '${importSpecifier(entryDir, view.component)}';`,
        ``,
        `const root = document.getElementById('root');`,
        ``,
        `render(() => createComponent(View, {}), root);`,
        ``,
    ].join('\n');
}

function generateHtml(view: View) {
    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${view.name}</title>
  </head>
  <body>
    <div id="root"></div>
    <script src="/${view.name}/${ENTRY_FILE}" type="module"></script>
  </body>
</html>
`;
}

const escapeHtml = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The URL segment of the template endpoints: GET `/__template` answers the current id, POST `/__template/<id>` switches. */
const TEMPLATE_SEGMENT = '__template';

/**
 * Styles shared by the dev pages.
 *
 * They render in Gameface as well as in a browser, so they stay inside the engine
 * subset: no `<ul>`/`<li>` (no list layout), no `<h1>` (no default styling), no
 * `<a href>` (anchors do not navigate - a click handler sets `location.href`
 * instead), no numeric `font-weight`, no `gap` and no `system-ui` font. Sizes are
 * in `rem` off a viewport-derived root size so the pages scale with the resolution.
 */
const PAGE_STYLE = `
      html { font-size: 1.48vh; background-color: #16171b; }
      body { margin: 0; padding: 3rem 1.5rem; background-color: #16171b; color: #e8e8ea;
             display: flex; flex-direction: column; align-items: center; }
      .page { width: 40rem; max-width: 100%; }
      .title { font-size: 1.5rem; margin-bottom: 0.25rem; }
      .subtitle { color: #8a8d96; font-size: 0.875rem; margin-bottom: 2rem; }
      .section { color: #8a8d96; font-size: 0.875rem; margin-top: 1.5rem; margin-bottom: 0.75rem; }
      .group { display: flex; flex-direction: row; justify-content: space-between; align-items: center;
               margin-top: 1rem; margin-bottom: 0.5rem; }
      .group-title { display: flex; flex-direction: row; align-items: center; }
      .group-name { font-size: 1.125rem; }
      .badge { margin-left: 0.625rem; padding: 0.125rem 0.5rem; font-size: 0.75rem; color: #4c8dff;
               border: 0.0625rem solid #4c8dff; border-radius: 1rem; }
      .list { display: flex; flex-direction: column; }
      .item { display: flex; justify-content: space-between; align-items: center;
              margin-bottom: 0.5rem; padding: 0.875rem 1.125rem;
              border: 0.0625rem solid #2c2e36; border-radius: 0.375rem;
              background-color: #1c1e24; cursor: pointer; }
      .item:hover { border-color: #4c8dff; background-color: #22252d; }
      .replaced { cursor: default; opacity: 0.5; }
      .replaced:hover { border-color: #2c2e36; background-color: #1c1e24; }
      .name { font-size: 1rem; }
      .path { color: #8a8d96; font-size: 0.8125rem; }
      .empty { color: #8a8d96; }
      .code { color: #e8e8ea; }`;

/**
 * One row per view. A view of a template other than the running one also carries
 * `data-template`, so a click switches the server to it before opening the view.
 * A view the running template replaces (`replacedBy`: its name) gets no link,
 * since its address opens the template's view.
 */
function generateViewRows(views: View[], template?: TemplateInfo, replacedBy?: string) {
    return views
        .map((view) => {
            const name = escapeHtml(view.name);
            const component = escapeHtml(toPosix(path.relative(path.dirname(view.dir), view.component)));
            if (replacedBy) {
                return `        <div class="item replaced">
          <div class="name">${name}</div>
          <div class="path">replaced by ${escapeHtml(replacedBy)}</div>
        </div>`;
            }
            const switchTo = template
                ? ` data-template="${escapeHtml(template.id)}" data-name="${escapeHtml(template.name)}"`
                : '';

            return `        <div class="item" role="link" data-href="/${name}"${switchTo}>
          <div class="name">${name}</div>
          <div class="path">${component}</div>
        </div>`;
        })
        .join('\n');
}

const templateViews = (template: TemplateInfo) => discoverViews(template.views).sort((a, b) => a.name.localeCompare(b.name));

/** A template's heading - name, "active" on the running one, folder - and its views. */
function generateTemplateGroup(template: TemplateInfo, active: boolean) {
    const views = templateViews(template);
    const title = template.description ? ` title="${escapeHtml(template.description)}"` : '';
    const rows = views.length
        ? `<div class="list">\n${generateViewRows(views, active ? undefined : template)}\n      </div>`
        : `<div class="empty">No views yet.</div>`;

    return `<div class="group"${title}>
        <div class="group-title">
          <div class="group-name">${escapeHtml(template.name)}</div>
          ${active ? '<div class="badge">active</div>' : ''}
        </div>
        <div class="path">templates/${escapeHtml(template.id)}</div>
      </div>
      ${rows}`;
}

/**
 * Script for the views of templates that are not running. A click POSTs
 * `/__template/<id>` - a POST so that reloading, going back or prefetching never
 * switches by accident - shows "Switching" in place of the list, polls
 * `/__template` until the restarted server reports the new id, then opens the view.
 *
 * XMLHttpRequest rather than `fetch`, and `onreadystatechange` rather than
 * `onload`/`onerror`: Gameface 3.2 fires only the former. A request cut off by
 * the restart may never finish, so each one also gives up after 2 seconds.
 */
const TEMPLATE_SCRIPT = `
      function request(method, url, done) {
        var xhr = new XMLHttpRequest();
        var finished = false;
        function finish(status, text) {
          if (finished) return;
          finished = true;
          done(status, text);
        }
        xhr.onreadystatechange = function () {
          if (xhr.readyState === 4) finish(xhr.status, xhr.responseText);
        };
        setTimeout(function () {
          if (finished) return;
          try { xhr.abort(); } catch (error) {}
          finish(0, '');
        }, 2000);
        xhr.open(method, url);
        xhr.send();
      }

      function switchAndOpen(row) {
        var id = row.getAttribute('data-template');
        var href = row.getAttribute('data-href');
        var page = document.querySelector('.page');
        page.innerHTML = '<div class="title"></div><div class="subtitle"></div>';
        page.querySelector('.title').textContent = 'Switching to ' + row.getAttribute('data-name');
        page.querySelector('.subtitle').textContent =
          'The dev server is restarting with templates/' + id + '. ' + href + ' opens when it is ready.';

        request('POST', '/${TEMPLATE_SEGMENT}/' + encodeURIComponent(id), function () { waitFor(id, href); });
      }

      function waitFor(id, href) {
        setTimeout(function () {
          request('GET', '/${TEMPLATE_SEGMENT}?t=' + Date.now(), function (status, text) {
            if (status === 200 && text === id) window.location.href = href;
            else waitFor(id, href);
          });
        }, 300);
      }`;

/**
 * The page served at `/` in development. Styles: `PAGE_STYLE`.
 *
 * Without templates it lists the views. With templates it lists the views of
 * `viewsRoot` itself (only when there are any), then every template with its
 * views: the running one marked active, the others a click away. A view of
 * `viewsRoot` that the running template has too is marked replaced.
 */
function generateIndexPage(views: View[], viewsRoot: string, templates?: TemplateSwitch) {
    const root = escapeHtml(toPosix(viewsRoot));
    const active = templates?.templates.find((template) => template.id === templates.current);
    const replaced = new Set(active ? templateViews(active).map((view) => view.name) : []);
    const rows = views
        .map((view) => generateViewRows([view], undefined, replaced.has(view.name) ? active!.name : undefined))
        .join('\n');
    const ownViews = views.length ? `<div class="list">\n${rows}\n      </div>` : '';

    let subtitle: string;
    let body: string;

    if (templates) {
        subtitle = 'A view from another template switches the dev server to that template, then opens.';
        body = [
            ownViews ? `<div class="section">${root}</div>\n      ${ownViews}` : '',
            `<div class="section">Templates</div>`,
            ...templates.templates.map((template) => generateTemplateGroup(template, template.id === templates.current)),
        ]
            .filter(Boolean)
            .join('\n      ');
    } else {
        subtitle = `${views.length} view${views.length === 1 ? '' : 's'} in ${root}`;
        body = ownViews || `<div class="empty">No views yet. Create <span class="code">${root}/my-view/MyView.tsx</span> to add one.</div>`;
    }

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Views</title>
    <style>${PAGE_STYLE}
    </style>
  </head>
  <body>
    <div class="page">
      <div class="title">Views</div>
      <div class="subtitle">${subtitle}</div>
      ${body}
    </div>
    <script>
${templates ? TEMPLATE_SCRIPT : ''}
      // Gameface does not navigate on <a href>, so the rows are plain elements
      // that navigate from script. Works the same in a browser.
      function bindView(element) {
        element.addEventListener('click', function () {
          if (element.getAttribute('data-template')) switchAndOpen(element);
          else window.location.href = element.getAttribute('data-href');
        });
      }

      var rows = document.querySelectorAll('[data-href]');
      for (var i = 0; i < rows.length; i++) bindView(rows[i]);
    </script>
  </body>
</html>
`;
}

export interface TemplateInfo {
    /** Folder name under `templates/`, and the id in `/__template/<id>`. */
    id: string;
    /** Shown as its heading on the views page. */
    name: string;
    /** Shown as the heading's tooltip. */
    description?: string;
    /** Absolute path of its views folder, listed on the views page. */
    views: string;
}

/** Lets the views page switch the template the dev server lays over the views root. */
export interface TemplateSwitch {
    /** Id of the template the server runs with now. */
    current: string;
    /** Every template, in the order the views page lists them. */
    templates: TemplateInfo[];
    /**
     * Makes the next config load pick `id`. The plugin restarts the dev server
     * right after, which loads the config again.
     */
    select(id: string): void;
}

export interface ViewsPluginOptions {
    /** Folder holding the view folders, relative to the project root or absolute. The Vite root. */
    root: string;
    /**
     * More folders of views laid over `root`, in order. Their views are served and
     * built as if they were in `root`. Defaults to none.
     */
    overlays?: string[];
    /** Lists every template and its views on the views page, and switches between them. Dev server only. */
    templates?: TemplateSwitch;
}

export default function gamefaceViews({ root, overlays = [], templates }: ViewsPluginOptions): Plugin {
    const viewsRoot = path.resolve(root);
    const viewsRootPosix = toPosix(viewsRoot);
    const roots = [viewsRoot, ...overlays.map((overlay) => path.resolve(overlay))];

    let resolvedConfig: ResolvedConfig | undefined;

    const allViews = () => discoverAllViews(roots);
    const findView = (name: string) => allViews().find((view) => view.name === name);

    /** The view a generated file belongs to, or null if the path is not ours. */
    const viewOf = (file: string, fileName: string) => {
        const normalized = toPosix(path.normalize(file));
        if (path.posix.basename(normalized) !== fileName) return null;

        const dir = path.posix.dirname(normalized);
        if (path.posix.dirname(dir) !== viewsRootPosix) return null;

        return findView(path.posix.basename(dir)) ?? null;
    };

    return {
        name: 'gameface-views',
        enforce: 'pre',

        config() {
            // Always under the views root, also for a view from an overlay, so the
            // built page lands in `<outDir>/<view>/index.html` either way.
            const input = Object.fromEntries(
                allViews().map((view) => [
                    `${view.name}/index`,
                    toPosix(path.join(viewsRoot, view.name, HTML_FILE)),
                ])
            );

            // Without `mpa` Vite rewrites every unknown URL to `/index.html`,
            // which would swallow `/hud` before the middleware below sees it.
            return { appType: 'mpa', build: { rollupOptions: { input } } };
        },

        resolveId(source) {
            const fileName = path.basename(cleanUrl(source));
            if (fileName !== ENTRY_FILE && fileName !== HTML_FILE) return;

            // Build inputs come in as absolute paths, while the document
            // references its entry as `/<view>/__view-entry.js`, which is
            // relative to the views root.
            const candidates = [
                path.normalize(cleanUrl(source)),
                path.join(viewsRoot, cleanUrl(source)),
            ];

            return candidates.map(toPosix).find((file) => viewOf(file, fileName));
        },

        load(id) {
            const file = path.normalize(cleanUrl(id));

            const htmlView = viewOf(file, HTML_FILE);
            if (htmlView) return generateHtml(htmlView);

            const entryView = viewOf(file, ENTRY_FILE);
            if (entryView) return generateEntry(entryView, viewsRoot, roots);

            return null;
        },

        configureServer(server) {
            // Registered after Vite's own middlewares so real files keep winning,
            // but before the one that would answer with a 404.
            return () => {
                server.middlewares.use(async (req, res, next) => {
                    const pathname = toPathname(req.url ?? '/');
                    if (pathname === null) return next();

                    const segments = pathname.split('/').filter(Boolean);

                    // POST `/__template/<id>`: restart with that template. Only a POST
                    // switches, so a reload, the back button or a prefetch never does.
                    if (templates && req.method === 'POST' && segments[0] === TEMPLATE_SEGMENT && segments.length === 2) {
                        const template = templates.templates.find((candidate) => candidate.id === segments[1]);
                        if (!template) return next();

                        res.statusCode = 204;
                        res.end();

                        if (template.id !== templates.current) {
                            templates.select(template.id);
                            server.config.logger.info(`Switching to the ${template.name} template (templates/${template.id})`, { timestamp: true });
                            // After the answer is out: the restart closes this server.
                            setTimeout(() => {
                                server.restart().catch((error) => server.config.logger.error(`Restart failed: ${error}`));
                            }, 50);
                        }
                        return;
                    }

                    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

                    const send = (html: string) => {
                        res.setHeader('Content-Type', 'text/html');
                        res.setHeader('Cache-Control', 'no-cache');
                        res.end(html);
                    };

                    if (segments.length === 0 || pathname === '/index.html') {
                        // With templates, each template lists its own views, so the
                        // top list is only the views root's.
                        const views = templates ? discoverAllViews([viewsRoot]) : allViews();
                        return send(generateIndexPage(views, viewsRoot, templates));
                    }

                    // GET `/__template`: which template this server runs with, polled while switching.
                    if (templates && segments.length === 1 && segments[0] === TEMPLATE_SEGMENT) {
                        res.setHeader('Content-Type', 'text/plain');
                        res.setHeader('Cache-Control', 'no-cache');
                        return res.end(templates.current);
                    }

                    // `/hud`, `/hud/` and `/hud/index.html` all open the view.
                    if (segments.length > 2) return next();
                    if (segments.length === 2 && segments[1] !== HTML_FILE) return next();

                    const view = findView(segments[0]);
                    if (!view) return next();

                    const url = `/${view.name}/${HTML_FILE}`;
                    send(await server.transformIndexHtml(url, generateHtml(view), req.originalUrl));
                });
            };
        },

        configResolved(config) {
            resolvedConfig = config;
        },

        configurePreviewServer(server) {
            // The built views live in `<outDir>/<view>/index.html`; let them be
            // opened without the trailing slash, the same way dev does. This
            // looks at what was built rather than at the views folder, because
            // `vite preview` is not always run with the mode it was built with.
            return () => {
                server.middlewares.use((req, res, next) => {
                    const pathname = toPathname(req.url ?? '/');
                    const segments = pathname?.split('/').filter(Boolean) ?? [];

                    if (segments.length === 1) {
                        const outDir = resolvedConfig?.build.outDir ?? '';
                        const html = path.join(outDir, segments[0], HTML_FILE);
                        if (fs.existsSync(html)) req.url = `/${segments[0]}/${HTML_FILE}`;
                    }

                    next();
                });
            };
        },
    };
}
