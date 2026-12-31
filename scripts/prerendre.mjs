import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { rendre } from '../.ssr/prerendu.js';

const page = readFileSync('dist/index.html', 'utf8'), repere = '<div id="racine"></div>';
if (!page.includes(repere)) throw new Error('repère absent de dist/index.html');
writeFileSync('dist/index.html', page.replace(repere, () => `<div id="racine">${rendre()}</div>`));
rmSync('.ssr', { recursive: true });
