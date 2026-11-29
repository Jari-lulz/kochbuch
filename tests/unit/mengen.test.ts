import { describe, expect, test } from 'vitest';
import {
  begrenzeFaktorEingabe,
  faktorFuer,
  formatiereMenge,
  leseBasisAusUrl,
  schreibeBasisInUrl,
  skaliereZutat,
} from '../../src/lib/mengen';
import type { Basis, Zutat } from '../../src/lib/schema';

const z = (teil: Partial<Zutat>): Zutat => ({ id: 'x', name: 'X', menge: 1, ...teil });
const anz = (teil: Partial<Zutat>, f: number) => skaliereZutat(z(teil), f).anzeige;

const portionen4: Basis = { art: 'portionen', menge: 4 };
const gewicht1500: Basis = { art: 'gewicht', menge: 1500, einheit: 'g', zutat: 'braten' };

describe('skaliereZutat: Stück', () => {
  test('Eier runden auf ganze Zahlen, nie 0', () => {
    expect(anz({ menge: 2, einheit: '', name: 'Eier' }, 0.85)).toBe('2');
    expect(anz({ menge: 2, einheit: '', name: 'Eier' }, 0.1)).toBe('1');
  });
  test('teilbare Zutat erlaubt halbe Stücke', () => {
    expect(anz({ menge: 1, einheit: 'Stück', teilbar: true }, 1.5)).toBe('1 ½ Stück');
    expect(anz({ menge: 1, einheit: 'Stück', teilbar: true }, 0.2)).toBe('½ Stück');
  });
  test('Knoblauchzehe nicht teilbar, mit Plural', () => {
    expect(anz({ menge: 1, einheit: 'Zehe' }, 1.5)).toBe('2 Zehen');
    expect(anz({ menge: 1, einheit: 'Zehe' }, 0.4)).toBe('1 Zehe');
  });
});

describe('skaliereZutat: Löffel', () => {
  test('Viertel als Bruch', () => {
    expect(anz({ menge: 1, einheit: 'TL' }, 0.833)).toBe('¾ TL');
    expect(anz({ menge: 1, einheit: 'TL' }, 1.25)).toBe('1 ¼ TL');
    expect(anz({ menge: 1, einheit: 'TL' }, 0.05)).toBe('¼ TL');
    expect(anz({ menge: 2, einheit: 'EL' }, 1)).toBe('2 EL');
  });
});

describe('skaliereZutat: Gewicht und Volumen', () => {
  test('ab 1000 g als kg', () => {
    expect(anz({ menge: 1500, einheit: 'g' }, 1)).toBe('1,5 kg');
    expect(anz({ menge: 1500, einheit: 'g' }, 4 / 3)).toBe('2 kg');
  });
  test('kleine Mengen nie 0', () => {
    expect(anz({ menge: 3, einheit: 'g' }, 0.5)).toBe('2 g');
    expect(anz({ menge: 3, einheit: 'g' }, 0.1)).toBe('1 g');
  });
  test('Rundungsschritte nach Größe', () => {
    expect(anz({ menge: 230, einheit: 'ml' }, 2)).toBe('460 ml');
    expect(anz({ menge: 40, einheit: 'g' }, 1.4)).toBe('60 g');
    expect(anz({ menge: 30, einheit: 'g' }, 1.2)).toBe('35 g');
  });
  test('Liter als Originaleinheit', () => {
    expect(anz({ menge: 1, einheit: 'l' }, 1.25)).toBe('1,25 l');
    expect(anz({ menge: 0.5, einheit: 'l' }, 1)).toBe('500 ml');
  });
});

describe('skaliereZutat: ohne Skalierung', () => {
  test('Menge null zeigt Hinweis', () => {
    expect(anz({ menge: null, hinweis: 'nach Geschmack' }, 3)).toBe('nach Geschmack');
    expect(skaliereZutat(z({ menge: null }), 3).menge).toBeNull();
  });
  test('Prise bleibt', () => {
    expect(anz({ menge: 1, einheit: 'Prise' }, 4)).toBe('1 Prise');
  });
});

describe('formatiereMenge', () => {
  test('deutsches Komma', () => {
    expect(formatiereMenge(2.5, 'cm')).toBe('2,5 cm');
  });
});

describe('Faktor und Eingabe', () => {
  test('faktorFuer', () => {
    expect(faktorFuer(portionen4, 6)).toBe(1.5);
    expect(faktorFuer(gewicht1500, 3000)).toBe(2);
  });
  test('begrenzeFaktorEingabe Portionen', () => {
    expect(begrenzeFaktorEingabe(portionen4, '')).toBe(4);
    expect(begrenzeFaktorEingabe(portionen4, '0')).toBe(1);
    expect(begrenzeFaktorEingabe(portionen4, '-3')).toBe(1);
    expect(begrenzeFaktorEingabe(portionen4, 'abc')).toBe(4);
    expect(begrenzeFaktorEingabe(portionen4, '999')).toBe(50);
    expect(begrenzeFaktorEingabe(portionen4, '2.7')).toBe(3);
    expect(begrenzeFaktorEingabe(portionen4, 6)).toBe(6);
  });
  test('begrenzeFaktorEingabe Gewicht', () => {
    expect(begrenzeFaktorEingabe(gewicht1500, '20')).toBe(100);
    expect(begrenzeFaktorEingabe(gewicht1500, '1730')).toBe(1750);
    expect(begrenzeFaktorEingabe(gewicht1500, '99999')).toBe(10000);
    expect(begrenzeFaktorEingabe(gewicht1500, '1,8')).toBe(1500);
  });
});

describe('URL', () => {
  test('leseBasisAusUrl', () => {
    expect(leseBasisAusUrl(portionen4, '?portionen=6')).toBe(6);
    expect(leseBasisAusUrl(portionen4, '?portionen=abc')).toBe(4);
    expect(leseBasisAusUrl(portionen4, '?portionen=-3')).toBe(4);
    expect(leseBasisAusUrl(portionen4, '')).toBe(4);
    expect(leseBasisAusUrl(gewicht1500, '?gewicht=2000')).toBe(2000);
  });
  test('schreibeBasisInUrl', () => {
    const u = schreibeBasisInUrl(portionen4, 6, new URL('https://x.de/r/?a=1'));
    expect(u.searchParams.get('portionen')).toBe('6');
    const zurueck = schreibeBasisInUrl(portionen4, 4, u);
    expect(zurueck.searchParams.has('portionen')).toBe(false);
    expect(zurueck.searchParams.get('a')).toBe('1');
    expect(schreibeBasisInUrl(gewicht1500, 2000, new URL('https://x.de/')).searchParams.get('gewicht')).toBe('2000');
  });
});

describe('Grammangabe bei Löffel und Prise', () => {
  test('TL mit gramm zeigt Zusatz, skaliert mit gerundeter Löffelmenge', () => {
    const r = skaliereZutat(z({ menge: 1, einheit: 'TL', name: 'Salz', gramm: 6 }), 2);
    expect(r.anzeige).toBe('2 TL');
    expect(r.zusatz).toBe('ca. 12 g');
    expect(skaliereZutat(z({ menge: 1, einheit: 'TL', gramm: 6 }), 0.833).zusatz).toBe('ca. 4,5 g');
  });
  test('Prise bleibt unskaliert, Zusatz mit Dezimalstelle', () => {
    const r = skaliereZutat(z({ menge: 1, einheit: 'Prise', gramm: 0.3 }), 4);
    expect(r.anzeige).toBe('1 Prise');
    expect(r.zusatz).toBe('ca. 0,3 g');
  });
  test('ohne gramm kein Zusatz', () => {
    expect(skaliereZutat(z({ menge: 200, einheit: 'g' }), 1).zusatz).toBeNull();
  });
});

describe('Originalmenge außerhalb des Rasters', () => {
  const krumm: Basis = { art: 'gewicht', menge: 680, einheit: 'g', zutat: 'x' };
  const viele: Basis = { art: 'portionen', menge: 60 };
  test('Originalwert bleibt erhalten', () => {
    expect(begrenzeFaktorEingabe(krumm, 680)).toBe(680);
    expect(begrenzeFaktorEingabe(krumm, '680')).toBe(680);
    expect(begrenzeFaktorEingabe(viele, 60)).toBe(60);
    expect(leseBasisAusUrl(krumm, '?gewicht=680')).toBe(680);
  });
});
