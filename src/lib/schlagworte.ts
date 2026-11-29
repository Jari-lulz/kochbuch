export const SCHLAGWORTE = [
  { slug: 'schnell', name: 'Schnell (unter 30 Min.)' },
  { slug: 'ofen', name: 'Aus dem Ofen' },
  { slug: 'grill', name: 'Vom Grill' },
  { slug: 'vorbereitbar', name: 'Gut vorzubereiten' },
  { slug: 'fuer-gaeste', name: 'Für Gäste' },
  { slug: 'kinderliebling', name: 'Kinderliebling' },
  { slug: 'vegetarisch', name: 'Vegetarisch' },
  { slug: 'vegan', name: 'Vegan' },
] as const;

export type SchlagwortSlug = (typeof SCHLAGWORTE)[number]['slug'];
export const SCHLAGWORT_SLUGS = SCHLAGWORTE.map((s) => s.slug) as [SchlagwortSlug, ...SchlagwortSlug[]];

export function schlagwortName(slug: string): string {
  return SCHLAGWORTE.find((s) => s.slug === slug)?.name ?? slug;
}
