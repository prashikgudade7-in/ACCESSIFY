import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const root = path.resolve('dist');
const files = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(fullPath);
    else if (/\.(?:js|css)$/.test(entry.name)) {
      const content = await (await import('node:fs/promises')).readFile(fullPath);
      files.push({ name: path.relative(root, fullPath), type: path.extname(fullPath), raw: content.length, gzip: gzipSync(content).length });
    }
  }
}
await stat(root);
await walk(root);
const js = files.filter((file) => file.type === '.js');
const css = files.filter((file) => file.type === '.css');
const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);
const kb = (bytes) => (bytes / 1024).toFixed(1);
console.log('\nACCESSIFY production bundle report');
console.log('JavaScript: ' + kb(sum(js, 'raw')) + ' KB raw / ' + kb(sum(js, 'gzip')) + ' KB gzip');
console.log('CSS:        ' + kb(sum(css, 'raw')) + ' KB raw / ' + kb(sum(css, 'gzip')) + ' KB gzip');
console.log('\nLargest JavaScript chunks (gzip):');
for (const file of [...js].sort((a, b) => b.gzip - a.gzip).slice(0, 10)) {
  console.log('  ' + kb(file.gzip).padStart(8) + ' KB  ' + file.name);
}
const failures = [];
if (sum(js, 'gzip') > 1536 * 1024) failures.push('Total JavaScript gzip exceeds 1.5 MB.');
if (Math.max(0, ...js.map((file) => file.gzip)) > 600 * 1024) failures.push('A JavaScript chunk exceeds 600 KB gzip.');
if (sum(css, 'gzip') > 200 * 1024) failures.push('Total CSS gzip exceeds 200 KB.');
if (failures.length) {
  console.error('\nBundle budget failed:\n- ' + failures.join('\n- '));
  process.exitCode = 1;
} else {
  console.log('\nBundle budgets: PASS');
}
