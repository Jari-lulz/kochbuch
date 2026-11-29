import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { rezeptSchema } from '../../src/lib/schema';

const ordner = join(process.cwd(), 'src/content/rezepte');
const dateien = readdirSync(ordner).filter((d) => d.endsWith('.yaml'));

describe('Rezeptdateien', () => {
  test('mindestens ein Rezept vorhanden', () => {
    expect(dateien.length).toBeGreaterThanOrEqual(1);
  });

  test.each(dateien)('%s hat gültigen Dateinamen und erfüllt das Schema', (datei) => {
    expect(datei).toMatch(/^[a-z0-9-]+\.yaml$/);
    const res = rezeptSchema.safeParse(parse(readFileSync(join(ordner, datei), 'utf8')));
    expect(res.error?.issues).toBeUndefined();
  });
});
