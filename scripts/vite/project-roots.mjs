import fs from 'node:fs';
import path from 'node:path';

/**
 * Where a project's source lives.
 *
 * In a project made from the boilerplate that is only `src/`. The GFUI repo also
 * holds the editor's project templates in `templates/<id>/` - their own views,
 * custom components and assets - and lays one of them over `src/`, the same way
 * the editor copies a template on top of the boilerplate. It defaults to
 * `starter`; switch it from the dev server's views page, or start with the
 * `TEMPLATE` environment variable.
 *
 * Plain JavaScript so `npm run gen-images` can use it without a TypeScript loader.
 */

export const DEFAULT_TEMPLATE = 'starter';

/**
 * @typedef {object} ProjectRoots
 * @property {string | null} template The template laid over `src/`, or null when the project has no `templates/` folder.
 * @property {string[]} src The `src` folders, bottom first: the boilerplate's, then the template's.
 * @property {string[]} views `<src>/views` for each of `src`.
 * @property {string[]} assets `<src>/assets` for each of `src`.
 * @property {string[]} customComponents `<src>/custom-components` for each of `src`.
 */

/**
 * Ids of the templates in `<projectRoot>/templates`: folders holding a `template.json`.
 *
 * @param {string} projectRoot
 * @returns {string[]}
 */
export function listTemplates(projectRoot) {
    const templatesDir = path.join(projectRoot, 'templates');
    if (!fs.existsSync(templatesDir)) return [];

    return fs.readdirSync(templatesDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(templatesDir, entry.name, 'template.json')))
        .map((entry) => entry.name)
        .sort();
}

/**
 * @typedef {object} TemplateInfo
 * @property {string} id The template's folder name.
 * @property {string} name Display name from `template.json`, or the id when it has none.
 * @property {string} [description]
 */

/**
 * A template's `template.json`, with its folder name as `id`.
 *
 * @param {string} projectRoot
 * @param {string} id
 * @returns {TemplateInfo}
 */
export function readTemplate(projectRoot, id) {
    const file = path.join(projectRoot, 'templates', id, 'template.json');
    const { name, description } = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { id, name: name || id, description };
}

/**
 * @param {string} projectRoot
 * @param {string | undefined} [template] Defaults to the `TEMPLATE` environment variable, then `starter`.
 * @returns {ProjectRoots}
 */
export function projectRoots(projectRoot, template = process.env.TEMPLATE) {
    const src = [path.join(projectRoot, 'src')];
    const templates = listTemplates(projectRoot);
    let chosen = null;

    if (templates.length > 0) {
        chosen = template || DEFAULT_TEMPLATE;
        if (!templates.includes(chosen)) {
            throw new Error(`TEMPLATE=${chosen} is not a template. Use one of: ${templates.join(', ')}.`);
        }
        src.push(path.join(projectRoot, 'templates', chosen, 'src'));
    }

    /** @param {string} name */
    const sub = (name) => src.map((dir) => path.join(dir, name));

    return {
        template: chosen,
        src,
        views: sub('views'),
        assets: sub('assets'),
        customComponents: sub('custom-components'),
    };
}

/** @param {string} file */
const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();

/**
 * A Vite alias that points at several folders laid over each other, bottom first.
 * `@assets/icons/a.png` resolves to the topmost folder that has `icons/a.png`,
 * and to the bottom one when none does.
 *
 * @param {string} find
 * @param {string[]} dirs
 * @returns {import('vite').Alias}
 */
export function overlayAlias(find, dirs) {
    const [base, ...overlays] = dirs;
    const topFirst = [...overlays].reverse();

    return {
        find,
        replacement: base,
        async customResolver(updatedId, importer, options) {
            const rest = path.relative(base, updatedId);

            for (const dir of topFirst) {
                const candidate = path.join(dir, rest);
                // A plain file check first: Vite resolves CSS `url()`s with an
                // alias-only resolver, where `this.resolve` finds nothing.
                if (isFile(candidate)) return { id: candidate };

                const resolved = await this.resolve(candidate, importer, { ...options, skipSelf: true });
                if (resolved) return resolved;
            }

            return (await this.resolve(updatedId, importer, { ...options, skipSelf: true })) ?? { id: updatedId };
        },
    };
}
