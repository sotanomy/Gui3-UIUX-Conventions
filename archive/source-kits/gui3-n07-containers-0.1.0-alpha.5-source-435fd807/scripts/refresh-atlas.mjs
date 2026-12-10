import { copyFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const outputs = [
  ['demo/dist/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html', 'atlas/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html'],
  ['capture-demo/dist/n07-container-atlas.html', 'atlas/GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html'],
];

for (const [source, destination] of outputs) {
  await copyFile(new URL(source, root), new URL(destination, root));
}
