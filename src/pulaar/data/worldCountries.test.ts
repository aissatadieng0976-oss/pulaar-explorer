import { expect, it } from 'vitest';
import countries from './worldCountries.json';
it('contains 195 distinct country records', () => {
  expect(countries).toHaveLength(195);
  expect(new Set(countries.map(c => c.cca2)).size).toBe(195);
  expect(countries.find(c => c.cca2 === 'SN')?.nameFr).toBe('Sénégal');
});