import { expect, test } from 'vitest';
import { dauer, schuetzeEinheiten } from '../../src/lib/format';

test('dauer', () => {
  expect(dauer(210)).toBe('3 Std. 30 Min.');
  expect(dauer(45)).toBe('45 Min.');
  expect(dauer(120)).toBe('2 Std.');
});

test('schuetzeEinheiten setzt geschützte Leerzeichen zwischen Zahl und Einheit', () => {
  expect(schuetzeEinheiten('Ofen auf 160 °C Umluft, ca. 2 cm, 10 Minuten, 1 TL = 5 ml')).toBe(
    'Ofen auf 160 °C Umluft, ca. 2 cm, 10 Minuten, 1 TL = 5 ml',
  );
});

import { jsonFuerSkript } from '../../src/lib/format';
test('jsonFuerSkript entschärft </script> und Kommentare', () => {
  const s = jsonFuerSkript({ hinweis: 'z. B. </script><img src=x onerror=alert(1)> <!--' });
  expect(s).not.toContain('<');
  expect(JSON.parse(s).hinweis).toBe('z. B. </script><img src=x onerror=alert(1)> <!--');
});
