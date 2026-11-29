import { z } from 'astro/zod';
import { AUFWAERMEN_PFLICHT, KATEGORIE_SLUGS, kategorieName } from './kategorien';
import { SCHLAGWORT_SLUGS } from './schlagworte';

const text = z.string().trim().min(1);

export const zutatSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'Zutaten-ID nur aus a-z, 0-9 und Bindestrich'),
  menge: z.number().positive().nullable(),
  einheit: z.string().optional(),
  name: text,
  hinweis: z.string().optional(),
  /** Gewicht der Originalmenge in Gramm; Pflicht bei TL, EL, Prise, Msp. */
  gramm: z.number().positive().optional(),
  gewuerz: z.boolean().optional(),
  teilbar: z.boolean().optional(),
});

export const GRAMM_PFLICHT_EINHEITEN = ['tl', 'el', 'prise', 'prisen', 'msp', 'msp.'];

export const schrittSchema = z
  .object({
    text: text.optional(),
    zutaten: z.array(z.string()).optional(),
    hinweis: z.object({ typ: z.enum(['ofen', 'zeit', 'achtung', 'info']), text }).optional(),
  })
  .refine((s) => s.text || s.hinweis, 'Ein Schritt braucht einen Text oder einen Hinweis');

const basisSchema = z.discriminatedUnion('art', [
  z.object({ art: z.literal('portionen'), menge: z.number().int().positive() }),
  z.object({ art: z.literal('gewicht'), menge: z.number().positive(), einheit: z.literal('g'), zutat: z.string() }),
]);

const aufwaermenSchema = z
  .object({
    ofen: text.optional(),
    mikrowelle: text.optional(),
    herd: text.optional(),
    hinweis: z.string().optional(),
  })
  .refine((a) => a.ofen || a.mikrowelle || a.herd, 'Aufwärmen braucht mindestens eine Methode');

export const rezeptSchema = z
  .object({
    titel: text,
    beschreibung: text,
    kategorien: z.array(z.enum(KATEGORIE_SLUGS)).min(1, 'Mindestens eine Kategorie angeben'),
    schlagworte: z.array(z.enum(SCHLAGWORT_SLUGS)).default([]),
    bewertung: z.number().int().min(1).max(4),
    foto: z.string().nullable().optional(),
    basis: basisSchema,
    skalier_hinweis: z.string().optional(),
    arbeitszeit: z.number().int().positive(),
    gesamtzeit: z.number().int().positive(),
    schwierigkeit: z.enum(['leicht', 'mittel', 'anspruchsvoll']),
    geraete: z.array(text).min(1),
    zutaten: z.array(z.object({ gruppe: text, eintraege: z.array(zutatSchema).min(1) })).min(1),
    vorbereiten: z.array(schrittSchema).min(1),
    schritte: z.array(schrittSchema).min(1),
    fertig_wenn: text,
    tipps: z.array(text).default([]),
    aufbewahren: z.object({
      kuehlschrank_tage: z.number().int().min(0),
      einfrierbar: z.boolean(),
      hinweis: z.string().optional(),
    }),
    aufwaermen: aufwaermenSchema.optional(),
    koch_check: z.array(z.object({ original: text, korrektur: text, grund: text })).default([]),
    quelle: z.object({
      typ: z.enum(['youtube', 'web', 'eigenes']),
      url: z.string().url().regex(/^https?:\/\//, 'Nur http- oder https-Links').optional(),
      titel: z.string().optional(),
    }),
    aufgenommen: z.coerce.date(),
  })
  .superRefine((r, ctx) => {
    const alle = r.zutaten.flatMap((g) => g.eintraege);
    const ids = new Set<string>();
    for (const zt of alle) {
      if (ids.has(zt.id)) {
        ctx.addIssue({ code: 'custom', path: ['zutaten'], message: `Zutaten-ID "${zt.id}" ist doppelt vergeben` });
      }
      ids.add(zt.id);
      if (zt.menge !== null && GRAMM_PFLICHT_EINHEITEN.includes((zt.einheit ?? '').toLowerCase()) && !zt.gramm) {
        ctx.addIssue({ code: 'custom', path: ['zutaten'], message: `Zutat "${zt.id}" braucht eine Grammangabe (gramm)` });
      }
    }
    const benutzt = new Set<string>();
    const pruefe = (liste: { zutaten?: string[] }[], feld: 'vorbereiten' | 'schritte') =>
      liste.forEach((s, i) =>
        s.zutaten?.forEach((id) => {
          benutzt.add(id);
          if (!ids.has(id)) {
            ctx.addIssue({ code: 'custom', path: [feld, i, 'zutaten'], message: `Unbekannte Zutat "${id}"` });
          }
        }),
      );
    pruefe(r.vorbereiten, 'vorbereiten');
    pruefe(r.schritte, 'schritte');
    for (const id of ids) {
      if (!benutzt.has(id)) {
        ctx.addIssue({ code: 'custom', path: ['zutaten'], message: `Zutat "${id}" wird in keinem Schritt verwendet` });
      }
    }
    if (r.basis.art === 'gewicht' && !ids.has(r.basis.zutat)) {
      ctx.addIssue({ code: 'custom', path: ['basis', 'zutat'], message: `Hauptzutat "${r.basis.zutat}" gibt es nicht` });
    }
    const pflicht = r.kategorien.find((k) => AUFWAERMEN_PFLICHT.includes(k));
    if (pflicht && !r.aufwaermen) {
      ctx.addIssue({ code: 'custom', path: ['aufwaermen'], message: `Aufwärmen ist Pflicht bei "${kategorieName(pflicht)}"` });
    }
  });

export type Rezept = z.infer<typeof rezeptSchema>;
export type Zutat = z.infer<typeof zutatSchema>;
export type Schritt = z.infer<typeof schrittSchema>;
export type Basis = Rezept['basis'];
