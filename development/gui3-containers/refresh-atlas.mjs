import { copyFile } from 'node:fs/promises';

const outputs = [
  ['nested-activity-atlas/dist/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html', 'atlas/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html'],
  ['demo/dist/n07-container-atlas.html', 'atlas/GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html'],
];

for (const [buildOutput, reviewPage] of outputs) {
  await copyFile(new URL(buildOutput, import.meta.url), new URL(reviewPage, import.meta.url));
}
