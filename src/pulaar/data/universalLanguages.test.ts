import { describe, expect, it } from 'vitest';
import { createNamedLanguage, getUniversalLanguageByCode, UNIVERSAL_LANGUAGE_OPTIONS } from './universalLanguages';
import { WORLD_LANGUAGES } from './worldLanguages';

describe('universal language selection', () => {
  it('offers each world language already listed by Pulaagu', () => {
    for (const name of WORLD_LANGUAGES) expect(UNIVERSAL_LANGUAGE_OPTIONS.some(option => option.frenchName === name)).toBe(true);
  });
  it('preserves the six existing regional Pulaar choices', () => {
    expect(UNIVERSAL_LANGUAGE_OPTIONS.filter(option => option.group === 'fulani').map(option => option.fulaniVariantId)).toEqual(['fuuta_tooro', 'fouta_djalon', 'mali', 'niger', 'cameroun', 'autres']);
  });
  it('restores a named language after storage and reload', () => {
    const option = createNamedLanguage('Breton');
    expect(getUniversalLanguageByCode(option.code).frenchName).toBe('Breton');
  });
  it('uses right-to-left reading for Hebrew', () => {
    expect(createNamedLanguage('Hébreu').dir).toBe('rtl');
  });
});