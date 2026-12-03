import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });

const source = new URL('./entry.png', import.meta.url);
const target = join(out, 'entry.png');
copyFileSync(source, target);

const bytes = statSync(target).size;
if (bytes < 1 || bytes > 1_048_576) {
  throw new Error(`entry.png is ${bytes} bytes; the limit is 1 MiB`);
}

const png = readFileSync(target);
const isPng = png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
if (!isPng) throw new Error('entry.png is not a PNG');
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);

console.log(`wrote ${target} (${bytes} bytes, ${width}x${height})`);
