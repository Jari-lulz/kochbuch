/** 210 → "3 Std. 30 Min.", 45 → "45 Min.", 120 → "2 Std." */
export function dauer(minuten: number): string {
  const h = Math.floor(minuten / 60);
  const m = minuten % 60;
  if (!h) return `${m} Min.`;
  return m ? `${h} Std. ${m} Min.` : `${h} Std.`;
}

/** JSON für einen <script>-Block: "<" wird maskiert, damit Rezepttext den Block nicht beenden kann. */
export function jsonFuerSkript(daten: unknown): string {
  return JSON.stringify(daten).replace(/</g, '\\u003c');
}

const NBSP = ' ';
const ZAHL_EINHEIT =
  /(\d) (°C|Grad|Minuten|Minute|Min\.|Stunden|Stunde|Std\.|Sekunden|cm|mm|kg|g|ml|l|TL|EL|Watt|W|%)(?!\p{L})/gu;

/** Verhindert Zeilenumbrüche zwischen Zahl und Einheit („160 °C“) und nach „ca.“. */
export function schuetzeEinheiten(text: string): string {
  return text.replace(ZAHL_EINHEIT, `$1${NBSP}$2`).replace(/\bca\. (?=\d)/g, `ca.${NBSP}`);
}
