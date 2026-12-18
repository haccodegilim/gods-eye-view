import { readdir, rm, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
await mkdir(path.join(dist, 'legal'), { recursive: true });
// The source fork retains the original separate licences. The deployed static
// event media and named cable geometry assets are excluded from the preview.
await rm(path.join(dist, 'events', 'bhote-koshi-2026'), { recursive: true, force: true });
await rm(path.join(dist, 'quebec-cameras.json'), { force: true });
async function prune(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) await prune(file);
    else if (/^(?:cable-geo|landing-point-geo)(?:[.-]|$)/i.test(entry.name)) await rm(file);
  }
}
await prune(dist);
for (const file of ['LICENSE', 'DATA_SOURCES.md', 'SECURITY.md']) {
  await copyFile(path.join(root, file), path.join(dist, 'legal', file));
}
await copyFile(path.join(root, 'docs', 'TERRAPULSE_DATA_REVIEW.md'), path.join(dist, 'legal', 'TERRAPULSE_DATA_REVIEW.md'));
console.log('Hosted output prepared; upstream and fork data notices included.');
