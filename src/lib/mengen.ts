import type { Basis, Zutat } from './schema';

/** Einheiten, die als ganze Stücke gezählt werden (Kleinschreibung). */
const STUECK = new Set([
  '', 'stück', 'stk', 'stk.', 'ei', 'eier', 'zehe', 'zehen', 'bund', 'dose', 'dosen', 'packung', 'packungen',
  'pck', 'pck.', 'scheibe', 'scheiben', 'zweig', 'zweige', 'blatt', 'blätter', 'kopf', 'knolle', 'knollen',
  'stange', 'stangen',
]);
const LOEFFEL = new Set(['tl', 'el', 'tasse', 'tassen', 'becher']);
const NICHT_SKALIEREN = new Set(['prise', 'prisen', 'msp', 'msp.', 'nach geschmack']);

const PLURAL: Record<string, string> = {
  Zehe: 'Zehen',
  Dose: 'Dosen',
  Scheibe: 'Scheiben',
  Stange: 'Stangen',
  Zweig: 'Zweige',
  Knolle: 'Knollen',
  Packung: 'Packungen',
  Tasse: 'Tassen',
};

const BRUCH: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

function rundeAuf(wert: number, schritt: number): number {
  return Math.max(schritt, Math.round(wert / schritt) * schritt);
}

function zahl(wert: number): string {
  // max. 2 Nachkommastellen, deutsches Komma, keine überflüssigen Nullen
  return String(Math.round(wert * 100) / 100).replace('.', ',');
}

function mitBruch(wert: number): string {
  const ganz = Math.floor(wert + 1e-9);
  const rest = Math.round((wert - ganz) * 100) / 100;
  const b = BRUCH[rest];
  if (!b) return zahl(wert);
  return ganz > 0 ? `${ganz} ${b}` : b;
}

function einheitFuer(einheit: string, menge: number): string {
  return menge > 1 && PLURAL[einheit] ? PLURAL[einheit] : einheit;
}

function verbinde(teil: string, einheit: string): string {
  return einheit ? `${teil} ${einheit}` : teil;
}

/** Formatiert eine bereits gerundete Menge mit Einheit (deutsches Komma, g→kg, ml→l). */
export function formatiereMenge(menge: number, einheit: string): string {
  const e = einheit.toLowerCase();
  if ((e === 'g' || e === 'ml') && menge >= 1000) {
    return verbinde(zahl(menge / 1000), e === 'g' ? 'kg' : 'l');
  }
  if (LOEFFEL.has(e) || STUECK.has(e)) {
    return verbinde(mitBruch(menge), einheitFuer(einheit, menge));
  }
  return verbinde(zahl(menge), einheit);
}

function gewichtSchritt(wert: number): number {
  if (wert < 10) return 1;
  if (wert < 50) return 5;
  if (wert < 500) return 10;
  if (wert < 1000) return 25;
  return 50;
}

function grammText(gramm: number): string {
  const g = gramm < 10 ? Math.round(gramm * 10) / 10 : Math.round(gramm);
  return `ca. ${zahl(Math.max(0.1, g))} g`;
}

export type SkalierteZutat = {
  menge: number | null;
  einheit: string;
  anzeige: string;
  /** z. B. "ca. 6 g" bei Löffel- und Prisenangaben, sonst null */
  zusatz: string | null;
};

export function skaliereZutat(z: Zutat, faktor: number): SkalierteZutat {
  const r = skaliereOhneZusatz(z, faktor);
  const zusatz = z.gramm && z.menge && r.menge !== null ? grammText(z.gramm * (r.menge / z.menge)) : null;
  return { ...r, zusatz };
}

function skaliereOhneZusatz(z: Zutat, faktor: number): Omit<SkalierteZutat, 'zusatz'> {
  const einheit = z.einheit ?? '';
  const e = einheit.toLowerCase();
  if (z.menge === null || NICHT_SKALIEREN.has(e)) {
    if (z.menge === null) return { menge: null, einheit, anzeige: z.hinweis ?? '' };
    return { menge: z.menge, einheit, anzeige: formatiereMenge(z.menge, einheit) };
  }
  let wert = z.menge * faktor;
  let neueEinheit = einheit;

  if (e === 'kg' || e === 'l') {
    wert *= 1000;
    neueEinheit = e === 'kg' ? 'g' : 'ml';
  }
  const ne = neueEinheit.toLowerCase();

  if (ne === 'g' || ne === 'ml') {
    wert = rundeAuf(wert, gewichtSchritt(wert));
  } else if (STUECK.has(ne)) {
    wert = rundeAuf(wert, z.teilbar ? 0.5 : 1);
  } else if (LOEFFEL.has(ne)) {
    wert = rundeAuf(wert, 0.25);
  } else {
    wert = rundeAuf(wert, 0.5);
  }
  return { menge: wert, einheit: neueEinheit, anzeige: formatiereMenge(wert, neueEinheit) };
}

export function faktorFuer(basis: Basis, gewaehlt: number): number {
  return gewaehlt / basis.menge;
}

const GRENZEN = {
  portionen: { min: 1, max: 50, schritt: 1 },
  gewicht: { min: 100, max: 10000, schritt: 50 },
} as const;

function alsZahl(roh: string | number): number {
  if (typeof roh === 'number') return roh;
  const s = roh.trim();
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

/** Begrenzt eine Nutzereingabe auf erlaubte Werte; Unlesbares ergibt die Originalmenge. */
export function begrenzeFaktorEingabe(basis: Basis, roh: string | number): number {
  const n = alsZahl(roh);
  if (!Number.isFinite(n) || n === basis.menge) return basis.menge;
  const g = GRENZEN[basis.art];
  const gerundet = Math.round(n / g.schritt) * g.schritt;
  return Math.min(g.max, Math.max(g.min, gerundet));
}

function paramName(basis: Basis): string {
  return basis.art === 'portionen' ? 'portionen' : 'gewicht';
}

/** Liest die gewählte Menge aus dem Query-String; ungültig oder fehlend → Originalmenge. */
export function leseBasisAusUrl(basis: Basis, search: string): number {
  const roh = new URLSearchParams(search).get(paramName(basis));
  if (roh === null) return basis.menge;
  const n = alsZahl(roh);
  if (!Number.isFinite(n) || n <= 0) return basis.menge;
  return begrenzeFaktorEingabe(basis, n);
}

export function schreibeBasisInUrl(basis: Basis, wert: number, url: URL): URL {
  const neu = new URL(url.toString());
  if (wert === basis.menge) neu.searchParams.delete(paramName(basis));
  else neu.searchParams.set(paramName(basis), String(wert));
  return neu;
}
