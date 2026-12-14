// Prepara www/: copia la pagina di Digi Comp e mette i caratteri dentro (funziona anche senza internet).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), repo = path.join(root, '..'), www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });
let css = '';
for (const [src, dst, fam] of [['@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2', 'silkscreen.woff2', 'Silkscreen'], ['@fontsource/vt323/files/vt323-latin-400-normal.woff2', 'vt323.woff2', 'VT323']]) {
  fs.copyFileSync(require.resolve(src, { paths: [root] }), path.join(www, 'fonts', dst));
  css += `@font-face{font-family:'${fam}';font-style:normal;font-weight:400;font-display:block;src:url(fonts/${dst}) format('woff2')}\n`;
}
let h = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
const before = h;
h = h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, `<style>\n${css}</style>`);
if (h === before) throw new Error('index.html: link dei caratteri non trovato, controllare prepare.js');
h = h.replace(/<link rel="manifest"[^>]*>\s*/, '');
fs.writeFileSync(path.join(www, 'index.html'), h);
for (const f of ['digicomp-192.png', 'digicomp-512.png']) if (fs.existsSync(path.join(repo, f))) fs.copyFileSync(path.join(repo, f), path.join(www, f));
console.log('www pronta:', fs.readdirSync(www).join(', '));
