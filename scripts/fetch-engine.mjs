import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'public', 'engine');
const base = 'https://github.com/Maicarons/pikafish-js/releases/latest/download';
const netUrl = 'https://github.com/official-pikafish/Networks/releases/download/master-net/pikafish.nnue';
const netSha = '810ef8ecb0d0697755deac0a1d956296d762132f63b74fc4f8658f2ec5203f5b';
const netSize = 50309463;
const builds = ['threads-simd', 'single-simd', 'single-nosimd'];

await mkdir(out, { recursive: true });
console.log('Downloading upstream Pikafish release checksum manifest…');
const sumsText = await fetchText(base + '/SHA256SUMS');
const sums = new Map(sumsText.split('\n').map(line => line.trim().split(/\s+/)).filter(x => x.length === 2).map(([hash, name]) => [name, hash.toLowerCase()]));
if (!sums.size) throw new Error('Upstream SHA256SUMS is empty or malformed.');

for (const build of builds) {
  const dir = join(out, 'strong', build);
  await mkdir(dir, { recursive: true });
  for (const ext of ['js', 'wasm']) {
    const name = `strong-${build}.pikafish.${ext}`;
    const expected = sums.get(name);
    if (!expected) throw new Error(`Upstream SHA256SUMS does not list ${name}`);
    const bytes = await fetchBytes(`${base}/${name}`);
    const actual = sha256(bytes);
    if (actual !== expected) throw new Error(`${name} checksum mismatch: ${actual}`);
    await writeFile(join(dir, `pikafish.${ext}`), bytes);
    console.log(`Verified ${name} (${bytes.byteLength} bytes)`);
  }
}
console.log('Downloading official strong NNUE network (~50 MB)…');
const net = await fetchBytes(netUrl);
const actualNetSha = sha256(net);
if (net.byteLength !== netSize || actualNetSha !== netSha) {
  throw new Error(`NNUE verification failed: size=${net.byteLength}, sha256=${actualNetSha}`);
}
await writeFile(join(out, 'pikafish.nnue'), net);
console.log(`Verified pikafish.nnue (${net.byteLength} bytes, SHA-256 ${actualNetSha})`);

async function fetchText(url) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`HTTP ${response.status} while fetching ${url}`);
  return response.text();
}
async function fetchBytes(url) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`HTTP ${response.status} while fetching ${url}`);
  return new Uint8Array(await response.arrayBuffer());
}
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}
