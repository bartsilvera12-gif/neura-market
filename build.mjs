// Arma la carpeta dist/ que se publica en Vercel.
// Los archivos .dc.html son la fuente (los mismos que abre el canvas de diseño);
// acá se copian con nombres sin espacios para que las URLs queden limpias.
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';

const OUT = 'dist';
const PAGES = [
  ['Neura Market.dc.html', 'index.html'],
  ['Neura Market Admin.dc.html', 'admin.html'],
];
// Componentes: support.js los pide por nombre + ".dc.html", así que conservan el nombre.
const COPY = ['support.js', 'data.js', 'image-slot.js', 'ProductCard.dc.html', 'ProductReveal.dc.html', 'assets', 'fotos'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const name of COPY) await cp(name, `${OUT}/${name}`, { recursive: true });

for (const [src, dest] of PAGES) {
  let html = await readFile(src, 'utf8');
  for (const [from, to] of PAGES) html = html.split(from).join(to);
  await writeFile(`${OUT}/${dest}`, html);
}

console.log('dist/ listo:', PAGES.map(p => p[1]).join(', '));
