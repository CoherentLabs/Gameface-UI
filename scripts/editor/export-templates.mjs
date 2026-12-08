// Writes what the Coherent Editor bundles to create new projects (User Flow F-10 to F-12):
//
//   <out>/boilerplate/          one GFUI project with no views: library components, the root
//                               global.scss, tokens, glyphs, the build setup
//   <out>/templates/<id>/       each template's overlay - template.json plus src/ (views,
//                               custom components, assets) - copied on top of the boilerplate
//
// Usage: node scripts/editor/export-templates.mjs [out]   (default out: dist-editor)
//
// Only files git knows about are exported (tracked, or new and not ignored), so local
// leftovers never reach a project.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { listTemplates } from '../vite/project-roots.mjs';

const ROOT = path.join(import.meta.dirname, '..', '..');
const OUT = path.resolve(ROOT, process.argv[2] ?? 'dist-editor');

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
const REPO_ONLY_SCRIPTS = ['run-test', 'test', 'build:test', 'dev:host', 'dev:test-view', 'gen-registry', 'export-editor-templates'];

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

fs.rmSync(OUT, { recursive: true, force: true });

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

console.log(`Written to ${path.relative(process.cwd(), OUT) || '.'}`);
