import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildSync } from 'esbuild';
import { sharedContent, verifyPluginRelease } from '../runtime/lib/plugin-release.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const digest = value => createHash('sha256').update(value).digest('hex');
const source = path.join(root, 'plugins/deepseek-client.mjs');
const output = path.join(root, 'plugin-ui/deepseek-client.js');
const client = buildSync({
  entryPoints: [source], bundle: true, write: false, platform: 'browser', format: 'cjs',
  external: ['react'], target: 'chrome120',
  banner: { js: 'window.__ModuleLoader__.load({id:"@depie99/atl-plugin",factory:(require)=>{var module={exports:{}};var exports=module.exports;' },
  footer: { js: 'return module.exports;}});' },
}).outputFiles[0].text;
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, client);

const releasePath = path.join(root, 'atl-release.json');
const release = JSON.parse(fs.readFileSync(releasePath, 'utf8'));
release.content = sharedContent(root);
release.ui ||= {};
release.ui.deepseek = { path: 'plugin-ui/deepseek-client.js', sha256: digest(client) };
fs.writeFileSync(releasePath, JSON.stringify(release, null, 2) + '\n');
verifyPluginRelease(root);
console.log(`Built ${path.relative(root, output)} for ${release.version} (Core ${release.coreCommit}).`);
