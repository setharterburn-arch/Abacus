import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (path.endsWith('.js') && !path.includes('/_lib/')) out.push(path);
  }
  return out;
}

const root = join(process.cwd(), 'dist-api', 'api');
const files = walk(root);
if (files.length === 0) {
  console.error('No compiled API handlers found in dist-api/api');
  process.exit(1);
}

let failed = false;
for (const file of files) {
  try {
    const mod = await import(pathToFileURL(file).href);
    if (typeof mod.default !== 'function') throw new Error('handler has no default export');
    console.log(`imported ${file}`);
  } catch (error) {
    failed = true;
    console.error(`FAILED ${file}: ${error instanceof Error ? error.stack || error.message : error}`);
  }
}

if (failed) process.exit(1);
console.log(`Imported ${files.length} compiled API handlers under Node`);
