// Arma la carpeta dist/ que se publica.
// Los archivos .dc.html son la fuente (los mismos que abre el canvas de diseño);
// acá se copian con nombres sin espacios y se les inyectan en el <head> real las
// etiquetas que leen WhatsApp, Facebook y los buscadores. El canvas monta su <helmet>
// con JavaScript, y los robots de previsualización no ejecutan JavaScript: por eso
// estas etiquetas tienen que estar en el HTML tal como sale del servidor.
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';

const OUT = 'dist';
const SITE = 'https://market.neura.com.py';
const PAGES = [
  ['Neura Market.dc.html', 'index.html'],
  ['Neura Market Admin.dc.html', 'admin.html'],
];
// Componentes: support.js los pide por nombre + ".dc.html", así que conservan el nombre.
const COPY = ['support.js', 'data.js', 'image-slot.js', 'sin-foto.js', 'cuenta.js', 'ProductCard.dc.html', 'ProductReveal.dc.html', 'assets', 'fotos'];

const VERSION = Date.now().toString(36);   // sello de esta compilación
const TITLE = 'Neura Market — Tu casa, mejor equipada.';
const DESC = 'Notebooks, monitores, impresoras, electrodomésticos y más. Catálogo mayorista con entrega en todo el país.';

const META = {
  'index.html': `
<meta name="description" content="${DESC}">
<meta name="theme-color" content="#00244A">
<link rel="icon" type="image/png" href="/assets/isotipo-azul.png">
<link rel="apple-touch-icon" href="/assets/isotipo-azul.png">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Neura Market">
<meta property="og:locale" content="es_PY">
<meta property="og:url" content="${SITE}/">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESC}">
<meta property="og:image" content="${SITE}/assets/og-market.jpg">
<meta property="og:image:secure_url" content="${SITE}/assets/og-market.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Neura Market — Tu casa, mejor equipada.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${TITLE}">
<meta name="twitter:description" content="${DESC}">
<meta name="twitter:image" content="${SITE}/assets/og-market.jpg">`,
  'admin.html': `
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#00244A">
<link rel="icon" type="image/png" href="/assets/isotipo-azul.png">`,
};

// El <title> del documento: el canvas lo pone por JS, los robots necesitan verlo en el HTML.
const DOC_TITLE = { 'index.html': TITLE, 'admin.html': 'Neura Market — Panel administrativo' };

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const name of COPY) await cp(name, `${OUT}/${name}`, { recursive: true });

for (const [src, dest] of PAGES) {
  let html = await readFile(src, 'utf8');
  for (const [from, to] of PAGES) html = html.split(from).join(to);

  // Cloudflare cachea los .js por su cuenta: les ponemos versión para que un deploy se vea enseguida.
  for (const js of ['support.js', 'data.js', 'image-slot.js', 'sin-foto.js', 'cuenta.js']) {
    html = html.split('"./' + js + '"').join('"./' + js + '?v=' + VERSION + '"');
  }

  const head = `<title>${DOC_TITLE[dest]}</title>${META[dest]}\n</head>`;
  if (!html.includes('</head>')) throw new Error(`${src}: no encontré </head>`);
  html = html.replace('</head>', head);

  await writeFile(`${OUT}/${dest}`, html);
}

console.log('dist/ listo:', PAGES.map(p => p[1]).join(', '));
