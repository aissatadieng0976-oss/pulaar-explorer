/**
 * « Les langues vivantes de l'humanité » — Section 67 : Universalité linguistique.
 *
 * Principes directeurs :
 * - Aucune langue n'est « petite » : une langue parlée par quelques centaines de personnes
 *   possède autant de dignité qu'une langue parlée par des millions.
 * - Ne jamais inventer de traduction ni de signe gestuel.
 * - Distinguer explicitement le statut de disponibilité dans PULAAR :
 *   'interface_complete' | 'verified_reference' | 'planned'
 * - Respecter tous les systèmes d'écriture (Latin, Adlam, Arabe, Tifinagh, Grec, Cyrillique,
 *   Hébreu, Devanagari, Chinois, Japonais, Coréen, Éthiopien/Ge'ez) et leur sens de lecture.
 */

export type LanguageWorldRegion =
  | 'afrique'
  | 'europe'
  | 'asie'
  | 'monde_arabe_semitique'
  | 'ameriques_autochtones'
  | 'oceanie'
  | 'creoles'
  | 'menacees_orales'
  | 'langues_des_signes';

export type VitalityStatus =
  | 'vivante'
  | 'vulnerable'
  | 'en_danger'
  | 'serieusement_en_danger'
  | 'critiquement_en_danger';

export type PulaarSupportStatus =
  | 'interface_active'
  | 'reference_verifiee'
  | 'integration_prevue';

export interface WorldScriptSystem {
  id: string;
  nameFr: string;
  specimen: string;
  dir: 'ltr' | 'rtl';
  originFr: string;
  languagesExampleFr: string;
}

export interface LivingLanguageEntry {
  id: string;
  nameFr: string;
  nativeName: string;
  iso639_3: string;
  region: LanguageWorldRegion;
  familyFr: string;
  countriesFr: string;
  scriptNameFr: string;
  scriptSpecimen: string;
  dir: 'ltr' | 'rtl';
  vitality: VitalityStatus;
  pulaarSupport: PulaarSupportStatus;
  verifiedGreeting?: {
    phrase: string;
    meaningFr: string;
    authenticity: 'locuteur_natif' | 'reference_verifiee';
  };
  historyAndHeritageFr: string;
  preservationNoteFr: string;
  sourceLabel: string;
}

export const WORLD_SCRIPTS: WorldScriptSystem[] = [
  {
    id: 'adlam',
    nameFr: 'Adlam (Pulaar / Fulfulde)',
    specimen: '𞤆𞤵𞤤𞤢𞥄𞤪',
    dir: 'rtl',
    originFr: 'Créé en Guinée en 1989 par les frères Ibrahima et Abdoulaye Barry pour écrire le pulaar/fulfulde.',
    languagesExampleFr: 'Pulaar, Pular, Fulfulde',
  },
  {
    id: 'latin',
    nameFr: 'Alphabet latin (et latin africain étendu)',
    specimen: 'Pulaar · Ɓ Ɗ Ƴ Ŋ Ñ',
    dir: 'ltr',
    originFr: 'Système alphabétique étendu par l’Alphabet africain de référence (Niamey, 1978).',
    languagesExampleFr: 'Pulaar, Français, Wolof, Swahili, Quechua, Basque',
  },
  {
    id: 'arabe',
    nameFr: 'Alphabet arabe (et Ajami)',
    specimen: 'العربية',
    dir: 'rtl',
    originFr: 'Écriture sémitique lue de droite à gauche ; également adaptée en Ajami en Afrique de l’Ouest.',
    languagesExampleFr: 'Arabe, Pulaar Ajami, Hausa Ajami, Persan, Ourdou',
  },
  {
    id: 'tifinagh',
    nameFr: 'Tifinagh',
    specimen: 'ⵜⴰⵎⴰⵣⵉⵖⵜ',
    dir: 'ltr',
    originFr: 'Écriture ancestrale issue du libyque, utilisée en Afrique du Nord et au Sahara.',
    languagesExampleFr: 'Tamazight, Touareg (Tamasheq)',
  },
  {
    id: 'geez',
    nameFr: 'Écriture éthiopienne (Ge’ez / Fidel)',
    specimen: 'አማርኛ',
    dir: 'ltr',
    originFr: 'Syllabaire alphabétique (abugida) historique de la Corne de l’Afrique.',
    languagesExampleFr: 'Amharique, Tigrigna, Guèze',
  },
  {
    id: 'grec',
    nameFr: 'Alphabet grec',
    specimen: 'Ελληνικά',
    dir: 'ltr',
    originFr: 'Un des plus anciens alphabets continûment utilisés en Méditerranée.',
    languagesExampleFr: 'Grec moderne et ancien',
  },
  {
    id: 'cyrillique',
    nameFr: 'Alphabet cyrillique',
    specimen: 'Русский',
    dir: 'ltr',
    originFr: 'Créé au IXe–Xe siècle, utilisé en Europe de l’Est et en Asie centrale.',
    languagesExampleFr: 'Russe, Ukrainien, Bulgare, Kazakh, Mongol',
  },
  {
    id: 'hebreu',
    nameFr: 'Alphabet hébreu',
    specimen: 'עברית',
    dir: 'rtl',
    originFr: 'Écriture sémitique lue de droite à gauche.',
    languagesExampleFr: 'Hébreu, Yiddish, Judéo-espagnol',
  },
  {
    id: 'devanagari',
    nameFr: 'Devanagari',
    specimen: 'हिन्दी',
    dir: 'ltr',
    originFr: 'Abugida majeur d’Asie du Sud reconnaissable à sa ligne supérieure continue.',
    languagesExampleFr: 'Hindi, Marathi, Népalais, Sanskrit',
  },
  {
    id: 'chinois',
    nameFr: 'Caractères chinois (Hanzi)',
    specimen: '中文',
    dir: 'ltr',
    originFr: 'Système logographique millénaire d’Asie de l’Est.',
    languagesExampleFr: 'Mandarin, Cantonais, Wu',
  },
  {
    id: 'japonais',
    nameFr: 'Écriture japonaise (Kanji, Hiragana, Katakana)',
    specimen: '日本語',
    dir: 'ltr',
    originFr: 'Système combinant caractères logographiques et syllabaires phonétiques.',
    languagesExampleFr: 'Japonais',
  },
  {
    id: 'coreen',
    nameFr: 'Hangeul (Coréen)',
    specimen: '한국어',
    dir: 'ltr',
    originFr: 'Alphabet phonétique créé au XVe siècle sous le roi Sejong pour l’accès universel à la lecture.',
    languagesExampleFr: 'Coréen',
  },
];

export const LIVING_LANGUAGES: LivingLanguageEntry[] = [
  // AFRIQUE
  {
    id: 'pulaar-fulfulde',
    nameFr: 'Pulaar / Fulfulde',
    nativeName: 'Pulaar · 𞤆𞤵𞤤𞤢𞥄𞤪',
    iso639_3: 'ful',
    region: 'afrique',
    familyFr: 'Nigéro-congolaise (Atlantique)',
    countriesFr: 'Sénégal, Mauritanie, Guinée, Mali, Gambie, Niger, Burkina Faso, Cameroun, Nigeria, Tchad, Bénin, Guinée-Bissau',
    scriptNameFr: 'Latin africain (ɓ, ɗ, ƴ, ŋ, ñ), Adlam, Ajami',
    scriptSpecimen: 'Jam tan · 𞤔𞤢𞤥 𞤼𞤢𞤲',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: 'Jam waali / A jaaraama',
      meaningFr: 'Bonjour (litt. as-tu passé la nuit en paix ?) / Merci',
      authenticity: 'locuteur_natif',
    },
    historyAndHeritageFr:
      'Cœur vivant de l’application Pulaagu. Langue à classes nominales remarquable, porteuse d’une immense littérature orale (tiindi, proverbes, poésie pastorale, récits du Fuuta Tooro, du Fouta-Djalon, du Macina et de l’Adamaoua).',
    preservationNoteFr:
      'Toutes les variantes régionales sont honorées avec la même dignité, avec corpus collaboratif de locuteurs natifs.',
    sourceLabel: 'Corpus Pulaagu & Ethnologue / ISO 639-3',
  },
  {
    id: 'wolof',
    nameFr: 'Wolof',
    nativeName: 'Wolof',
    iso639_3: 'wol',
    region: 'afrique',
    familyFr: 'Nigéro-congolaise (Atlantique)',
    countriesFr: 'Sénégal, Gambie, Mauritanie',
    scriptNameFr: 'Latin (et Wolofal / Ajami)',
    scriptSpecimen: 'Nanga def',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'Nanga def ? — Mangi fi rekk',
      meaningFr: 'Comment vas-tu ? — Je suis là (ça va bien)',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue majeure du Sénégal, proche voisine et compagne culturelle du pulaar dans les villes, les villages et la tradition de la teranga.',
    preservationNoteFr: 'Intégration progressive prévue avec validation par locuteurs natifs.',
    sourceLabel: 'ISO 639-3 / UNESCO',
  },
  {
    id: 'bambara',
    nameFr: 'Bambara / Bamanankan',
    nativeName: 'Bamanankan',
    iso639_3: 'bam',
    region: 'afrique',
    familyFr: 'Mandé (Mandingue)',
    countriesFr: 'Mali, Sénégal oriental, Burkina Faso, Côte d’Ivoire',
    scriptNameFr: 'Latin et N’ko',
    scriptSpecimen: 'I ni ce',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'I ni sɔgɔma',
      meaningFr: 'Bonjour (le matin)',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue héritière de la grande tradition orale mandingue et de l’épopée de Soundiata Keïta.',
    preservationNoteFr: 'Ouverte aux contributions volontaires de locuteurs natifs.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'swahili',
    nameFr: 'Swahili (Kiswahili)',
    nativeName: 'Kiswahili',
    iso639_3: 'swa',
    region: 'afrique',
    familyFr: 'Nigéro-congolaise (Bantoue)',
    countriesFr: 'Tanzanie, Kenya, Ouganda, RDC, Rwanda, Burundi, Mozambique',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Habari yako',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'Jambo / Habari',
      meaningFr: 'Bonjour / Quelles nouvelles ?',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue véhiculaire majeure d’Afrique de l’Est et langue de travail de l’Union africaine, célébrée chaque 7 juillet par l’UNESCO.',
    preservationNoteFr: 'Intégration d’interface prévue dans les prochaines étapes.',
    sourceLabel: 'UNESCO / Union africaine',
  },
  {
    id: 'amharique',
    nameFr: 'Amharique',
    nativeName: 'አማርኛ',
    iso639_3: 'amh',
    region: 'afrique',
    familyFr: 'Afro-asiatique (Sémitique)',
    countriesFr: 'Éthiopie',
    scriptNameFr: 'Écriture éthiopienne (Ge’ez / Fidel)',
    scriptSpecimen: 'ሰላም',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'ሰላም (Selam)',
      meaningFr: 'Paix / Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue d’une tradition écrite et manuscrite millénaire en écriture éthiopienne Fidel.',
    preservationNoteFr: 'Support Unicode Ge’ez pris en charge dans l’affichage.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'tamazight',
    nameFr: 'Tamazight (Langues amazighes)',
    nativeName: 'ⵜⴰⵎⴰⵣⵉⵖⵜ',
    iso639_3: 'zgh',
    region: 'afrique',
    familyFr: 'Afro-asiatique (Amazighe / Berbère)',
    countriesFr: 'Maroc, Algérie, Tunisie, Libye, Mali, Niger, Mauritanie',
    scriptNameFr: 'Tifinagh, Latin, Arabe',
    scriptSpecimen: 'ⴰⵣⵓⵍ',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'ⴰⵣⵓⵍ (Azul)',
      meaningFr: 'Bonjour / Salut',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langues millénaires d’Afrique du Nord et du Sahara, dont l’écriture Tifinagh traverse les siècles.',
    preservationNoteFr: 'Plusieurs variantes amazighes sont classées vulnérables par l’UNESCO et méritent une documentation active.',
    sourceLabel: 'UNESCO / ISO 639-3',
  },
  {
    id: 'soninke',
    nameFr: 'Soninké',
    nativeName: 'Sooninkanxanne',
    iso639_3: 'snk',
    region: 'afrique',
    familyFr: 'Mandé',
    countriesFr: 'Mali, Sénégal, Mauritanie, Gambie, Guinée-Bissau',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'An moho',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue historique de l’Empire du Ghana (Wagadou), profondément liée à la vallée du fleuve Sénégal et à la région de Tambacounda.',
    preservationNoteFr: 'Appels à locuteurs natifs ouverts pour valider proverbes et salutations.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'serere',
    nameFr: 'Sérère (Seereer)',
    nativeName: 'Seereer',
    iso639_3: 'srr',
    region: 'afrique',
    familyFr: 'Nigéro-congolaise (Atlantique)',
    countriesFr: 'Sénégal, Gambie',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Seereer',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue sœur du pulaar dans la famille atlantique, liée historiquement aux royaumes du Sine et du Saloum (région de Kaolack).',
    preservationNoteFr: 'Partenariat communautaire souhaité avec des locuteurs natifs du Sine-Saloum.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'hausa',
    nameFr: 'Hausa (Haoussa)',
    nativeName: 'Harshen Hausa',
    iso639_3: 'hau',
    region: 'afrique',
    familyFr: 'Afro-asiatique (Tchadique)',
    countriesFr: 'Nigeria, Niger, Ghana, Cameroun, Tchad, Bénin',
    scriptNameFr: 'Latin (Boko) et Arabe (Ajami)',
    scriptSpecimen: 'Sannu',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    verifiedGreeting: {
      phrase: 'Sannu',
      meaningFr: 'Bonjour / Salutations',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Grande langue d’échanges d’Afrique de l’Ouest et centrale, étroitement entrelacée à l’histoire du Fulfulde au Niger, au Nigeria et au Cameroun.',
    preservationNoteFr: 'Intégration multilingue prévue.',
    sourceLabel: 'ISO 639-3',
  },

  // EUROPE
  {
    id: 'francais',
    nameFr: 'Français',
    nativeName: 'Français',
    iso639_3: 'fra',
    region: 'europe',
    familyFr: 'Indo-européenne (Romane)',
    countriesFr: 'France, Sénégal, Afrique francophone, Belgique, Suisse, Canada, Haïti, Océanie',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Bienvenue',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: 'Bonjour, bienvenue',
      meaningFr: 'Salutation d’accueil',
      authenticity: 'locuteur_natif',
    },
    historyAndHeritageFr:
      'Langue de passerelle et de partage parlée sur les cinq continents, notamment dans toute la francophonie africaine.',
    preservationNoteFr: 'Interface complète active avec voix française naturelle améliorée.',
    sourceLabel: 'OIF / ISO 639-3',
  },
  {
    id: 'anglais',
    nameFr: 'Anglais',
    nativeName: 'English',
    iso639_3: 'eng',
    region: 'europe',
    familyFr: 'Indo-européenne (Germanique)',
    countriesFr: 'Royaume-Uni, Gambie, Nigeria, Ghana, Kenya, Afrique du Sud, Amérique du Nord, Océanie',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Welcome',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: 'Hello, welcome',
      meaningFr: 'Bonjour, bienvenue',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Langue internationale reliant de nombreux pays africains et la diaspora mondiale.',
    preservationNoteFr: 'Interface active dans Pulaagu.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'russe',
    nameFr: 'Russe',
    nativeName: 'Русский',
    iso639_3: 'rus',
    region: 'europe',
    familyFr: 'Indo-européenne (Slave)',
    countriesFr: 'Russie, Europe de l’Est, Asie centrale',
    scriptNameFr: 'Cyrillique',
    scriptSpecimen: 'Здравствуйте',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: 'Здравствуйте',
      meaningFr: 'Bonjour (formel)',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Langue majeure écrite en alphabet cyrillique.',
    preservationNoteFr: 'Interface active dans Pulaagu.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'grec',
    nameFr: 'Grec',
    nativeName: 'Ελληνικά',
    iso639_3: 'ell',
    region: 'europe',
    familyFr: 'Indo-européenne (Hellénique)',
    countriesFr: 'Grèce, Chypre',
    scriptNameFr: 'Alphabet grec',
    scriptSpecimen: 'Καλημέρα',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'Καλημέρα (Kaliméra)',
      meaningFr: 'Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Langue portant plus de trois millénaires d’histoire écrite en Méditerranée.',
    preservationNoteFr: 'Écriture grecque prise en charge ; traduction complète à venir.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'basque',
    nameFr: 'Basque (Euskara)',
    nativeName: 'Euskara',
    iso639_3: 'eus',
    region: 'europe',
    familyFr: 'Langue isolée (pré-indo-européenne)',
    countriesFr: 'Pays basque (Espagne, France)',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Kaixo',
    dir: 'ltr',
    vitality: 'vulnerable',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'Kaixo / Egun on',
      meaningFr: 'Salut / Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue isolée unique en Europe occidentale, exemple inspirant de revitalisation linguistique par ses communautés.',
    preservationNoteFr: 'Classée vulnérable par l’Atlas UNESCO des langues en danger.',
    sourceLabel: 'UNESCO Atlas',
  },

  // MONDE ARABE & SÉMITIQUE
  {
    id: 'arabe',
    nameFr: 'Arabe',
    nativeName: 'العربية',
    iso639_3: 'ara',
    region: 'monde_arabe_semitique',
    familyFr: 'Afro-asiatique (Sémitique)',
    countriesFr: 'Afrique du Nord, Mauritanie, Moyen-Orient, Tchad, Comores',
    scriptNameFr: 'Alphabet arabe',
    scriptSpecimen: 'السلام عليكم',
    dir: 'rtl',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: 'السلام عليكم',
      meaningFr: 'Que la paix soit sur vous',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue d’une immense tradition scientifique, poétique et philosophique, historiquement reliée au Sahel et aux manuscrits de Tombouctou et de Chinguetti.',
    preservationNoteFr: 'Interface RTL complète active dans Pulaagu.',
    sourceLabel: 'ISO 639-3 / UNESCO',
  },
  {
    id: 'hebreu',
    nameFr: 'Hébreu',
    nativeName: 'עברית',
    iso639_3: 'heb',
    region: 'monde_arabe_semitique',
    familyFr: 'Afro-asiatique (Sémitique)',
    countriesFr: 'Israël et communautés dans le monde',
    scriptNameFr: 'Alphabet hébreu',
    scriptSpecimen: 'שלום',
    dir: 'rtl',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'שלום (Shalom)',
      meaningFr: 'Paix / Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Exemple historique majeur de langue antique redevenue langue quotidienne parlée.',
    preservationNoteFr: 'Affichage RTL pris en charge.',
    sourceLabel: 'ISO 639-3',
  },

  // ASIE
  {
    id: 'chinois-mandarin',
    nameFr: 'Chinois (Mandarin)',
    nativeName: '中文',
    iso639_3: 'cmn',
    region: 'asie',
    familyFr: 'Sino-tibétaine',
    countriesFr: 'Chine, Taïwan, Singapour, diaspora mondiale',
    scriptNameFr: 'Caractères chinois (Hanzi)',
    scriptSpecimen: '你好',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    verifiedGreeting: {
      phrase: '你好 (Nǐ hǎo)',
      meaningFr: 'Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'L’une des plus anciennes traditions littéraires et philosophiques continues au monde.',
    preservationNoteFr: 'Interface active dans Pulaagu.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'hindi',
    nameFr: 'Hindi',
    nativeName: 'हिन्दी',
    iso639_3: 'hin',
    region: 'asie',
    familyFr: 'Indo-européenne (Indo-aryenne)',
    countriesFr: 'Inde, Fidji, diaspora sud-asiatique',
    scriptNameFr: 'Devanagari',
    scriptSpecimen: 'नमस्ते',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'नमस्ते (Namaste)',
      meaningFr: 'Bonjour / Salutation respectueuse',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Langue majeure d’Asie du Sud écrite en Devanagari.',
    preservationNoteFr: 'Affichage Devanagari pris en charge ; traduction complète prévue.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'japonais',
    nameFr: 'Japonais',
    nativeName: '日本語',
    iso639_3: 'jpn',
    region: 'asie',
    familyFr: 'Japonique',
    countriesFr: 'Japon',
    scriptNameFr: 'Kanji, Hiragana, Katakana',
    scriptSpecimen: 'こんにちは',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'こんにちは (Konnichiwa)',
      meaningFr: 'Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Langue d’une riche tradition artistique, poétique et artisanale.',
    preservationNoteFr: 'Affichage Unicode complet pris en charge.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'coreen',
    nameFr: 'Coréen',
    nativeName: '한국어',
    iso639_3: 'kor',
    region: 'asie',
    familyFr: 'Coréanique',
    countriesFr: 'Corée du Sud, Corée du Nord',
    scriptNameFr: 'Hangeul',
    scriptSpecimen: '안녕하세요',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: '안녕하세요 (Annyeonghaseyo)',
      meaningFr: 'Bonjour',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr: 'Écrite en Hangeul, alphabet conçu pour permettre à tout citoyen d’apprendre à lire facilement.',
    preservationNoteFr: 'Affichage Hangeul pris en charge.',
    sourceLabel: 'ISO 639-3',
  },

  // AMÉRIQUES & AUTOCHTONES
  {
    id: 'quechua',
    nameFr: 'Quechua (Runasimi)',
    nativeName: 'Runasimi',
    iso639_3: 'que',
    region: 'ameriques_autochtones',
    familyFr: 'Quechua',
    countriesFr: 'Pérou, Bolivie, Équateur, Colombie, Argentine',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Allillanchu',
    dir: 'ltr',
    vitality: 'vulnerable',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'Allillanchu',
      meaningFr: 'Comment vas-tu ? (vas-tu bien ?)',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue des peuples des Andes et de l’ancien Empire inca, signifiant littéralement « la langue des êtres humains ».',
    preservationNoteFr: 'Plusieurs variétés régionales du quechua sont vulnérables selon l’UNESCO.',
    sourceLabel: 'UNESCO Atlas',
  },
  {
    id: 'inuktitut',
    nameFr: 'Inuktitut',
    nativeName: 'ᐃᓄᒃᑎᑐᑦ',
    iso639_3: 'iku',
    region: 'ameriques_autochtones',
    familyFr: 'Eskimo-aléoute',
    countriesFr: 'Canada (Nunavut, Nunavik)',
    scriptNameFr: 'Syllabaire inuktitut et Latin',
    scriptSpecimen: 'ᐃᓄᒃᑎᑐᑦ',
    dir: 'ltr',
    vitality: 'vulnerable',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue autochtone de l’Arctique canadien, porteuse d’un savoir exceptionnel sur la neige, la mer et les saisons polaires.',
    preservationNoteFr: 'Appel aux locuteurs natifs pour toute traduction future.',
    sourceLabel: 'UNESCO Atlas',
  },

  // OCÉANIE
  {
    id: 'maori',
    nameFr: 'Māori (Te Reo Māori)',
    nativeName: 'Te Reo Māori',
    iso639_3: 'mri',
    region: 'oceanie',
    familyFr: 'Austronésienne (Polynésienne)',
    countriesFr: 'Nouvelle-Zélande (Aotearoa)',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Kia ora',
    dir: 'ltr',
    vitality: 'vulnerable',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'Kia ora',
      meaningFr: 'Bonjour / Bonne santé / Merci',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue polynésienne d’Aotearoa, célèbre pour sa transmission orale, sa sculpture sur bois et ses programmes de revitalisation.',
    preservationNoteFr: 'Classée vulnérable par l’UNESCO ; revitalisée activement par la communauté māori.',
    sourceLabel: 'UNESCO Atlas',
  },

  // CRÉOLES
  {
    id: 'creole-haitien',
    nameFr: 'Créole haïtien (Kreyòl ayisyen)',
    nativeName: 'Kreyòl ayisyen',
    iso639_3: 'hat',
    region: 'creoles',
    familyFr: 'Créole à base lexicale française et apports ouest-africains',
    countriesFr: 'Haïti et diaspora',
    scriptNameFr: 'Latin',
    scriptSpecimen: 'Bonjou',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    verifiedGreeting: {
      phrase: 'Bonjou · Mèsi anpil',
      meaningFr: 'Bonjour · Merci beaucoup',
      authenticity: 'reference_verifiee',
    },
    historyAndHeritageFr:
      'Langue officielle d’Haïti, pont historique vivant entre les langues d’Afrique de l’Ouest et le français.',
    preservationNoteFr: 'Intégration prévue avec validation par locuteurs natifs.',
    sourceLabel: 'ISO 639-3',
  },
  {
    id: 'kabuverdianu',
    nameFr: 'Créole capverdien (Kabuverdianu)',
    nativeName: 'Kabuverdianu',
    iso639_3: 'kea',
    region: 'creoles',
    familyFr: 'Créole à base lexicale portugaise et apports ouest-africains',
    countriesFr: 'Cap-Vert, Sénégal, Europe, Amériques',
    scriptNameFr: 'Latin (ALUPEC)',
    scriptSpecimen: 'Bon dia',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue de l’archipel du Cap-Vert, riche en poésie musicale (morna) et proche voisine du Sénégal.',
    preservationNoteFr: 'Ouverte aux contributions volontaires.',
    sourceLabel: 'ISO 639-3',
  },

  // LANGUES MENACÉES & ORALES (Attention particulière §67)
  {
    id: 'oniyan-bassari',
    nameFr: 'Oniyan (Bassari)',
    nativeName: 'Oniyan',
    iso639_3: 'bsc',
    region: 'menacees_orales',
    familyFr: 'Nigéro-congolaise (Atlantique — Tenda)',
    countriesFr: 'Sénégal oriental (Kédougou, région de Tambacounda historique), Guinée',
    scriptNameFr: 'Tradition orale & orthographe latine nationale',
    scriptSpecimen: 'Oniyan',
    dir: 'ltr',
    vitality: 'en_danger',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue des communautés bassari du Sénégal oriental et de Guinée, porteuse de traditions agraires, musicales et écologiques inscrites au patrimoine mondial de l’UNESCO (Pays bassari).',
    preservationNoteFr:
      'Langue minoritaire à transmission principalement orale. Pulaagu n’invente aucun mot : les expressions ne seront publiées qu’après enregistrement et validation par des locuteurs natifs.',
    sourceLabel: 'UNESCO Atlas & Patrimoine mondial',
  },
  {
    id: 'bainouk-nyun',
    nameFr: 'Baïnouk (Guñaamolo / Nyun)',
    nativeName: 'Guñaamolo',
    iso639_3: 'bcz',
    region: 'menacees_orales',
    familyFr: 'Nigéro-congolaise (Atlantique)',
    countriesFr: 'Sénégal (Casamance), Gambie, Guinée-Bissau',
    scriptNameFr: 'Tradition orale & latin',
    scriptSpecimen: 'Guñaamolo',
    dir: 'ltr',
    vitality: 'en_danger',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'L’une des plus anciennes langues attestées de la région de Casamance et de Gambie, gardienne d’une mémoire historique précieuse.',
    preservationNoteFr:
      'Classée en danger par l’UNESCO. Espace prêt à accueillir des collectes volontaires de locuteurs natifs.',
    sourceLabel: 'UNESCO Atlas',
  },
  {
    id: 'ainou',
    nameFr: 'Aïnou',
    nativeName: 'Aynu itak',
    iso639_3: 'ain',
    region: 'menacees_orales',
    familyFr: 'Langue isolée',
    countriesFr: 'Japon (Hokkaidō)',
    scriptNameFr: 'Tradition orale (transcrite en Katakana / Latin)',
    scriptSpecimen: 'アイヌ・イタㇰ',
    dir: 'ltr',
    vitality: 'critiquement_en_danger',
    pulaarSupport: 'integration_prevue',
    historyAndHeritageFr:
      'Langue autochtone du nord du Japon, transmise par des récits épiques chantés (yukar) dédiés à la nature.',
    preservationNoteFr:
      'Classée en situation critique par l’UNESCO ; sa mémoire rappelle l’urgence de protéger les langues orales partout dans le monde.',
    sourceLabel: 'UNESCO Atlas',
  },

  // LANGUES DES SIGNES (§67 — Ne jamais inventer de traduction gestuelle)
  {
    id: 'lsf',
    nameFr: 'Langue des Signes Française (LSF)',
    nativeName: 'LSF',
    iso639_3: 'fsl',
    region: 'langues_des_signes',
    familyFr: 'Langue visuelle-gestuelle à part entière',
    countriesFr: 'France, Suisse romande, communautés francophones',
    scriptNameFr: 'Langue gestuelle (vidéos & descriptions validées)',
    scriptSpecimen: 'LSF · Visuelle',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'interface_active',
    historyAndHeritageFr:
      'Langue naturelle complète dotée de sa propre grammaire spatiale et faciale. Déjà reliée à l’espace Accessibilité gratuit de Pulaagu.',
    preservationNoteFr:
      'Pulaagu respecte l’authenticité de chaque signe : aucun geste n’est inventé automatiquement.',
    sourceLabel: 'Espace Accessibilité Pulaagu / ISO 639-3',
  },
  {
    id: 'lss-senegal',
    nameFr: 'Langue des Signes Sénégalaise (LSS) & Langues des signes africaines',
    nativeName: 'LSS · Signes d’Afrique',
    iso639_3: 'sfs',
    region: 'langues_des_signes',
    familyFr: 'Langues visuelles-gestuelles africaines',
    countriesFr: 'Sénégal, Mali, Guinée, Ghana (Adamorobe), Afrique de l’Ouest et centrale',
    scriptNameFr: 'Langue gestuelle (vidéos natives requises)',
    scriptSpecimen: 'LSS · Afrique',
    dir: 'ltr',
    vitality: 'vivante',
    pulaarSupport: 'reference_verifiee',
    historyAndHeritageFr:
      'L’Afrique possède une grande diversité de langues des signes, dont la LSS au Sénégal et des langues des signes villageoises historiques comme celle d’Adamorobe au Ghana.',
    preservationNoteFr:
      'Les signes spécifiques doivent impérativement être filmés et validés par des signeurs sourds natifs.',
    sourceLabel: 'Espace Accessibilité Pulaagu / Communautés sourdes d’Afrique',
  },
];

export const LANGUAGE_REGION_LABELS: Record<LanguageWorldRegion, string> = {
  afrique: 'Langues africaines',
  europe: 'Langues européennes',
  asie: 'Langues asiatiques',
  monde_arabe_semitique: 'Langues arabes & sémitiques',
  ameriques_autochtones: 'Amériques & autochtones',
  oceanie: 'Océanie',
  creoles: 'Langues créoles',
  menacees_orales: 'Menacées & orales',
  langues_des_signes: 'Langues des signes',
};

export const VITALITY_LABELS: Record<VitalityStatus, string> = {
  vivante: 'Vivante',
  vulnerable: 'Vulnérable (UNESCO)',
  en_danger: 'En danger (UNESCO)',
  serieusement_en_danger: 'Sérieusement en danger (UNESCO)',
  critiquement_en_danger: 'Critiquement en danger (UNESCO)',
};
