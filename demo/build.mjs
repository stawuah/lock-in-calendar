// Builds demo/index.html: the real page with sample data instead of Claude.
import { readFileSync, writeFileSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const page = read('../index.html'), tag = '<script type="module">';
if (page.split(tag).length !== 2) throw new Error('Expected exactly one module script in index.html');
writeFileSync(new URL('index.html', import.meta.url), page.replace(tag, () => `<script>\n${read('mock.js')}</script>\n${tag}`));
console.log('Built demo/index.html. Open it in a browser.');
