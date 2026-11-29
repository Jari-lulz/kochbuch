export const KATEGORIEN = [
  { slug: 'fleischgerichte', name: 'Fleischgerichte', symbol: '🥩' },
  { slug: 'gefluegel', name: 'Geflügel', symbol: '🍗' },
  { slug: 'fisch', name: 'Fisch & Meeresfrüchte', symbol: '🐟' },
  { slug: 'vegetarisch', name: 'Vegetarische Hauptgerichte', symbol: '🥦' },
  { slug: 'pasta-reis-auflauf', name: 'Pasta, Reis & Aufläufe', symbol: '🍝' },
  { slug: 'suppen-eintoepfe', name: 'Suppen & Eintöpfe', symbol: '🍲' },
  { slug: 'beilagen', name: 'Beilagen', symbol: '🥔' },
  { slug: 'salate', name: 'Salate', symbol: '🥗' },
  { slug: 'sossen-dips', name: 'Soßen, Dips & Dressings', symbol: '🫙' },
  { slug: 'snacks', name: 'Herzhafte Snacks & Fingerfood', symbol: '🥨' },
  { slug: 'brot-gebaeck', name: 'Brot & Gebäck (herzhaft)', symbol: '🍞' },
  { slug: 'suesses', name: 'Kuchen, Süßes & Desserts', symbol: '🍰' },
  { slug: 'fruehstueck', name: 'Frühstück', symbol: '🍳' },
  { slug: 'grillen', name: 'Grillen', symbol: '🔥' },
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
