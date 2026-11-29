import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import Uebersicht from '../../src/components/Uebersicht.astro';
import { rezeptSchema } from '../../src/lib/schema';

const krustenbraten = rezeptSchema.parse(
  parse(readFileSync(join(process.cwd(), 'src/content/rezepte/krustenbraten.yaml'), 'utf8')),
);
const rezepte = [{ slug: 'krustenbraten', rezept: krustenbraten }];

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('Uebersicht', () => {
  test('Kachel nur für belegte Kategorien, mit Anzahl', async () => {
    const html = await container.renderToString(Uebersicht, { props: { rezepte } });
    expect(html).toMatch(/Fleischgerichte[\s\S]{0,80}<span class="anzahl">1 Rezept<\/span>/);
    expect(html).not.toContain('Frühstück</a>');
    expect(html).not.toMatch(/>Frühstück\s*<span/);
  });

  test('Suchindex enthält das Rezept', async () => {
    const html = await container.renderToString(Uebersicht, { props: { rezepte } });
    const json = html.match(/<script type="application\/json" id="suchindex">([\s\S]*?)<\/script>/)?.[1];
    expect(json).toBeTruthy();
    expect(JSON.parse(json!).map((e: { slug: string }) => e.slug)).toEqual(['krustenbraten']);
  });

  test('Karte zeigt Bewertung und verlinkt auf die Rezeptseite', async () => {
    const html = await container.renderToString(Uebersicht, { props: { rezepte } });
    // Vitest rendert ohne Basis-Pfad; /kochbuch/ prüft der E2E-Test
    expect(html).toMatch(/href="\/(kochbuch\/)?rezept\/krustenbraten\/"/);
    expect(html).toContain('Traumhaft');
    expect(html).toContain('Kein Rezept gefunden.');
  });
});
