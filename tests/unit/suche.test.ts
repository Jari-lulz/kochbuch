import { describe, expect, test } from 'vitest';
import { baueSuchEintrag, filtere, type SuchEintrag } from '../../src/lib/suche';
import { rezeptSchema } from '../../src/lib/schema';
import { rezeptMinimal } from '../fixtures/rezept-minimal';

function eintrag(teil: Record<string, any>, slug: string): SuchEintrag {
  return baueSuchEintrag(slug, rezeptSchema.parse({ ...rezeptMinimal(), ...teil }));
}

const suppe = eintrag({}, 'kartoffelsuppe');
const auflauf = (() => {
  const r = rezeptMinimal();
  r.titel = 'Gemüseauflauf mit Käse';
  r.kategorien = ['vegetarisch', 'pasta-reis-auflauf'];
  r.bewertung = 4;
  r.aufwaermen = { ofen: 'Bei 160 °C abgedeckt 20 Min.' };
  r.zutaten[0].eintraege.push({ id: 'knoblauch', menge: 1, einheit: 'Zehe', name: 'Knoblauch' });
  r.schritte[0].zutaten.push('knoblauch');
  return baueSuchEintrag('auflauf', rezeptSchema.parse(r));
})();
const alle = [suppe, auflauf];

describe('filtere', () => {
  test('Teilwort in Zutat', () => {
    expect(filtere(alle, { q: 'knobl' }).map((e) => e.slug)).toEqual(['auflauf']);
  });
  test('Umlaute normalisiert in beide Richtungen', () => {
    expect(filtere(alle, { q: 'Kase' }).map((e) => e.slug)).toEqual(['auflauf']);
    expect(filtere(alle, { q: 'gemüse' }).map((e) => e.slug)).toEqual(['auflauf']);
  });
  test('mehrere Wörter UND-verknüpft', () => {
    expect(filtere(alle, { q: 'kartoffel käse' }).map((e) => e.slug)).toEqual(['auflauf']);
    expect(filtere(alle, { q: 'kartoffelsuppe käse' })).toEqual([]);
  });
  test('Kategorie greift bei mehreren Kategorien', () => {
    expect(filtere(alle, { kategorie: 'pasta-reis-auflauf' }).map((e) => e.slug)).toEqual(['auflauf']);
    expect(filtere(alle, { kategorie: 'vegetarisch' }).map((e) => e.slug)).toEqual(['auflauf']);
  });
  test('Mindestbewertung', () => {
    expect(filtere(alle, { minBewertung: 4 }).map((e) => e.slug)).toEqual(['auflauf']);
  });
  test('Schlagwort', () => {
    expect(filtere(alle, { schlagwort: 'vorbereitbar' })).toHaveLength(2);
    expect(filtere(alle, { schlagwort: 'grill' })).toHaveLength(0);
  });
  test('Sortierung: Bewertung absteigend, dann Titel', () => {
    expect(filtere(alle, {}).map((e) => e.slug)).toEqual(['auflauf', 'kartoffelsuppe']);
  });
});
