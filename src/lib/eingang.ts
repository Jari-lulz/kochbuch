/** Rezept-Eingang: Links landen als vorausgefüllter Eintrag (Issue) im GitHub-Projekt. */
export const EINGANG_REPO = 'https://github.com/Jari-lulz/kochbuch';
export const EINGANG_LABEL = 'rezept-eingang';

export type LinkPruefung = { ok: true; url: string; art: 'YouTube' | 'Webseite' } | { ok: false; grund: string };

export function pruefeRezeptLink(roh: string): LinkPruefung {
  let s = roh.trim();
  if (!s) return { ok: false, grund: 'Bitte füge einen Link ein.' };
  if (/^www\./i.test(s)) s = `https://${s}`;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return { ok: false, grund: 'Das sieht nicht wie ein Link aus. Er beginnt meist mit https://' };
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    return { ok: false, grund: 'Nur Links, die mit https:// oder http:// beginnen.' };
  }
  if (!u.hostname.includes('.')) return { ok: false, grund: 'Das sieht nicht wie ein Link aus.' };
  const youtube = /(^|\.)(youtube\.com|youtu\.be)$/i.test(u.hostname);
  return { ok: true, url: u.toString(), art: youtube ? 'YouTube' : 'Webseite' };
}

export const LOESCH_LABEL = 'rezept-loeschen';

/** Vorausgefüllter Lösch-Auftrag für ein Rezept; erledigt wird er bei „Aufträge abholen“. */
export function loeschLink(slug: string, titel: string): string {
  const ziel = new URL(`${EINGANG_REPO}/issues/new`);
  ziel.searchParams.set('labels', LOESCH_LABEL);
  ziel.searchParams.set('title', `Löschen: ${titel}`);
  ziel.searchParams.set('body', [`rezept: ${slug}`, '', 'Bitte dieses Rezept aus dem Kochbuch entfernen.'].join('\n'));
  return ziel.toString();
}

export function eingangsLink(url: string, art: 'YouTube' | 'Webseite', notiz: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  const teile = [`Link: ${url}`];
  if (notiz.trim()) teile.push('', `Notiz: ${notiz.trim()}`);
  teile.push('', 'Bitte als Rezept ins Kochbuch aufnehmen.');
  const ziel = new URL(`${EINGANG_REPO}/issues/new`);
  ziel.searchParams.set('labels', EINGANG_LABEL);
  ziel.searchParams.set('title', `Rezept: ${art} ${host}`);
  ziel.searchParams.set('body', teile.join('\n'));
  return ziel.toString();
}
