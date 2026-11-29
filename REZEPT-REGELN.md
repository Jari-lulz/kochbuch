# Rezept-Regeln

So wird jedes Rezept im Kochbuch erfasst. Ziel: Roberts Tochter kann es allein vom Handy nachkochen, ohne zu fragen und ohne dass etwas schiefgeht.

Die Datei-Struktur prüft `src/lib/schema.ts` beim Bau. Diese Regeln betreffen den **Inhalt**.

## 1. Aufbau (fest)

Kopf · Eckdaten · Zutaten · Stell das bereit (wird automatisch erzeugt) · Vorbereiten · Schritt für Schritt · Fertig, wenn … · Tipps & Varianten · Aufwärmen & Aufbewahren · Koch-Check · Quelle.

Vorlage: `src/content/rezepte/krustenbraten.yaml`.

## 2. Koch-Check: Prüfliste

Vor dem Schreiben das Original auf diese Punkte prüfen:

- **Hitze gegen empfindliche Zutaten.** Paprikapulver, Pfeffer, Knoblauch und frische Kräuter verbrennen beim scharfen Anbraten und werden bitter. Vorher nur salzen, nach dem Anbraten würzen. Kräuter erst am Ende dazugeben.
- **Salz und Säure im richtigen Moment.** Hülsenfrüchte erst nach dem Weichkochen salzen, Säure (Zitrone, Essig) bei Bedarf am Ende dazugeben.
- **Zutatenliste und Anleitung abgleichen.** Alles, was benutzt wird, steht in der Liste, und alles aus der Liste wird benutzt.
- **Lange Vorlaufzeiten nach vorn holen.** Marinieren, Einweichen, Teig gehen lassen und Fleisch temperieren gehören in „Vorbereiten“ und in die Gesamtzeit.
- **Plausibilität.** Temperaturen, Garzeiten und Mengen prüfen. Bei Fleisch immer die Kerntemperatur angeben.
- **Lebensmittelsicherheit.** Geflügel durchgaren (mind. 75 °C Kern). Reste beim Aufwärmen innen auf mind. 70 °C erhitzen.
- **Unsicher statt falsch.** Ist etwas nur fraglich, aber nicht eindeutig falsch, nicht stillschweigend ändern. Stattdessen im Koch-Check als Hinweis vermerken.

Jede Änderung kommt in den `koch_check` als *Original → Korrektur → Grund*. Gibt es keine Änderung, bleibt die Liste leer. Die Seite zeigt dann „Keine Korrekturen nötig“.

## 3. Leichte Sprache

- **Ein Schritt = eine Handlung.** Kurze Sätze, aktive Form, Du.
- **Keine unerklärten Fachwörter.** Wo eins nötig ist, in Klammern erklären: „ablöschen (= Flüssigkeit in die heiße Pfanne gießen)“.
- **Genaue Angaben:** Herdstufe als Wort und Zahl („mittlere Hitze (Stufe 5 von 9)“), Minuten, °C mit Ober-/Unterhitze oder Umluft.
- **Erkennungszeichen nennen:** „bis die Zwiebeln glasig sind, also durchsichtig und weich (ca. 5 Min.)“.
- **Warnhinweise**, wo es heiß wird oder spritzt (`hinweis.typ: achtung`).
- **Keine Mengen als Zahl im Schritttext.** Die Zutaten werden über `zutaten: [ids]` am Schritt verknüpft, dann rechnet der Mengenrechner sie mit um. Erlaubt sind Größen-, Zeit- und Temperaturangaben.

## 4. Mengen

- Jede Zutat bekommt eine eindeutige `id` (a-z, 0-9, Bindestrich).
- **Löffel und Prisen brauchen `gramm`** (Gewicht der Originalmenge, *je Zutat*). Richtwerte für gestrichene Messlöffel (1 TL = 5 ml, 1 EL = 15 ml):

| Zutat | 1 TL | 1 EL |
|---|---|---|
| Salz (fein) | 6 g | 18 g |
| Zucker | 5 g | 15 g |
| Mehl, Speisestärke | 3 g | 8–10 g |
| Paprikapulver, Currypulver | 2,5 g | 7 g |
| Pfeffer gemahlen, Kümmel gemahlen | 2,5 g | 7 g |
| getrocknete Kräuter | 1 g | 3 g |
| Öl | 4,5 g | 13 g |
| Wasser, Essig, Milch | 5 g | 15 g |
| Senf, Tomatenmark, Honig | 6–7 g | 20 g |
| Butter | 5 g | 15 g |

  Prise ≈ 0,3 g (so viel, wie zwischen Daumen und Zeigefinger passt), Messerspitze (Msp.) ≈ 0,5 g.
- `teilbar: true` nur bei Zutaten, die man sinnvoll halbieren kann (Zwiebel, Paprika, Zitrone). Nie bei Ei oder Knoblauchzehe.
- `menge: null` mit `hinweis: nach Geschmack` für Mengen, die man selbst abschmeckt.
- `gewuerz: true` für Gewürze. Sie stehen in „Stell das bereit“ als eigene Gruppe.
- Bei Braten und Ähnlichem die Gewichts-Basis nehmen: `basis: { art: gewicht, menge: 1500, einheit: g, zutat: <id> }`.

## 5. Vorbereiten

- Alles, was vor dem eigentlichen Kochen erledigt werden kann: Gemüse putzen und schneiden, Fleisch aus dem Kühlschrank nehmen, Marinade ansetzen.
- Schnittgrößen immer angeben: **grob = ca. 2 cm**, **fein = ca. 3–5 mm**, **in Scheiben = ca. 5 mm** (sonst die Dicke nennen).
- Suppengrün und Ähnliches einmal vollständig erklären: „Möhren schälen, Lauch längs aufschneiden und unter fließendem Wasser waschen, Sellerie schälen“.

## 6. Zeit-Hinweise im Ablauf

- **Ofen:** `hinweis: { typ: ofen, text: "Jetzt Ofen anmachen: 180 °C Ober-/Unterhitze." }` etwa 15 Minuten, bevor der Ofen gebraucht wird, nicht stur am Anfang.
- **Paralleles:** `typ: zeit` für „Jetzt Nudelwasser aufsetzen“, „Jetzt Kartoffeln aufsetzen“, so dass alles gleichzeitig fertig wird.

## 7. Aufwärmen & Aufbewahren

- `aufbewahren` immer: Tage im Kühlschrank, einfrierbar ja/nein, bei Bedarf ein Hinweis.
- `aufwaermen` ist Pflicht bei Fleischgerichten, Geflügel, Fisch, Grillen sowie Pasta, Reis & Aufläufen, sonst nur, wenn es etwas zu beachten gibt. Bevorzugt `ofen` (schonend, mit Temperatur und Kerntemperatur) und `mikrowelle` (Leistung, abdecken, Intervalle, was dabei leidet). Bei Suppen und Soßen weglassen.

## 8. Urheberrecht

In eigenen Worten neu schreiben. Zutaten und Mengen sind Fakten und dürfen übernommen werden. Keine fremden Bilder, keine wörtlichen Textpassagen. Die Quelle wird verlinkt.
