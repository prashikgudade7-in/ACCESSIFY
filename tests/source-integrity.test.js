import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

async function collectJsxFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectJsxFiles(fullPath));
    else if (/\.(jsx|tsx)$/.test(entry.name)) files.push(fullPath);
  }
  return files;
}

function getImportedBindings(source) {
  const names = new Set();
  const importPattern = /import\s+([\s\S]*?)\s+from\s+['"][^'"]+['"]/g;
  for (const match of source.matchAll(importPattern)) {
    const clause = match[1].trim();
    const namedBlock = clause.match(/\{([\s\S]*?)\}/);
    if (namedBlock) {
      for (const item of namedBlock[1].split(',')) {
        const specifier = item.trim();
        if (!specifier) continue;
        const localName = specifier.split(/\s+as\s+/).at(-1).trim();
        if (/^[A-Za-z_$][\w$]*$/.test(localName)) names.add(localName);
      }
    }
    const defaultPart = clause.split(',')[0].trim();
    if (defaultPart && !defaultPart.startsWith('{') && !defaultPart.startsWith('*') &&
        /^[A-Za-z_$][\w$]*$/.test(defaultPart)) {
      names.add(defaultPart);
    }
    const namespace = clause.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
    if (namespace) names.add(namespace[1]);
  }
  return names;
}

test('all capitalized JSX components are imported or locally declared', async () => {
  const files = await collectJsxFiles(path.resolve('src'));
  const issues = [];

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const available = getImportedBindings(source);

    for (const match of source.matchAll(/\b(?:function|class)\s+([A-Z][A-Za-z0-9_$]*)\b/g)) {
      available.add(match[1]);
    }
    for (const match of source.matchAll(/\b(?:const|let|var)\s+([A-Z][A-Za-z0-9_$]*)\b/g)) {
      available.add(match[1]);
    }

    for (const match of source.matchAll(/<([A-Z][A-Za-z0-9_$]*)\b/g)) {
      const component = match[1];
      if (!available.has(component)) {
        issues.push(`${path.relative(process.cwd(), file)}: ${component}`);
      }
    }
  }

  assert.deepEqual(issues, [], `Unresolved JSX components:\n${issues.join('\n')}`);
});
