import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import RezeptAnsicht from '../../src/components/rezept/RezeptAnsicht.astro';
import { rezeptSchema, type Rezept } from '../../src/lib/schema';
import { rezeptMinimal } from '../fixtures/rezept-minimal';

const krustenbraten: Rezept = rezeptSchema.parse(
  parse(readFileSync(join(process.cwd(), 'src/content/rezepte/krustenbraten.yaml'), 'utf8')),
);

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (rezept: Rezept, slug: string) =>
  container.renderToString(RezeptAnsicht, { props: { rezept, slug } });

describe('RezeptAnsicht', () => {
  test('Abschnitte in fester Reihenfolge', async () => {
    const html = await render(krustenbraten, 'krustenbraten');
    const reihenfolge = [
      'Zutaten',
      'Stell das bereit',
      'Vorbereiten',
      'Schritt für Schritt',
      'Fertig, wenn …',
      'Tipps &amp; Varianten',
      'Aufwärmen &amp; Aufbewahren',
      'Koch-Check',
      'Quelle',
    ].map((t) => html.indexOf(`>${t}</h2>`));
    expect(reihenfolge.every((i) => i > 0)).toBe(true);
    expect([...reihenfolge].sort((a, b) => a - b)).toEqual(reihenfolge);
    expect(html.indexOf('<h1')).toBeLessThan(reihenfolge[0]);
  });

  test('Kopf zeigt Bewertungsnamen, Eckdaten und Bereitstellen-Abschluss', async () => {
    const html = await render(krustenbraten, 'krustenbraten');
    expect(html).toContain('Traumhaft');
    expect(html).toContain('Fleischgerichte');
    expect(html).toContain('Alles da? Dann legen wir los.');
    expect(html).toContain('3 Std. 30 Min.');
  });

  test('Ofen-Hinweis eigenes Element, Mengen am Schritt und Grammzusatz', async () => {
    const html = await render(krustenbraten, 'krustenbraten');
    expect(html).toMatch(/data-hinweis-typ="ofen"[^>]*>[\s\S]*?Jetzt Ofen anmachen/);
    expect(html).toContain('data-zutat="salz-schwarte"');
    expect(html).toContain('ca. 12 g');
    expect(html).toContain('1,5 kg');
    expect(html).toContain('1&nbsp;TL = 5&nbsp;ml');
  });

  test('Abhak-IDs eindeutig', async () => {
    const html = await render(krustenbraten, 'krustenbraten');
    const ids = [...html.matchAll(/data-abhaken-id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(20);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('leerer Koch-Check und fehlendes Aufwärmen', async () => {
    const html = await render(rezeptSchema.parse(rezeptMinimal()), 'kartoffelsuppe');
    expect(html).toContain('Keine Korrekturen nötig');
    expect(html).toContain('Hält sich im Kühlschrank ca. 3 Tage');
    expect(html).not.toContain('In der Mikrowelle');
    expect(html).toContain('Eigenes Rezept');
  });
});

describe('Druckfassung fürs Gesamtbuch', () => {
  test('ohne Bedienelemente, ohne Daten-Skript, ohne doppelte IDs', async () => {
    const html = await container.renderToString(RezeptAnsicht, { props: { rezept: krustenbraten, slug: 'krustenbraten', druck: true } });
    expect(html).not.toContain('data-rechner-wert');
    expect(html).not.toContain('id="rezept-daten"');
    expect(html).not.toContain('id="zutaten"');
    expect(html).not.toContain('Lösch-Auftrag');
    expect(html).toContain('Alles da? Dann legen wir los.');
  });
  test('Normalfassung hat PDF-Link und Lösch-Auftrag', async () => {
    const html = await container.renderToString(RezeptAnsicht, { props: { rezept: krustenbraten, slug: 'krustenbraten' } });
    expect(html).toMatch(/href="[^"]*pdf\/krustenbraten\.pdf"/);
    expect(html).toContain('rezept-loeschen');
  });
});
