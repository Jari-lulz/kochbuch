// Erzeugt die Vorschaubilder (1200×630) je Kategorie und die App-Icons.
// Aufruf: node scripts/og-bilder.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const quelle = await readFile(new URL('../src/lib/kategorien.ts', import.meta.url), 'utf8');
const kategorien = [...quelle.matchAll(/\{ slug: '([^']+)', name: '([^']+)' \}/g)].map((m) => ({ slug: m[1], name: m[2] }));

const PAPIER = '#04332D', TINTE = '#F4EFE8', GRUEN = '#D77428', GRAU = '#D9CFC2';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function og(titel, unterzeile) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${PAPIER}"/>
  <rect x="80" y="80" width="1040" height="10" fill="${TINTE}"/>
  <text x="80" y="170" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="44" fill="${GRAU}">Kochbuch</text>
  <text x="80" y="380" font-family="Arial Narrow, Arial, sans-serif" font-weight="800" font-size="${titel.length > 18 ? 76 : 104}" fill="${TINTE}">${esc(titel)}</text>
  <text x="80" y="460" font-family="Georgia, serif" font-size="40" fill="${TINTE}">${esc(unterzeile)}</text>
  <rect x="80" y="520" width="160" height="14" fill="${GRUEN}"/>
</svg>`;
}

const ziel = new URL('../public/', import.meta.url);
for (const k of kategorien) {
  await sharp(Buffer.from(og(k.name, 'Erprobt, Schritt für Schritt erklärt'))).png().toFile(fileURLToPath(new URL(`og/${k.slug}.png`, ziel)));
}
await sharp(Buffer.from(og('Unsere Lieblingsrezepte', 'Erprobt, Schritt für Schritt erklärt'))).png().toFile(fileURLToPath(new URL('og/kochbuch.png', ziel)));

const icon = await readFile(new URL('icons/icon.svg', ziel));
for (const [name, groesse] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(icon, { density: 600 }).resize(groesse, groesse).png().toFile(fileURLToPath(new URL(`icons/${name}`, ziel)));
}
console.log(`${kategorien.length} Kategorie-Bilder und Icons erzeugt.`);
