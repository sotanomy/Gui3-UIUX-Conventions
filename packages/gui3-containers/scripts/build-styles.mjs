import {readFileSync, writeFileSync} from 'node:fs';

const styles = new URL('../src/', import.meta.url);
const sections = ['frame.css', 'structural.css', 'overlays.css', 'nested-activity.css', 'workbench.css', 'tier2.css'];
const css = sections.map(name => readFileSync(new URL(name, styles), 'utf8').trimEnd());
writeFileSync(new URL('styles.css', styles), css.join('\n\n') + '\n');
