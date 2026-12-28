// Renders a preview of every template view in the Gameface Player, for the Coherent Editor's
// New screen dialog (Use template) and New project dialog:
//
//   templates/<id>/previews/<view>.png    one per folder in templates/<id>/src/views
//
// The images are committed, so the export (export-templates.mjs) ships them with the templates.
// Run it again after changing a template view:
//
//   GAMEFACE_PATH=<Player.exe> npm run render-editor-previews
//
// GAMEFACE_PATH is the Player the e2e tests use (.env works too). Each template is served with
// `vite --mode <id>`; the Player opens every view, waits for it to settle and takes a screenshot.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { listTemplates } from '../vite/project-roots.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const WIDTH = 1280;
const HEIGHT = 720;
const SETTLE_MS = 3000;

function fail(message) {
    console.error(`render-editor-previews: ${message}`);
    process.exit(1);
}

/** GAMEFACE_PATH from the environment or .env, as scripts/test.js reads it. */
function playerPath() {
    let value = process.env.GAMEFACE_PATH;
    const env = path.join(ROOT, '.env');
    if (!value && fs.existsSync(env)) value = /^GAMEFACE_PATH=(.*)$/m.exec(fs.readFileSync(env, 'utf8'))?.[1]?.trim().replace(/^["']|["']$/g, '');
    if (!value) fail('set GAMEFACE_PATH to the Gameface Player executable.');
    return path.isAbsolute(value) ? value : path.resolve(ROOT, value);
}

const freePort = () => new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, () => {
        const { port } = server.address();
        server.close(() => resolve(port));
    });
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The body of a GET that answers 200, or undefined. */
const get = (url) => new Promise((resolve) => {
    http.get(url, (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => resolve(res.statusCode === 200 ? body : undefined));
    }).on('error', () => resolve(undefined));
});

async function waitFor(url, what) {
    for (let i = 0; i < 120; i++) {
        const body = await get(url);
        if (body !== undefined) return body;
        await sleep(500);
    }
    fail(`${what} didn't start (${url}).`);
}

/** The Player's page over the DevTools protocol: one call at a time is all this needs. */
async function connect(port) {
    const [page] = JSON.parse(await waitFor(`http://localhost:${port}/json`, 'The Player'));
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.id && pending.has(message.id)) {
            pending.get(message.id)(message);
            pending.delete(message.id);
        }
    };
    return {
        send: (method, params = {}) => new Promise((resolve, reject) => {
            const call = ++id;
            pending.set(call, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
            ws.send(JSON.stringify({ id: call, method, params }));
        }),
        close: () => ws.close(),
    };
}

const player = playerPath();
const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
for (const id of listTemplates(ROOT)) {
    const viewsDir = path.join(ROOT, 'templates', id, 'src', 'views');
    const views = fs.readdirSync(viewsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
    const vitePort = await freePort();
    const vite = spawn(process.execPath, [viteBin, '--mode', id, '--port', String(vitePort), '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
    const debugPort = await freePort();
    let playerProcess;
    try {
        await waitFor(`http://localhost:${vitePort}/`, `vite --mode ${id}`);
        playerProcess = spawn(player, [`--url=http://localhost:${vitePort}/${views[0]}`, `--debugger-port=${debugPort}`, '--enable-gui=false', `--width=${WIDTH}`, `--height=${HEIGHT}`], { cwd: os.tmpdir(), stdio: 'ignore' }); // its logs stay out of the repo
        const page = await connect(debugPort);
        await page.send('Page.enable');
        fs.mkdirSync(path.join(ROOT, 'templates', id, 'previews'), { recursive: true });
        for (const view of views) {
            await page.send('Page.navigate', { url: `http://localhost:${vitePort}/${view}` });
            await sleep(SETTLE_MS);
            const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
            const out = path.join('templates', id, 'previews', `${view}.png`);
            fs.writeFileSync(path.join(ROOT, out), Buffer.from(data, 'base64'));
            console.log(out);
        }
        page.close();
    } finally {
        playerProcess?.kill();
        vite.kill();
    }
}
