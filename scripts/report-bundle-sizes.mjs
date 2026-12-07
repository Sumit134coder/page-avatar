import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const PACKAGES = [
  { name: '@page-avatar/core', dir: 'packages/core', goalKb: 15 },
  { name: '@page-avatar/react', dir: 'packages/react', goalKb: 5 },
  { name: '@page-avatar/vue', dir: 'packages/vue', goalKb: 5 },
  { name: '@page-avatar/assets', dir: 'packages/assets', goalKb: 5 },
];

console.log('Bundle Size Report (ESM dist/index.js):');
console.log('Package | Minified | Gzipped | Target | Status');
console.log('---|---|---|---|---');

let hasFailure = false;
for (const pkg of PACKAGES) {
  const filePath = join(process.cwd(), pkg.dir, 'dist', 'index.js');
  const buf = readFileSync(filePath);
  const gz = gzipSync(buf, { level: 9 });
  const minKb = (buf.length / 1024).toFixed(2);
  const gzKb = (gz.length / 1024).toFixed(2);
  const ok = gz.length / 1024 <= pkg.goalKb;
  if (!ok) hasFailure = true;
  console.log(
    `${pkg.name} | ${minKb} KB | ${gzKb} KB | <= ${pkg.goalKb} KB | ${ok ? 'PASS' : 'OVER'}`,
  );
}

if (hasFailure) {
  process.exitCode = 1;
}
