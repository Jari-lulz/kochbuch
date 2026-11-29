import { describe, expect, test } from 'vitest';
import { eingangsLink, pruefeRezeptLink } from '../../src/lib/eingang';

describe('pruefeRezeptLink', () => {
  test('akzeptiert http(s)-Links und erkennt YouTube', () => {
    expect(pruefeRezeptLink('https://www.youtube.com/watch?v=abc')).toEqual({ ok: true, url: 'https://www.youtube.com/watch?v=abc', art: 'YouTube' });
    expect(pruefeRezeptLink('  https://youtu.be/abc  ')).toMatchObject({ ok: true, art: 'YouTube' });
    expect(pruefeRezeptLink('https://www.chefkoch.de/rezepte/1')).toMatchObject({ ok: true, art: 'Webseite' });
  });
  test('ergänzt fehlendes https', () => {
    expect(pruefeRezeptLink('www.chefkoch.de/rezepte/1')).toMatchObject({ ok: true, url: 'https://www.chefkoch.de/rezepte/1' });
  });
  test('lehnt Leeres, Unsinn und fremde Protokolle ab', () => {
    expect(pruefeRezeptLink('').ok).toBe(false);
    expect(pruefeRezeptLink('Krustenbraten').ok).toBe(false);
    expect(pruefeRezeptLink('javascript:alert(1)').ok).toBe(false);
    expect(pruefeRezeptLink('ftp://x.de/a').ok).toBe(false);
  });
});

describe('eingangsLink', () => {
  test('baut einen vorausgefüllten GitHub-Eintrag mit Label', () => {
    const u = new URL(eingangsLink('https://youtu.be/abc', 'YouTube', 'Traumhaft, Fleischgerichte'));
    expect(u.origin + u.pathname).toBe('https://github.com/Jari-lulz/kochbuch/issues/new');
    expect(u.searchParams.get('labels')).toBe('rezept-eingang');
    expect(u.searchParams.get('title')).toBe('Rezept: YouTube youtu.be');
    expect(u.searchParams.get('body')).toContain('https://youtu.be/abc');
    expect(u.searchParams.get('body')).toContain('Traumhaft, Fleischgerichte');
  });
  test('ohne Notiz kein leerer Notizblock', () => {
    const u = new URL(eingangsLink('https://x.de/r', 'Webseite', ''));
    expect(u.searchParams.get('body')).not.toContain('Notiz');
  });
});

import { loeschLink } from '../../src/lib/eingang';
describe('loeschLink', () => {
  test('baut einen Lösch-Auftrag mit eigenem Label und dem Rezept-Kürzel', () => {
    const u = new URL(loeschLink('krustenbraten', 'Krustenbraten'));
    expect(u.origin + u.pathname).toBe('https://github.com/Jari-lulz/kochbuch/issues/new');
    expect(u.searchParams.get('labels')).toBe('rezept-loeschen');
    expect(u.searchParams.get('title')).toBe('Löschen: Krustenbraten');
    expect(u.searchParams.get('body')).toContain('rezept: krustenbraten');
  });
});
