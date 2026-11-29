import { describe, expect, test } from 'vitest';
import { bereitstellListe } from '../../src/lib/bereitstellen';
import { rezeptSchema } from '../../src/lib/schema';
import { rezeptMinimal } from '../fixtures/rezept-minimal';

describe('bereitstellListe', () => {
  test('trennt Gewürze von Zutaten, Geräte unverändert', () => {
    const r = rezeptSchema.parse(rezeptMinimal());
    const b = bereitstellListe(r);
    expect(b.geraete).toEqual(['großer Topf', 'Pürierstab']);
    expect(b.zutaten.map((z) => z.id)).toEqual(['kartoffeln']);
    expect(b.gewuerze.map((z) => z.id)).toEqual(['salz']);
  });

  test('gleicher Name in zwei Gruppen bekommt Gruppen-Zusatz', () => {
    const roh = rezeptMinimal();
    roh.zutaten.push({
      gruppe: 'Für die Soße',
      eintraege: [{ id: 'salz-sosse', menge: 1, einheit: 'Prise', gramm: 0.3, name: 'Salz', gewuerz: true }],
    });
    roh.schritte[0].zutaten.push('salz-sosse');
    const b = bereitstellListe(rezeptSchema.parse(roh));
    expect(b.gewuerze.map((z) => z.anzeigeName)).toEqual(['Salz (für die Suppe)', 'Salz (für die Soße)']);
    expect(b.zutaten[0].anzeigeName).toBe('mehligkochende Kartoffeln');
  });
});
