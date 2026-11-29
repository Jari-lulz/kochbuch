/** Gültiges, minimales Rezept (Suppe, daher ohne Pflicht-Aufwärmen). */
export function rezeptMinimal(): Record<string, any> {
  return {
    titel: 'Kartoffelsuppe',
    beschreibung: 'Cremige Kartoffelsuppe mit Würstchen.',
    kategorien: ['suppen-eintoepfe'],
    schlagworte: ['vorbereitbar'],
    bewertung: 2,
    basis: { art: 'portionen', menge: 4 },
    arbeitszeit: 20,
    gesamtzeit: 45,
    schwierigkeit: 'leicht',
    geraete: ['großer Topf', 'Pürierstab'],
    zutaten: [
      {
        gruppe: 'Für die Suppe',
        eintraege: [
          { id: 'kartoffeln', menge: 800, einheit: 'g', name: 'mehligkochende Kartoffeln' },
          { id: 'salz', menge: 1, einheit: 'TL', name: 'Salz', gramm: 6, gewuerz: true },
        ],
      },
    ],
    vorbereiten: [{ text: 'Schäle die Kartoffeln und schneide sie grob (ca. 2 cm).', zutaten: ['kartoffeln'] }],
    schritte: [
      { text: 'Koche die Kartoffeln in Salzwasser weich, ca. 20 Min.', zutaten: ['salz'] },
      { hinweis: { typ: 'achtung', text: 'Vorsicht, die Suppe spritzt beim Pürieren.' } },
    ],
    fertig_wenn: 'Die Suppe ist glatt und cremig.',
    tipps: [],
    aufbewahren: { kuehlschrank_tage: 3, einfrierbar: true },
    koch_check: [],
    quelle: { typ: 'eigenes' },
    aufgenommen: '2026-11-29',
  };
}
