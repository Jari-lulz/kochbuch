// Erzeugt nach dem Bau die PDFs: dist/pdf/kochbuch.pdf (alles) und dist/pdf/<slug>.pdf (je Rezept).
// Aufruf: npm run build && node scripts/pdfs.mjs
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const wurzel = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4330;
const BASIS = `http://localhost:${PORT}/kochbuch/`;
const ziel = fileURLToPath(new URL('../dist/pdf/', import.meta.url));

const slugs = (await readdir(new URL('../src/content/rezepte/', import.meta.url)))
  .filter((d) => d.endsWith('.yaml'))
  .map((d) => d.replace(/\.yaml$/, ''));

// Ein noch laufender lokaler Vorschau-Server würde den Start blockieren
spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', 'stop'], { cwd: wurzel, stdio: 'ignore' });

const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--port', String(PORT), '--force'], {
  cwd: wurzel,
  stdio: 'ignore',
});

async function warteAufServer() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(BASIS)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Vorschau-Server startet nicht');
}

const optionen = {
  format: 'A4',
  printBackground: true,
  margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate:
    '<div style="width:100%;font:9px sans-serif;color:#555;text-align:center">Kochbuch · Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>',
};

try {
  await warteAufServer();
  await mkdir(ziel, { recursive: true });
  const browser = await chromium.launch();
  const seite = await browser.newPage();
  await seite.emulateMedia({ media: 'print' });
  const auftraege = [['gesamt/', 'kochbuch.pdf'], ...slugs.map((s) => [`rezept/${s}/`, `${s}.pdf`])];
  for (const [pfad, datei] of auftraege) {
    await seite.goto(BASIS + pfad, { waitUntil: 'networkidle' });
    await seite.evaluate(() => document.fonts.ready);
    await seite.pdf({ ...optionen, path: ziel + datei });
    console.log(`PDF: ${datei}`);
  }
  await browser.close();
} finally {
  server.kill();
}
