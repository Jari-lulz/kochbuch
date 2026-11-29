import { expect, test } from '@playwright/test';

const REZEPT = 'rezept/krustenbraten/';
const salz = (page: import('@playwright/test').Page) => page.locator('.zutatenliste [data-zutat="salz-fleisch"]');

test('Startseite listet Krustenbraten und Suche filtert', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Krustenbraten' })).toBeVisible();
  await page.getByLabel('Rezept oder Zutat suchen').fill('xyz');
  await expect(page.getByText('Kein Rezept gefunden.')).toBeVisible();
  await page.getByLabel('Rezept oder Zutat suchen').fill('kümmel');
  await expect(page.getByRole('heading', { name: 'Krustenbraten' })).toBeVisible();
  await page.getByRole('link', { name: /Krustenbraten/ }).first().click();
  await expect(page).toHaveURL(/\/kochbuch\/rezept\/krustenbraten\/$/);
});

test('Rechner verdoppelt Mengen', async ({ page }) => {
  await page.goto(REZEPT);
  await expect(salz(page)).toHaveText('2 TL');
  const feld = page.locator('[data-rechner-wert]');
  await feld.fill('3000');
  await feld.press('Enter');
  await expect(salz(page)).toHaveText('4 TL');
  await expect(page).toHaveURL(/gewicht=3000/);
  await page.getByRole('button', { name: 'Originalmenge' }).click();
  await expect(salz(page)).toHaveText('2 TL');
});

test('ungültige Eingabe zeigt nie NaN oder 0', async ({ page }) => {
  await page.goto(REZEPT);
  const feld = page.locator('[data-rechner-wert]');
  await feld.fill('-5');
  await feld.press('Enter');
  await expect(feld).toHaveValue('100');
  await feld.fill('');
  await feld.press('Enter');
  await expect(feld).toHaveValue('1500');
  for (let i = 0; i < 40; i++) await page.getByRole('button', { name: 'Weniger' }).click();
  await expect(feld).toHaveValue('100');
  const text = await page.locator('main').innerText();
  expect(text).not.toContain('NaN');
  expect(text).not.toMatch(/(^|\s)0 (g|TL|EL|ml|Stück)\b/);
});

test('ungültiger URL-Parameter ergibt Originalmengen', async ({ page }) => {
  await page.goto(`${REZEPT}?gewicht=abc`);
  await expect(salz(page)).toHaveText('2 TL');
  await expect(page.locator('[data-rechner-wert]')).toHaveValue('1500');
});

test('Abhaken bleibt nach Neuladen, Von vorn anfangen leert', async ({ page }) => {
  await page.goto(REZEPT);
  const haken = page.locator('[data-abhaken-id="s-1"]');
  await haken.click();
  await expect(haken).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(haken).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Von vorn anfangen' }).click();
  await expect(haken).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(haken).toHaveAttribute('aria-pressed', 'false');
});

test('Abhaken funktioniert ohne localStorage', async ({ page }) => {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(() => {
    const kaputt = () => { throw new Error('gesperrt'); };
    Object.defineProperty(window, 'localStorage', { get: () => ({ getItem: kaputt, setItem: kaputt, removeItem: kaputt }) });
  });
  await page.goto(REZEPT);
  const haken = page.locator('[data-abhaken-id="v-0"]');
  await haken.click();
  await expect(haken).toHaveAttribute('aria-pressed', 'true');
  expect(fehler).toEqual([]);
});

test('Mobil ohne horizontales Scrollen', async ({ page }) => {
  for (const pfad of ['./', REZEPT, 'kategorie/fleischgerichte/']) {
    await page.goto(pfad);
    const breite = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(breite[0]).toBeLessThanOrEqual(breite[1]);
  }
});

test('kaputter Speicherinhalt legt die Seite nicht lahm', async ({ page }) => {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(() => localStorage.setItem('kochbuch:krustenbraten', '{}'));
  await page.goto(REZEPT);
  const haken = page.locator('[data-abhaken-id="v-0"]');
  await haken.click();
  await expect(haken).toHaveAttribute('aria-pressed', 'true');
  expect(fehler).toEqual([]);
});

test('Rezept-Eingang prüft den Link und öffnet GitHub vorausgefüllt', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { geoeffnet: string[] }).geoeffnet = [];
    window.open = ((url: string) => { (window as unknown as { geoeffnet: string[] }).geoeffnet.push(url); return null; }) as typeof window.open;
  });
  await page.goto('./');
  const feld = page.getByLabel('Link zu YouTube oder Webseite');
  await feld.fill('Krustenbraten');
  await page.getByRole('button', { name: 'Rezept einreichen' }).click();
  await expect(page.locator('#eingang-meldung')).toContainText('nicht wie ein Link');
  await feld.fill('https://youtu.be/abc123');
  await page.getByLabel(/Notiz/).fill('Traumhaft');
  await page.getByRole('button', { name: 'Rezept einreichen' }).click();
  await expect(page.locator('#eingang-meldung')).toContainText('YouTube-Link erkannt');
  const urls = await page.evaluate(() => (window as unknown as { geoeffnet: string[] }).geoeffnet);
  expect(urls).toHaveLength(1);
  expect(urls[0]).toContain('github.com/Jari-lulz/kochbuch/issues/new');
  expect(decodeURIComponent(urls[0])).toContain('https://youtu.be/abc123');
});
