import {readFileSync, writeFileSync} from 'node:fs';

const styles = new URL('../src/', import.meta.url);
const sections = ['inspector.css', 'fields.css'];
const css = sections.map(name => readFileSync(new URL(name, styles), 'utf8').trimEnd());
writeFileSync(new URL('styles.css', styles), css.join('\n\n') + '\n');
