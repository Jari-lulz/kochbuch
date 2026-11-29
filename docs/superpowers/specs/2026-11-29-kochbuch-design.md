# Kochbuch – Design

Stand: 2026-11-29 · Status: vom Besitzer freigegeben (2026-11-29)

## 1. Worum es geht (Intent)

Eine persönliche, öffentliche Rezeptsammlung für eine Familie. Aufgenommen werden **nur nachgekochte und für gut befundene Rezepte** (gut bis traumhaft). Der Besitzer liefert ein Rezept als YouTube-Link, Webseiten-Link oder eingesprochenen Text. Claude fasst es zusammen, **prüft es auf Logikfehler** (z. B. Gewürze vor dem scharfen Anbraten → verbrennen), bringt es in die richtige Reihenfolge und schreibt es als **leichte Anleitung**, die auch ein Kind ohne Hilfe nachkochen kann. Danach legt Claude es im GitHub-Projekt ab, und es erscheint automatisch online.

**Erfolg heißt:** Ein Kind kocht ein Rezept allein vom Handy nach, ohne zu fragen, ohne dass etwas verbrennt und ohne mitten im Kochen eine Zutat suchen zu müssen. Rezepte lassen sich per WhatsApp mit Name und Bild teilen.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Jedes Rezept hat exakt denselben Aufbau (Abschnitt 4), technisch erzwungen.
- Mengenrechner (Portionen oder Gewicht) mit sinnvoll gerundeten Mengen.
- Bewertung in 4 Stufen, thematische Kategorien, Schlagworte, Suche und Filter.
- Teilen (eigener Link pro Rezept, Teilen-Knopf, Druckansicht/PDF).
- Gut auf dem Handy nutzbar, auch neben dem Herd (große Schrift, Abhaken).

**Nicht-Ziele** (vorerst nicht)
- Kein Login, keine Bearbeitung im Browser, keine Kommentare. Rezepte pflegt ausschließlich Claude über das Repo.
- Keine Nährwerte, keine Einkaufsliste, kein Wochenplaner.
- Keine mittelmäßigen Rezepte, also keine Stufe unter „Gut“.

**Anti-Ziele** (wäre ein Fehlschlag, selbst wenn es technisch läuft)
- Anleitungen, bei denen ein Kind hängen bleibt (Fachwörter, „eine Weile“, mehrere Handlungen in einem Schritt).
- Merkwürdige Mengen nach dem Umrechnen („1,7 Eier“, „0,83 TL“).
- Fremde Texte oder Fotos 1:1 übernommen (Urheberrecht).
- Rezepte, die vom festen Aufbau abweichen.

## 3. Rahmenbedingungen

- **Hosting:** öffentliches GitHub-Repo `kochbuch` im Konto `Jari-lulz`, veröffentlicht über GitHub Pages → `https://jari-lulz.github.io/kochbuch/`. Kostenlos. Öffentlich ist ausdrücklich gewünscht. Das Repo existiert noch nicht; Claude legt es per `gh` an (geprüft 2026-11-29: `gh` ist angemeldet, Scopes `repo` und `workflow` vorhanden) und stellt die Pages-Quelle auf „GitHub Actions“. Der Besitzer muss dafür nichts tun.
- **Kosten:** nur kostenlose Dienste (globale Regel). YouTube-Transkripte nach Möglichkeit mit freien lokalen Werkzeugen holen, Apify höchstens im Free-Plan.
- **Sprache:** komplett Deutsch, Du-Form.
- **Fotos:** kommen später vom Besitzer. Bis dahin ein Platzhalter (Kategorie-Symbol). Nie Bilder von YouTube oder fremden Seiten.
- **Lokaler Ordner:** `C:\Users\KI-Agenten\Documents\Claude Projekte\Kochbuch`.

## 4. Aufbau eines Rezepts (fest, vom Besitzer so festgelegt)

1. **Kopf:** Name, Foto bzw. Platzhalter, Bewertung, Kategorie(n), Schlagworte.
2. **Eckdaten:** Portionen (bzw. Bezugsgewicht), Arbeitszeit, Gesamtzeit (inkl. Ruhe- und Marinierzeit), Schwierigkeit (leicht / mittel / anspruchsvoll).
3. **Zutaten** mit Mengenrechner, gruppiert nach Rezeptteil („Für den Braten“, „Für die Soße“).
4. **„Stell das bereit“:** Checkliste zum Abhaken mit allem, was für das ganze Rezept gebraucht wird: Geräte, Zutaten, **Gewürze als eigene Gruppe**. Abschluss: „Alles da? Dann legen wir los.“
5. **„Vorbereiten“:** alles, was vor dem eigentlichen Kochen erledigt wird: Gemüse putzen und schneiden (mit Größenangabe: *grob* = ca. 2 cm, *fein* = ca. 3–5 mm), Fleisch rechtzeitig aus dem Kühlschrank, Marinade ansetzen usw.
6. **Schritt für Schritt:** leichte Anleitung (Regeln in 5.2). **Zeit-Hinweise stehen genau dort, wo sie gebraucht werden**, z. B. „🔥 Jetzt Ofen anmachen: 180 °C Ober-/Unterhitze“ etwa 15 Min. bevor der Ofen gebraucht wird; ebenso „Jetzt Nudelwasser aufsetzen“.
7. **Fertig, wenn …:** woran man das Gelingen erkennt (Kerntemperatur, Farbe, Konsistenz).
8. **Tipps & Varianten:** eigene Notizen, Beilagen, Austauschmöglichkeiten.
9. **Aufwärmen & Aufbewahren:**
   - *Aufbewahren* (immer): „Hält sich im Kühlschrank ca. X Tage“, „Einfrierbar: ja/nein (+ Hinweis)“.
   - *Aufwärmen* (nur wenn es etwas zu beachten gibt, v. a. Fleisch, Geflügel, Fisch, Aufläufe, Reis; bei Soßen und Suppen, die man einfach auf dem Herd erwärmt, entfällt dieser Teil): je eine Anleitung **im Ofen** (bevorzugt, schonend) und **in der Mikrowelle** (mit dem, was dabei zu beachten ist). Beispiel Krustenbraten: Ofen 130 °C, Wasserspiegel im Bräter, Kruste frei, bis 60–65 °C Kern, am Ende kurz Grill; Mikrowelle: in Scheiben, mit Soße/Brühe, abgedeckt, ca. 600 W in Intervallen, Kruste wird weich.
10. **Koch-Check:** Liste der Korrekturen gegenüber dem Original, jeweils *Original → Korrektur → Grund*. Steht immer da, notfalls mit „Keine Korrekturen nötig“.
11. **Quelle:** Link zum Original (YouTube/Web) oder „Eigenes Rezept, eingesprochen am …“, plus Aufnahmedatum.

## 5. Rezept-Regeln (für Claude beim Erfassen)

Diese Regeln kommen als `REZEPT-REGELN.md` ins Repo und werden über die Projekt-`CLAUDE.md` bei jedem Erfassen geladen.

### 5.1 Koch-Check: Prüfliste
- Reihenfolge: Hitze gegen empfindliche Zutaten (Paprikapulver, Knoblauch, frische Kräuter, Pfeffer beim scharfen Anbraten), Salz und Säure im richtigen Moment.
- Zutatenliste gegen Anleitung abgleichen (alles Benutzte steht in der Liste und umgekehrt).
- Lange Vorlaufzeiten (Marinieren, Einweichen, Teig gehen lassen, Fleisch temperieren) nach vorn in „Vorbereiten“ bzw. in die Gesamtzeit.
- Temperaturen, Garzeiten und Mengen auf Plausibilität prüfen; Kerntemperaturen bei Fleisch angeben.
- Lebensmittelsicherheit (Geflügel durchgaren, Reste beim Aufwärmen ausreichend erhitzen).
- Ist etwas nur unsicher, nicht eindeutig falsch: im Koch-Check als Hinweis vermerken, nicht stillschweigend ändern.

### 5.2 Leichte Sprache
- Ein Schritt = eine Handlung. Kurze Sätze, aktive Form, Du.
- Keine unerklärten Fachwörter. Bei Bedarf in Klammern erklären („ablöschen = Flüssigkeit in die heiße Pfanne gießen“).
- Genaue Angaben: Herdstufe (niedrig/mittel/hoch, zusätzlich als Zahl 1–9), Minuten, °C, Ober-/Unterhitze oder Umluft.
- Erkennungszeichen nennen („bis die Zwiebeln glasig sind, also durchsichtig und weich, ca. 5 Min.“).
- Warnhinweise, wo es heiß wird oder spritzt.
- Mengenangaben stehen nicht als Zahl im Fließtext, sondern werden als verknüpfte Zutaten am Schritt angezeigt, damit der Rechner sie mit umrechnet.

### 5.3 Urheberrecht
Rezepte werden in eigenen Worten neu geschrieben; Zutaten und Mengen sind Fakten und dürfen übernommen werden. Keine fremden Bilder, keine wörtlichen Textpassagen. Die Quelle wird verlinkt.

## 6. Ansätze

| Ansatz | Vorteile | Nachteile |
|---|---|---|
| **A) Statische Seite pro Rezept, gebaut mit Astro** (gewählt) | Struktur per Schema erzwungen, Bau bricht bei unvollständigem Rezept ab; eigene Seite pro Rezept → WhatsApp-Vorschau mit Name und Bild; Aufruf schnell, nur fertiges HTML | Bau-Schritt (GitHub Actions, ca. 1 Min. pro Upload), etwas mehr Technik im Repo |
| B) Eine Seite, lädt Rezepte aus JSON, ohne Bau | Am einfachsten | Keine Vorschau beim Teilen, keine Prüfung der Vollständigkeit |
| C) Fertige Rezept-Software (Mealie, Tandoor) | Viele Funktionen fertig | Braucht kostenpflichtigen Server, passt nicht zu „liegt bei GitHub“, Sonderwünsche müssten trotzdem gebaut werden |

**Der Besitzer hat A gewählt**, weil die feste Struktur und das schöne Teilen damit sicher funktionieren.

## 7. Technik (Claudes Vorschläge, sofern nicht anders vermerkt)

### 7.1 Aufbau
- **Astro** (statische Ausgabe) mit **Content Collections**. Jedes Rezept ist eine Datei `src/content/rezepte/<slug>.yaml`, validiert mit einem **Zod-Schema**. *Claudes Wahl:* YAML statt Markdown, weil fast alles strukturierte Daten sind.
- Kleine Inseln mit Vanilla-JS oder einem leichten Framework (Builder-Entscheidung) für Mengenrechner, Abhaken, Teilen, Filter. Kein schweres Framework nötig.
- **Deployment:** GitHub Action baut bei jedem Push auf `main` und veröffentlicht auf GitHub Pages. `base: '/kochbuch'` beachten.
- **Gestaltung:** wird mit dem Skill *Hallmark* entworfen (globale Regel: neue Oberflächen → Hallmark). Vorgaben: warm und appetitlich, sehr gut lesbar, große Tippflächen, Hell- und Dunkelmodus.

### 7.2 Datenmodell (Skizze; Feldnamen darf der Builder verfeinern)
```yaml
titel: Krustenbraten
kategorien: [fleischgerichte]       # Liste, mind. 1 Eintrag, Werte aus Enum (7.4)
schlagworte: [ofen, fuer-gaeste]
bewertung: 4                         # 1 Gut, 2 Sehr gut, 3 Überragend, 4 Traumhaft
foto: null                           # später: fotos/krustenbraten.jpg
basis: { art: gewicht, menge: 1500, einheit: g }   # oder { art: portionen, menge: 4 }
arbeitszeit: 30                      # Minuten
gesamtzeit: 180
schwierigkeit: mittel
geraete: [Bräter, Fleischthermometer, scharfes Messer]
zutaten:
  - gruppe: Für den Braten
    eintraege:
      - { id: braten, menge: 1500, einheit: g, name: Schweinebauch mit Schwarte }
      - { id: salz, menge: 2, einheit: TL, name: Salz, gewuerz: true }
      - { id: paprika, menge: 1, einheit: EL, name: Paprika edelsüß, gewuerz: true }
      - { id: pfeffer, name: Pfeffer, menge: null, hinweis: nach Geschmack, gewuerz: true }
vorbereiten:
  - { text: "Nimm den Braten 1 Stunde vorher aus dem Kühlschrank.", zutaten: [braten] }
schritte:
  - { hinweis: { typ: ofen, text: "Jetzt Ofen anmachen: 160 °C Umluft." } }
  - { text: "Reibe das Fleisch rundherum mit Salz ein. Die Schwarte nicht.", zutaten: [salz] }
fertig_wenn: "Das Thermometer zeigt innen 72 °C, die Kruste ist knusprig und aufgeplatzt."
tipps: []
aufbewahren: { kuehlschrank_tage: 3, einfrierbar: true, hinweis: "In Scheiben, gut verpackt, bis 3 Monate." }
aufwaermen:                          # optional, siehe Regel unten
  ofen: "…"
  mikrowelle: "…"
koch_check:
  - { original: "Mit Paprika und Pfeffer würzen, dann scharf anbraten.", korrektur: "Erst nur salzen und anbraten, danach mit Paprika und Pfeffer würzen.", grund: "Paprika und Pfeffer verbrennen bei starker Hitze und werden bitter." }
quelle: { typ: youtube, url: "https://…", titel: "…" }
aufgenommen: 2026-11-29
```

**Schema-Regeln** (Bau bricht ab, wenn verletzt):
- Alle Abschnitte aus Kapitel 4 vorhanden; `koch_check` darf leer sein, wird dann als „Keine Korrekturen nötig“ angezeigt.
- Jede in `vorbereiten`/`schritte` referenzierte Zutaten-ID existiert, und jede Zutat wird mindestens einmal referenziert.
- `aufwaermen` ist **Pflicht**, sobald eine der Kategorien des Rezepts dazugehört: Fleischgerichte, Geflügel, Fisch & Meeresfrüchte, Pasta, Reis & Aufläufe sowie Grillen, sonst optional. *Claudes Wahl*, damit es bei Fleisch, Aufläufen und Reis nie vergessen wird. Wo bei Pasta das Aufwärmen trivial ist, steht dort ein kurzer Satz.
- `aufbewahren` ist immer Pflicht.

### 7.3 „Stell das bereit“ wird automatisch erzeugt
Die Checkliste wird **aus `geraete` und `zutaten` abgeleitet**, nicht doppelt gepflegt: Geräte, Zutaten, Gewürze (alle mit `gewuerz: true`). Mengen sind dort mit dem Rechner verknüpft.

### 7.4 Kategorien (Vorschlag angenommen)
Fleischgerichte · Geflügel · Fisch & Meeresfrüchte · Vegetarische Hauptgerichte · Pasta, Reis & Aufläufe · Suppen & Eintöpfe · Beilagen · Salate · Soßen, Dips & Dressings · Herzhafte Snacks & Fingerfood · Brot & Gebäck (herzhaft) · Kuchen, Süßes & Desserts · Frühstück · Grillen.
**Ein Rezept kann mehreren Kategorien angehören** (vom Besitzer so entschieden, z. B. gegrilltes Hähnchen unter Geflügel und Grillen); es erscheint dann in jeder davon. Die erste Kategorie der Liste ist die Hauptkategorie (bestimmt Platzhalter-Symbol und Vorschaubild). Kategorien ohne Rezept werden auf der Startseite ausgeblendet. Schlagworte sind eine feste, erweiterbare Liste (z. B. schnell, ofen, grill, vorbereitbar, fuer-gaeste, kinderliebling, vegetarisch).

### 7.5 Mengenrechner
- **Portions-Basis:** Portionen mit +/−. **Gewichts-Basis** (z. B. Braten): Gewicht des Hauptstücks eingeben, alles skaliert proportional.
- Rundung nach Einheit (*Claudes Vorschlag*):
  - Stück, Eier, Zehen: auf ganze Zahlen, mindestens 1. Halbe Stücke nur bei Zutaten mit `teilbar: true` (z. B. Zwiebel, Paprika, Zitrone); Eier, Knoblauchzehen usw. sind standardmäßig nicht teilbar. *Claudes Wahl.*
  - g/ml: unter 50 auf 5, unter 500 auf 10, darüber auf 25/50.
  - TL/EL/Tasse: auf ¼ als Bruch (¼, ½, ¾, 1 ¼ …).
  - „Prise“, „nach Geschmack“, Mengen `null`: nicht skaliert.
  - Großes Gewicht ab 1000 g als kg anzeigen.
- **Grammangabe bei Löffeln und Prisen** (Nachtrag Besitzer, 2026-11-29): Jede Zutat in TL, EL, Prise oder Msp. trägt ein Feld `gramm` (Gewicht der Originalmenge, je Zutat, weil 1 TL Salz ≈ 5–6 g, 1 TL Paprika ≈ 2–3 g wiegt). Angezeigt als „1 TL (ca. 6 g)“, skaliert mit. Pflicht per Schema. Auf jeder Rezeptseite steht einmal die Erklärung: „Löffelangaben sind gestrichene Messlöffel: 1 TL = 5 ml, 1 EL = 15 ml. Besteck-Löffel sind oft kleiner oder größer, darum steht das Gewicht dahinter. Eine Prise ist so viel, wie zwischen Daumen und Zeigefinger passt.“
- Optionaler `skalier_hinweis` pro Rezept (z. B. „bei doppelter Menge größeren Bräter, Garzeit nach Kerntemperatur“), angezeigt, sobald vom Original abgewichen wird.
- Gewählte Menge wird in der URL gemerkt (`?portionen=6`), damit geteilte Links die Menge mitnehmen.

### 7.6 Rezeptseite: Bedienung
- Abhaken bei „Stell das bereit“, „Vorbereiten“ und den Schritten; Zustand pro Rezept im Browser gespeichert (localStorage), Knopf „Von vorn anfangen“.
- *Claudes Vorschlag:* Schalter „Bildschirm anlassen“ (Wake Lock), damit das Handy beim Kochen nicht ausgeht.
- Teilen-Knopf: Web Share API, sonst Link kopieren. Open-Graph-Tags (Titel, Bild bzw. Kategorie-Bild, Kurzbeschreibung) für die WhatsApp-Vorschau.
- Druckansicht über Print-CSS: ohne Menüs, Haken und Knöpfe, möglichst kompakt.

### 7.7 Startseite
Suche (Titel, Zutaten, Schlagworte, clientseitig), Filter nach Kategorie, Bewertung und Schlagwort, Kategorie-Kacheln, „Zuletzt aufgenommen“. Installierbar auf dem Startbildschirm (Web-App-Manifest und Icon). Offline-Fähigkeit ist kein Muss.

### 7.8 Fotos
Ablage `public/fotos/<slug>.jpg`. Wenn der Besitzer ein Foto liefert, verkleinert und komprimiert Claude es (z. B. max. 1600 px, WebP/JPEG) und trägt es ein. Platzhalter ist ein Kategorie-Symbol.

## 8. Ablauf „Neues Rezept erfassen“ (Claude)
1. Eingang: YouTube-Link → Transkript und Beschreibung holen (freies Werkzeug wie `yt-dlp` für Untertitel; Fallback Apify Free-Plan, Kosten vorher nennen). Webseite → Seite lesen. Einsprechen → diktierter Text.
2. Der Besitzer nennt Bewertung und Kategorie, sonst schlägt Claude sie vor und fragt nach.
3. Claude schreibt die YAML-Datei nach `REZEPT-REGELN.md`, inkl. Koch-Check.
4. Lokal bauen (Schema-Prüfung), dann Commit und Push auf `main` → online nach ca. 1 Min.
5. Claude nennt Link und die Koch-Check-Korrekturen im Chat.

## 9. Qualitätssicherung
- Unit-Tests für Skalierung und Rundung (Vitest).
- Schema-Validierung bei jedem Bau (lokal und in CI).
- Mindestens ein vollständiges Beispielrezept (Krustenbraten) als Test- und Vorzeigerezept.
- Rauchtest der gebauten Seite (Start- und Rezeptseite laden, Rechner ändert Mengen).

## 10. Dem Builder überlassen
Genaue Feldnamen, Komponentenschnitt, Wahl der Insel-Technik, Such-Implementierung, Icon-Set, Testwerkzeug für den Rauchtest, Ordnerstruktur innerhalb von `src/`.
