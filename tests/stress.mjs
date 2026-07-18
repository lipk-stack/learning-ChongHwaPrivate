import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const requiredFiles = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

for (const file of requiredFiles) {
  const fullPath = resolve(dist, file);
  await access(fullPath);
  assert.ok((await stat(fullPath)).size > 0, `${file} should not be empty`);
}

const manifest = JSON.parse(await readFile(resolve(dist, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.lang, 'zh-Hans');
assert.ok(manifest.icons.some((icon) => icon.sizes === '192x192'));
assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512'));

const port = 4174;
const origin = `http://127.0.0.1:${port}`;
const viteBin = resolve(root, 'node_modules/vite/bin/vite.js');
const preview = spawn(
  process.execPath,
  [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
);

let stderr = '';
preview.stderr.on('data', (chunk) => { stderr += chunk.toString(); });

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      // The preview process is still starting.
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 100));
  }
  throw new Error(`Preview did not start. ${stderr}`);
}

try {
  await waitForServer();
  const paths = ['/', '/manifest.webmanifest', '/sw.js', '/icons/icon-192.png', '/icons/icon-512.png'];
  const responses = await Promise.all(
    Array.from({ length: 20 }, () => paths).flat().map((path) => fetch(`${origin}${path}`)),
  );
  responses.forEach((response) => assert.equal(response.status, 200, response.url));

  const html = await (await fetch(origin)).text();
  assert.match(html, /知行伴学/);
  assert.match(html, /<script[^>]+src="\/assets\//);
  console.log(`Stress check passed: ${responses.length} asset requests, PWA manifest and offline files verified.`);
} finally {
  preview.kill();
}
