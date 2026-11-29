export const KATEGORIEN = [
  { slug: 'fleischgerichte', name: 'Fleischgerichte' },
  { slug: 'gefluegel', name: 'Geflügel' },
  { slug: 'fisch', name: 'Fisch & Meeresfrüchte' },
  { slug: 'vegetarisch', name: 'Vegetarische Hauptgerichte' },
  { slug: 'pasta-reis-auflauf', name: 'Pasta, Reis & Aufläufe' },
  { slug: 'suppen-eintoepfe', name: 'Suppen & Eintöpfe' },
  { slug: 'beilagen', name: 'Beilagen' },
  { slug: 'salate', name: 'Salate' },
  { slug: 'sossen-dips', name: 'Soßen, Dips & Dressings' },
  { slug: 'snacks', name: 'Herzhafte Snacks & Fingerfood' },
  { slug: 'brot-gebaeck', name: 'Brot & Gebäck (herzhaft)' },
  { slug: 'suesses', name: 'Kuchen, Süßes & Desserts' },
  { slug: 'fruehstueck', name: 'Frühstück' },
  { slug: 'grillen', name: 'Grillen' },
] as const;

export type KategorieSlug = (typeof KATEGORIEN)[number]['slug'];

export const KATEGORIE_SLUGS = KATEGORIEN.map((k) => k.slug) as [KategorieSlug, ...KategorieSlug[]];

/** Kategorien, bei denen ein Aufwärm-Abschnitt Pflicht ist (Spec §7.2). */
export const AUFWAERMEN_PFLICHT: KategorieSlug[] = ['fleischgerichte', 'gefluegel', 'fisch', 'pasta-reis-auflauf', 'grillen'];

export function kategorie(slug: string) {
  return KATEGORIEN.find((k) => k.slug === slug);
}

export function kategorieName(slug: string): string {
  return kategorie(slug)?.name ?? slug;
}

export const BEWERTUNG_NAMEN: Record<1 | 2 | 3 | 4, string> = {
  1: 'Gut',
  2: 'Sehr gut',
  3: 'Überragend',
  4: 'Traumhaft',
};
