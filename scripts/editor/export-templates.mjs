// Writes what the Coherent Editor bundles to create new projects (User Flow F-10 to F-12):
//
//   <out>/boilerplate/          one GFUI project with no views: library components, the root
//                               global.scss, tokens, glyphs, the build setup
//   <out>/templates/<id>/       each template's overlay - template.json plus src/ (views,
//                               custom components, assets) - copied on top of the boilerplate
//
// Run `npm run export-editor-templates -- --help` for the options.
//
// Only files git knows about are exported (tracked, or new and not ignored), so local
// leftovers never reach a project. That is also why it runs from a GFUI checkout, with git.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import { listTemplates } from '../vite/project-roots.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const DEFAULT_OUT = 'dist-editor';

const HELP = `Exports the GFUI boilerplate and templates for the Coherent Editor.

Usage: npm run export-editor-templates -- [options]

Options:
  -p, --path <dir>  Folder to write to: outside the GFUI repo, or under ${DEFAULT_OUT}.
                    Relative paths start from the repo. Default: ${DEFAULT_OUT}
                    (always overwritten).
  -f, --force       Empty the folder first when it is not empty. Without it, a
                    non-empty folder given with --path stops the export.
  -h, --help        Show this help.

Writes <dir>/boilerplate and <dir>/templates/<id>, creating <dir> when it does not exist.

Example: npm run export-editor-templates -- -p "D:/editor/resources" -f`;

/** Prints `message` and exits with an error code, so a build that runs the export stops too. */
function fail(message) {
    console.error(`export-editor-templates: ${message}`);
    process.exit(1);
}

let options;
try {
    ({ values: options } = parseArgs({
        options: {
            path: { type: 'string', short: 'p' },
            force: { type: 'boolean', short: 'f', default: false },
            help: { type: 'boolean', short: 'h', default: false },
        },
    }));
} catch (error) {
    fail(`${error.message}\n\n${HELP}`);
}

if (options.help) {
    console.log(HELP);
    process.exit(0);
}

const OUT = path.resolve(ROOT, options.path ?? DEFAULT_OUT);
// dist-editor is emptied without --force, whether -p names it or not.
const isDefaultOut = path.relative(path.join(ROOT, DEFAULT_OUT), OUT) === '';

/** True when `inner` is `outer` or inside it. Case-insensitive on Windows. */
function isWithin(inner, outer) {
    const relative = path.relative(outer, inner);
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

/**
 * Refuses folders that emptying would do real damage to, --force or not: a drive root,
 * the home folder, the GFUI repo or a folder holding it, and any folder inside the repo
 * other than `dist-editor` and the folders under it. Ignored folders are refused too:
 * `-p node_modules -f` would otherwise wipe the installed packages.
 */
function checkSafe(dir) {
    if (path.parse(dir).root === dir) fail(`refusing to write to the drive root ${dir}.`);
    if (path.relative(os.homedir(), dir) === '') fail(`refusing to write to the home folder ${dir}.`);
    if (isWithin(ROOT, dir)) fail(`refusing to write to ${dir}: it holds the GFUI repo.`);
    if (isWithin(dir, ROOT) && !isWithin(dir, path.join(ROOT, DEFAULT_OUT))) {
        fail(`refusing to write to ${dir}: it is inside the GFUI repo. Use ${DEFAULT_OUT}, a folder under it, or a folder outside the repo.`);
    }
}

/** Makes `dir` an existing, empty folder, or stops when it holds files and may not be emptied. */
function prepareOut(dir, mayEmpty) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        return;
    }
    if (!fs.statSync(dir).isDirectory()) fail(`${dir} is a file, not a folder.`);

    const entries = fs.readdirSync(dir);
    if (entries.length === 0) return;

    if (!mayEmpty) {
        const shown = entries.slice(0, 5).join(', ') + (entries.length > 5 ? `, and ${entries.length - 5} more` : '');
        fail(`${dir} is not empty (${shown}). Pass --force to empty it and export there, or choose another folder.`);
    }
    // Empty it rather than delete it, so a folder another tool created or links to stays.
    for (const entry of entries) fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
}

/** Paths, relative to the repo root, that make up the boilerplate. A folder means everything under it. */
const BOILERPLATE = [
    'src',
    'scripts/vite',
    'scripts/images',
    'scripts/babel',
    'eslint-custom-rules',
    'eslint.config.mjs',
    'vite.config.mts',
    'tsconfig.json',
    'package.json',
    '.gitignore',
    'LICENSE.txt',
];

/** Left out of the boilerplate: recipes are fetched on demand through the GamefaceUI CLI (F-11). */
const BOILERPLATE_EXCLUDE = ['src/recipes'];

/** package.json scripts that only make sense in the GFUI repo: tests, the registry and this export. */
const REPO_ONLY_SCRIPTS = ['run-test', 'test', 'build:test', 'dev:host', 'dev:test-view', 'gen-registry', 'export-editor-templates', 'render-editor-previews'];

const under = (file, dir) => file === dir || file.startsWith(`${dir}/`);

function gitFiles() {
    const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT });
    return output.toString('utf8').split('\0').filter((file) => file && fs.existsSync(path.join(ROOT, file)));
}

function copy(file, to) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(ROOT, file), to);
}

/** The repo's package.json without the scripts that need files the boilerplate does not have. */
function boilerplatePackageJson() {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    for (const name of REPO_ONLY_SCRIPTS) delete pkg.scripts[name];
    return `${JSON.stringify(pkg, null, 2)}\n`;
}

/** The repo's tsconfig.json without the path fallbacks into `templates/`. */
function boilerplateTsconfig() {
    const source = fs.readFileSync(path.join(ROOT, 'tsconfig.json'), 'utf8');
    return source.replace(/,\s*"templates\/[^"]*"/g, '');
}

const files = gitFiles();

checkSafe(OUT);
prepareOut(OUT, options.force || isDefaultOut);

const boilerplateDir = path.join(OUT, 'boilerplate');
let boilerplateCount = 0;
for (const file of files) {
    if (!BOILERPLATE.some((dir) => under(file, dir))) continue;
    if (BOILERPLATE_EXCLUDE.some((dir) => under(file, dir))) continue;

    const to = path.join(boilerplateDir, file);
    if (file === 'package.json') {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.writeFileSync(to, boilerplatePackageJson());
    } else if (file === 'tsconfig.json') {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.writeFileSync(to, boilerplateTsconfig());
    } else {
        copy(file, to);
    }
    boilerplateCount++;
}
console.log(`boilerplate: ${boilerplateCount} files`);

for (const id of listTemplates(ROOT)) {
    const templateRoot = `templates/${id}`;
    const templateFiles = files.filter((file) => under(file, templateRoot));
    for (const file of templateFiles) {
        copy(file, path.join(OUT, 'templates', id, path.relative(templateRoot, file)));
    }
    console.log(`templates/${id}: ${templateFiles.length} files`);
}

console.log(`Written to ${OUT}`);
