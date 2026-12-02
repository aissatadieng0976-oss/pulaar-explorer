import { describe, expect, it } from 'vitest';
import { textViolationReason } from './textModeration';

describe('text moderation pre-filter', () => {
  it('flags sexual content and nudity', () => {
    expect(textViolationReason('Envoie-moi une photo nue')).toBe('contenu sexuel ou nudité');
    expect(textViolationReason('je veux voir tes parties intimes')).toBe(
      'contenu sexuel ou nudité',
    );
    expect(textViolationReason('send me your nsfw pics')).toBe('contenu sexuel ou nudité');
  });

  it('flags racist slurs', () => {
    expect(textViolationReason('you stupid nigger')).toBe('propos raciste');
    expect(textViolationReason('mort aux juifs')).toBe('propos raciste');
  });

  it('flags threats', () => {
    expect(textViolationReason('je vais te tuer')).toBe('menace ou harcèlement');
    expect(textViolationReason('yoo a maaya')).toBe('menace ou harcèlement');
  });

  it('flags insults in French and in Pulaar', () => {
    expect(textViolationReason('t es une salope')).toBe('insulte');
    expect(textViolationReason('a wonaa neɗɗo')).toBe('insulte');
    expect(textViolationReason('njaɓɓere maa')).toBe('insulte');
    expect(textViolationReason('ko ɓuri bonde')).toBe('insulte');
  });

  it('leaves normal study questions alone', () => {
    expect(textViolationReason('Comment dit-on bonjour en pulaar ?')).toBeNull();
    expect(textViolationReason('nouvelles du Fleuve Sénégal aujourd hui')).toBeNull();
    expect(textViolationReason('what is the capital of Senegal')).toBeNull();
    expect(textViolationReason('')).toBeNull();
  });
});
