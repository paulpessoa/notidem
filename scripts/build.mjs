// Builds the Chrome Web Store package: node scripts/build.mjs
// No dependencies and no `zip` binary, so it runs the same on Windows.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ext = path.join(root, 'extension');
// Allow list: store-assets are uploaded separately and never shipped.
const INCLUDE = ['manifest.json', 'assets', 'src', 'vendor'];
const ALLOWED = /\.(json|js|html|css|png)$/;

function walk(rel) {
  const abs = path.join(ext, rel);
  if (!fs.statSync(abs).isDirectory()) return [rel];
  return fs.readdirSync(abs).flatMap((name) => walk(`${rel}/${name}`));
}

const files = INCLUDE.flatMap(walk).sort();
const unexpected = files.filter((f) => !ALLOWED.test(f) || /(^|\/)\.|\.test\.js$/.test(f));
if (unexpected.length) throw new Error(`Unexpected files in the package: ${unexpected.join(', ')}`);

for (const f of files.filter((f) => f.startsWith('src/') && f.endsWith('.js'))) {
  const res = spawnSync(process.execPath, ['--check', path.join(ext, f)], { stdio: 'inherit' });
  if (res.status !== 0) process.exit(1);
}

// Minimal ZIP writer (deflate, fixed timestamp so equal sources give equal zips).
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const locals = [];
const central = [];
let offset = 0;
for (const name of files) {
  const data = fs.readFileSync(path.join(ext, name));
  const packed = zlib.deflateRawSync(data, { level: 9 });
  const nameBuf = Buffer.from(name, 'utf8');
  const common = Buffer.alloc(26);
  common.writeUInt16LE(20, 0);            // version needed
  common.writeUInt16LE(0x0800, 2);        // UTF-8 names
  common.writeUInt16LE(8, 4);             // deflate
  common.writeUInt16LE(0, 6);             // time
  common.writeUInt16LE(DOS_DATE, 8);
  common.writeUInt32LE(zlib.crc32(data), 10);
  common.writeUInt32LE(packed.length, 14);
  common.writeUInt32LE(data.length, 18);
  common.writeUInt16LE(nameBuf.length, 22);
  const local = Buffer.concat([Buffer.from('PK\x03\x04'), common, nameBuf, packed]);
  const head = Buffer.alloc(6);
  head.write('PK\x01\x02', 0, 'latin1');
  head.writeUInt16LE(20, 4);              // version made by
  const tail = Buffer.alloc(14);
  tail.writeUInt32LE(offset, 10);
  central.push(Buffer.concat([head, common, tail, nameBuf]));
  locals.push(local);
  offset += local.length;
}
const dir = Buffer.concat(central);
const end = Buffer.alloc(22);
end.write('PK\x05\x06', 0, 'latin1');
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(dir.length, 12);
end.writeUInt32LE(offset, 16);

const { version } = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
const out = path.join(root, 'dist', `notidem-v${version}.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([...locals, dir, end]));
console.log(`Built ${out} (${files.length} files, ${Math.round(fs.statSync(out).size / 1024)} KB)`);
