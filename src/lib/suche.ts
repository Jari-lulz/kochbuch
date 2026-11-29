import type { Rezept } from './schema';
import { schlagwortName } from './schlagworte';

export type SuchEintrag = {
  slug: string;
  titel: string;
  kategorien: string[];
  schlagworte: string[];
  bewertung: number;
  text: string;
};

export type SuchFilter = { q?: string; kategorie?: string; minBewertung?: number; schlagwort?: string };

/** Kleinschreibung, Umlaute → Grundvokal (ä→a), ß → ss, damit „Kase“ auch „Käse“ findet. */
export function normalisiere(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function baueSuchEintrag(slug: string, r: Rezept): SuchEintrag {
  const teile = [
    r.titel,
    ...r.zutaten.flatMap((g) => g.eintraege.map((z) => z.name)),
    ...r.schlagworte.map(schlagwortName),
  ];
  return {
    slug,
    titel: r.titel,
    kategorien: [...r.kategorien],
    schlagworte: [...r.schlagworte],
    bewertung: r.bewertung,
    text: normalisiere(teile.join(' ')),
  };
}

export function filtere(eintraege: SuchEintrag[], f: SuchFilter): SuchEintrag[] {
  const woerter = normalisiere(f.q ?? '').split(/\s+/).filter(Boolean);
  return eintraege
    .filter((e) => woerter.every((w) => e.text.includes(w)))
    .filter((e) => !f.kategorie || e.kategorien.includes(f.kategorie))
    .filter((e) => !f.minBewertung || e.bewertung >= f.minBewertung)
    .filter((e) => !f.schlagwort || e.schlagworte.includes(f.schlagwort))
    .sort((a, b) => b.bewertung - a.bewertung || a.titel.localeCompare(b.titel, 'de'));
}
