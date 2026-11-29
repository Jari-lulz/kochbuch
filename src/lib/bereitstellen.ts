import type { Rezept, Zutat } from './schema';

export type BereitstellZutat = Zutat & { anzeigeName: string; gruppe: string };

export type BereitstellListe = {
  geraete: string[];
  zutaten: BereitstellZutat[];
  gewuerze: BereitstellZutat[];
};

function kleinAnfang(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Leitet „Stell das bereit“ aus Geräten und Zutaten ab (Spec §7.3). */
export function bereitstellListe(r: Rezept): BereitstellListe {
  const alle = r.zutaten.flatMap((g) => g.eintraege.map((z) => ({ ...z, gruppe: g.gruppe })));
  const anzahl = new Map<string, number>();
  for (const z of alle) anzahl.set(z.name, (anzahl.get(z.name) ?? 0) + 1);

  const mitName = alle.map((z) => ({
    ...z,
    anzeigeName: (anzahl.get(z.name) ?? 0) > 1 ? `${z.name} (${kleinAnfang(z.gruppe)})` : z.name,
  }));
  return {
    geraete: [...r.geraete],
    zutaten: mitName.filter((z) => !z.gewuerz),
    gewuerze: mitName.filter((z) => z.gewuerz),
  };
}
