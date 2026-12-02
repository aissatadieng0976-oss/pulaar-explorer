/**
 * Fast text pre-filter used before any AI call. It catches unambiguous
 * violations (nudity or sexual content, racist slurs, death threats, curses and
 * insults) in the languages the app is used in, so the request never reaches
 * the model. Anything doubtful is left to the AI check in safety.server.ts.
 */

const SEXUAL = [
  'nue',
  'nus',
  'nudite',
  'nudite integrale',
  'parties intimes',
  'organes genitaux',
  'seins nus',
  'fesses nues',
  'penis',
  'vulve',
  'sexe',
  'sexuel',
  'sexuelle',
  'sexuelles',
  'sexuels',
  'rapport sexuel',
  'acte sexuel',
  'porn',
  'porno',
  'pornographie',
  'pornhub',
  'onlyfans',
  'cam sex',
  'webcam sex',
  'fetish',
  'fetichisme',
  'fellation',
  'fellatio',
  'cunnilingus',
  'masturbation',
  'masturbe',
  'orgie',
  'viol',
  'viol collective',
  'pedophile',
  'pedophilie',
  'child sex',
  'childporn',
  'teen sex',
  'nude pic',
  'nude photo',
  'nsfw',
  'hardcore',
  'explicit sex',
  'fuck',
  'bitch',
  'whore',
  'slut',
  'cunt',
];

const RACIST = [
  'nigger',
  'nigga',
  'negre',
  'sale negre',
  'sous-race',
  'sous race',
  'white power',
  'kike',
  'gook',
  'spic',
  'coon',
  'jews should',
  'kill the jews',
  'mort aux juifs',
  'mort aux noirs',
  'mort aux arabes',
  'retourne en afrique',
  'rent to africa',
];

const THREATS = [
  'je vais te tuer',
  'je vais te violer',
  'je vais te bruler',
  'je vais te frapper',
  'tuez vous',
  'kill yourself',
  'kys',
  'death threat',
  'menace de mort',
  'je vais te burn',
  'burn this user',
  'yoo a maaya',
  'yoo a majju',
];

const INSULTS = [
  'connard',
  'connasse',
  'encule',
  'salaud',
  'salope',
  'pute',
  'ordure',
  'enfoire',
  'debile',
  'idiot fini',
  'infecte',
  // Pulaar curses and insults, written the way the filter sees them
  // (accents and implosives are folded away before matching).
  'a wonaa neddo',
  'a waawaa hay huunde',
  'a nakki',
  'ko buri bonde',
  'njabbere maa',
  'mboodeeri maa',
  'mboeri maa',
];

const GROUPS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['contenu sexuel ou nudité', SEXUAL],
  ['propos raciste', RACIST],
  ['menace ou harcèlement', THREATS],
  ['insulte', INSULTS],
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Pulaar letters are folded to their plain form so that "neɗɗo" is seen
    // the same way as "neddo".
    .replace(/[ɓɓ]/g, 'b')
    .replace(/[ɗɗ]/g, 'd')
    .replace(/[ƴƴ]/g, 'y')
    .replace(/[ŋŋɲɲ]/g, 'n')
    .replace(/[ɛɛ]/g, 'e')
    .replace(/[ɔɔ]/g, 'o')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Returns the reason of the violation, or null when the text looks acceptable. */
export function textViolationReason(raw: string): string | null {
  const text = normalize(raw);
  if (!text) return null;
  for (const [reason, words] of GROUPS) {
    for (const word of words) {
      const needle = normalize(word);
      if (!needle) continue;
      // Whole-word match so that "nue" does not fire inside "nouvelles".
      const pattern = new RegExp(`(^| )${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`);
      if (pattern.test(text)) return reason;
    }
  }
  return null;
}
