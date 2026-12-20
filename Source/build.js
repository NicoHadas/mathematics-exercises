// Usage: node build.js <source-fragment.html> <output.pdf>
// Renders $...$ and $$...$$ with KaTeX, wraps in a page template, prints to PDF with headless Chrome.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const katex = require('katex');

const [src, out] = process.argv.slice(2);
let body = fs.readFileSync(src, 'utf8');

const render = (tex, display) =>
  katex.renderToString(tex, { displayMode: display, throwOnError: true });

body = body.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => render(t, true));
body = body.replace(/\$([^$\n]+?)\$/g, (_, t) => render(t, false));

const css = `
@page { size: A4; margin: 18mm 18mm 18mm 18mm; }
body { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 11pt; line-height: 1.45; color: #111; }
h1 { font-size: 20pt; margin: 0 0 2mm; }
h2 { break-after: avoid; font-size: 13.5pt; margin: 7mm 0 2mm; padding-bottom: 1mm; border-bottom: 1.5px solid #333; }
.meta { color: #444; margin-bottom: 4mm; }
.q { margin: 4mm 0 0; break-inside: avoid; }
.q .head { font-weight: 700; }
.q .tag { font-weight: 400; color: #555; font-style: italic; }
.q ul { margin: 1.5mm 0 0 0; padding-left: 6mm; }
.work { height: var(--h, 22mm); border: 1px dashed #bbb; border-radius: 2mm; margin: 2mm 0 0; }
.note { background: #f3f3f3; border-left: 3px solid #888; padding: 2mm 3mm; margin: 3mm 0; }
.ans { margin: 2mm 0 0 0; }
hr { border: 0; border-top: 1px solid #ccc; margin: 5mm 0; }
`;

const katexCss = path.resolve(__dirname, 'node_modules/katex/dist/katex.min.css');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file://${katexCss}"><style>${css}</style></head><body>${body}</body></html>`;

const tmp = path.resolve(__dirname, '_tmp.html');
fs.writeFileSync(tmp, html);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
  '--allow-file-access-from-files',
  `--print-to-pdf=${path.resolve(out)}`, `file://${tmp}`,
], { stdio: 'ignore' });
fs.unlinkSync(tmp);
console.log('wrote', out);
