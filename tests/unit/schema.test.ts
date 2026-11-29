import { describe, expect, test } from 'vitest';
import { rezeptSchema } from '../../src/lib/schema';
import { AUFWAERMEN_PFLICHT, KATEGORIEN, kategorieName } from '../../src/lib/kategorien';
import { rezeptMinimal } from '../fixtures/rezept-minimal';

function fehlerText(r: unknown): string {
  const res = rezeptSchema.safeParse(r);
  expect(res.success).toBe(false);
  return JSON.stringify(res.error?.issues);
}

describe('rezeptSchema', () => {
  test('akzeptiert minimales gültiges Rezept', () => {
    const res = rezeptSchema.safeParse(rezeptMinimal());
    expect(res.error?.issues).toBeUndefined();
    expect(res.success).toBe(true);
  });

  test('lehnt Rezept ohne aufbewahren ab', () => {
    const r = rezeptMinimal();
    delete r.aufbewahren;
    expect(fehlerText(r)).toContain('aufbewahren');
  });

  test('lehnt bewertung 0 und 5 ab', () => {
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), bewertung: 0 }).success).toBe(false);
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), bewertung: 5 }).success).toBe(false);
  });

  test('lehnt leere kategorien-Liste und unbekannte Kategorie ab', () => {
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), kategorien: [] }).success).toBe(false);
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), kategorien: ['quatsch'] }).success).toBe(false);
  });

  test('verlangt aufwaermen, sobald eine Kategorie in AUFWAERMEN_PFLICHT ist', () => {
    const r = { ...rezeptMinimal(), kategorien: ['suppen-eintoepfe', 'grillen'] };
    const res = rezeptSchema.safeParse(r);
    expect(res.success).toBe(false);
    expect(res.error!.issues.some((i) => i.path.join('.') === 'aufwaermen')).toBe(true);
  });

  test('akzeptiert aufwaermen mit ofen und mikrowelle bei Pflicht-Kategorie', () => {
    const r = {
      ...rezeptMinimal(),
      kategorien: ['grillen'],
      aufwaermen: { ofen: 'Bei 130 °C …', mikrowelle: 'In Scheiben …' },
    };
    expect(rezeptSchema.safeParse(r).success).toBe(true);
  });

  test('erlaubt fehlendes aufwaermen bei suppen-eintoepfe', () => {
    expect(rezeptSchema.safeParse(rezeptMinimal()).success).toBe(true);
  });

  test('lehnt Schritt mit unbekannter Zutaten-ID ab', () => {
    const r = rezeptMinimal();
    r.schritte[0].zutaten = ['salz', 'pfeffer'];
    expect(fehlerText(r)).toContain('pfeffer');
  });

  test('lehnt Zutat ab, die nirgends verwendet wird', () => {
    const r = rezeptMinimal();
    r.zutaten[0].eintraege.push({ id: 'paprika', menge: 1, einheit: 'EL', name: 'Paprika' });
    expect(fehlerText(r)).toContain('paprika');
  });

  test('lehnt doppelte Zutaten-IDs ab', () => {
    const r = rezeptMinimal();
    r.zutaten.push({ gruppe: 'Extra', eintraege: [{ id: 'salz', menge: 1, einheit: 'Prise', name: 'Salz' }] });
    expect(fehlerText(r)).toContain('salz');
  });

  test('lehnt gewicht-basis ab, deren zutat nicht existiert', () => {
    const r = { ...rezeptMinimal(), basis: { art: 'gewicht', menge: 1500, einheit: 'g', zutat: 'braten' } };
    expect(fehlerText(r)).toContain('braten');
  });

  test('lehnt unbekanntes Schlagwort ab', () => {
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), schlagworte: ['lecker'] }).success).toBe(false);
  });

  test('akzeptiert leeren koch_check', () => {
    expect(rezeptSchema.safeParse({ ...rezeptMinimal(), koch_check: [] }).success).toBe(true);
  });

  test('lehnt Schritt ohne text und ohne hinweis ab', () => {
    const r = rezeptMinimal();
    r.schritte.push({});
    expect(rezeptSchema.safeParse(r).success).toBe(false);
  });
});

describe('kategorien', () => {
  test('14 Kategorien, Pflicht-Aufwärmen-Liste laut Spec', () => {
    expect(KATEGORIEN).toHaveLength(14);
    expect(AUFWAERMEN_PFLICHT).toEqual(['fleischgerichte', 'gefluegel', 'fisch', 'pasta-reis-auflauf', 'grillen']);
    expect(kategorieName('sossen-dips')).toBe('Soßen, Dips & Dressings');
  });
});

describe('gramm-Pflicht', () => {
  test('TL, EL, Prise und Msp. brauchen eine Grammangabe', () => {
    const r = rezeptMinimal();
    delete r.zutaten[0].eintraege[1].gramm;
    expect(fehlerText(r)).toContain('salz');
  });
});

describe('Quellen-URL', () => {
  test('nur http und https erlaubt', () => {
    const r = { ...rezeptMinimal(), quelle: { typ: 'web', url: 'javascript:alert(1)' } };
    expect(rezeptSchema.safeParse(r).success).toBe(false);
    const ok = { ...rezeptMinimal(), quelle: { typ: 'web', url: 'https://example.org/rezept' } };
    expect(rezeptSchema.safeParse(ok).success).toBe(true);
  });
});
