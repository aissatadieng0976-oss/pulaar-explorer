import type { UILanguage } from '../types/pulaar';

export interface PulaarColorItem {
  id: string;
  pulaar: string;
  phonetic: string;
  hex: string;
  textOnSwatch: 'light' | 'dark';
  pattern: 'solid' | 'dots' | 'stripes' | 'waves' | 'grid' | 'diagonal';
  names: Record<UILanguage, string>;
  examplePulaar: string;
  exampleFr: string;
  exampleEn: string;
  variantNoteFr: string;
  variantNoteEn: string;
}

export interface PulaarNumberItem {
  id: string;
  value: number;
  pulaar: string;
  phonetic: string;
  visualDots: number; // capped visual representation for 0..10, grouped blocks for >10
  names: Record<UILanguage, string>;
  examplePulaar: string;
  exampleFr: string;
  exampleEn: string;
  examples?: Record<UILanguage, string>;
  variantNoteFr?: string;
}

export type PlantSvgKey =
  | 'baobab'
  | 'jujube'
  | 'desert_date'
  | 'millet'
  | 'rice'
  | 'cowpea'
  | 'peanut'
  | 'shea';

export interface PulaarPlantItem {
  id: string;
  svgKey: PlantSvgKey;
  pulaar: string;
  phonetic: string;
  scientificName: string;
  names: Record<UILanguage, string>;
  culturalNoteFr: string;
  culturalNoteFf: string;
  culturalNoteEn: string;
  variantNoteFr: string;
}

/**
 * Couleurs Pulaar attestées (classe nominale neutre -jum / -ɗum).
 * Note linguistique : en Pulaar, l'adjectif de couleur s'accorde avec la classe nominale du nom qualifié.
 */
export const PULAAR_COLORS: PulaarColorItem[] = [
  {
    id: 'col-white',
    pulaar: 'Daneejum',
    phonetic: 'da-néé-djoum',
    hex: '#FAF7F0',
    textOnSwatch: 'dark',
    pattern: 'solid',
    names: {
      fr: 'Blanc',
      ff: 'Daneejum',
      en: 'White',
      ar: 'أبيض',
      zh: '白色',
      ru: 'Белый',
    },
    examplePulaar: 'Kosam daneejam.',
    exampleFr: 'Du lait blanc.',
    exampleEn: 'White milk.',
    variantNoteFr: 'Racine « ran- / dan- » partagée dans toutes les variantes (ex. comci daneeji : vêtements blancs).',
    variantNoteEn: 'Root "ran- / dan-" shared across all variants; suffix agrees with noun class.',
  },
  {
    id: 'col-black',
    pulaar: 'Ɓaleejum',
    phonetic: 'ɓa-léé-djoum (b implosif)',
    hex: '#182420',
    textOnSwatch: 'light',
    pattern: 'dots',
    names: {
      fr: 'Noir / Foncé',
      ff: 'Ɓaleejum',
      en: 'Black / Dark',
      ar: 'أسود',
      zh: '黑色',
      ru: 'Чёрный',
    },
    examplePulaar: 'Jamma ɓaleejo.',
    exampleFr: 'Une nuit sombre.',
    exampleEn: 'A dark night.',
    variantNoteFr: 'S’écrit toujours avec le « ɓ » implosif (ɓaleejum, ɓaleejo, ɓaleeri).',
    variantNoteEn: 'Always spelled with implosive "ɓ" (ɓaleejum, ɓaleejo, ɓaleeri).',
  },
  {
    id: 'col-red',
    pulaar: 'Boɗeejum',
    phonetic: 'bo-ɗéé-djoum (d implosif)',
    hex: '#9E2A2B',
    textOnSwatch: 'light',
    pattern: 'stripes',
    names: {
      fr: 'Rouge / Ocre',
      ff: 'Boɗeejum',
      en: 'Red / Ochre',
      ar: 'أحمر',
      zh: '红色',
      ru: 'Красный',
    },
    examplePulaar: 'Leydi boɗeeri.',
    exampleFr: 'Une terre rouge (latérite).',
    exampleEn: 'Red earth.',
    variantNoteFr: 'S’écrit avec « ɗ » implosif (racine woɗ- / boɗ-). Englobe aussi le rouge-ocre.',
    variantNoteEn: 'Spelled with implosive "ɗ" (root woɗ- / boɗ-). Covers red and warm ochre shades.',
  },
  {
    id: 'col-green',
    pulaar: 'Haako-haako',
    phonetic: 'haa-ko haa-ko',
    hex: '#1D6852',
    textOnSwatch: 'light',
    pattern: 'waves',
    names: {
      fr: 'Vert (couleur feuille)',
      ff: 'Haako-haako',
      en: 'Green (leaf-colored)',
      ar: 'أخضر',
      zh: '绿色',
      ru: 'Зелёный',
    },
    examplePulaar: 'Leɗɗe ina njogii noone haako-haako.',
    exampleFr: 'Les arbres ont la couleur verte des feuilles.',
    exampleEn: 'The trees have the green color of leaves.',
    variantNoteFr: 'Littéralement « feuille-feuille » (haako = feuille). Forme attestée couramment au Fuuta Tooro et au Sahel.',
    variantNoteEn: 'Literally "leaf-leaf" (haako = leaf). Widely attested in Fuuta Tooro and Sahelian varieties.',
  },
  {
    id: 'col-yellow',
    pulaar: 'Oolɗum',
    phonetic: 'ool-ɗoum',
    hex: '#D4B059',
    textOnSwatch: 'dark',
    pattern: 'diagonal',
    names: {
      fr: 'Jaune',
      ff: 'Oolɗum',
      en: 'Yellow',
      ar: 'أصفر',
      zh: '黄色',
      ru: 'Жёлтый',
    },
    examplePulaar: 'Naange ina jalba noone oolɗum.',
    exampleFr: 'Le soleil brille d’une teinte jaune.',
    exampleEn: 'The sun shines with a yellow hue.',
    variantNoteFr: 'Racine « ool- » (jaune). Selon les régions, on rencontre aussi des périphrases liées au beurre ou au safran.',
    variantNoteEn: 'Root "ool-" (yellow). Regional descriptive expressions also exist.',
  },
  {
    id: 'col-blue',
    pulaar: 'Bula / Ɓulɗum',
    phonetic: 'bou-la / ɓoul-ɗoum',
    hex: '#1E4E79',
    textOnSwatch: 'light',
    pattern: 'grid',
    names: {
      fr: 'Bleu / Indigo',
      ff: 'Bula / Ɓulɗum',
      en: 'Blue / Indigo',
      ar: 'أزرق',
      zh: '蓝色',
      ru: 'Синий',
    },
    examplePulaar: 'Kammu ina laaɓi, ina waɗi noone bula.',
    exampleFr: 'Le ciel est clair, d’une couleur bleue.',
    exampleEn: 'The sky is clear and blue.',
    variantNoteFr: '« Bula » (indigo / bleu) est très répandu en Afrique de l’Ouest ; la teinte indigo traditionnelle est aussi nommée « bagi » selon le tissu.',
    variantNoteEn: '"Bula" (blue/indigo) is widely used across West Africa.',
  },
  {
    id: 'col-grey',
    pulaar: 'Puri / Furɗum',
    phonetic: 'pou-ri / four-ɗoum',
    hex: '#6B7A74',
    textOnSwatch: 'light',
    pattern: 'dots',
    names: {
      fr: 'Gris / Cendré',
      ff: 'Puri / Furɗum',
      en: 'Grey / Ash',
      ar: 'رمادي',
      zh: '灰色',
      ru: 'Серый',
    },
    examplePulaar: 'Duule puri.',
    exampleFr: 'Des nuages gris.',
    exampleEn: 'Grey clouds.',
    variantNoteFr: 'Racine « fur- / pur- » (gris, poussiéreux, couleur de cendre), très ancienne dans le lexique pastoral.',
    variantNoteEn: 'Root "fur- / pur-" (grey/ash), a classical pastoral term.',
  },
  {
    id: 'col-golden',
    pulaar: 'Sayeejum',
    phonetic: 'sa-yéé-djoum',
    hex: '#B87D2B',
    textOnSwatch: 'light',
    pattern: 'diagonal',
    names: {
      fr: 'Doré / Fauve',
      ff: 'Sayeejum',
      en: 'Golden / Tawny',
      ar: 'ذهبي',
      zh: '金黄色',
      ru: 'Золотистый',
    },
    examplePulaar: 'Nagge saye.',
    exampleFr: 'Une vache à robe fauve dorée.',
    exampleEn: 'A golden-tawny cow.',
    variantNoteFr: 'Racine « say- » issue du riche vocabulaire pastoral peul décrivant les nuances dorées et fauves.',
    variantNoteEn: 'Root "say-" from traditional Fulani pastoral vocabulary for golden/tawny hues.',
  },
];

/**
 * Chiffres et nombres Pulaar authentiques (système quinaire / décimal).
 */
export const PULAAR_NUMBERS: PulaarNumberItem[] = [
  {
    id: 'num-1',
    value: 1,
    pulaar: 'Go’o',
    phonetic: 'go-o',
    visualDots: 1,
    names: { fr: 'Un', ff: 'Go’o', en: 'One', ar: 'واحد', zh: '一', ru: 'Один' },
    examplePulaar: 'Deftere wootere (1).',
    exampleFr: 'Un livre.',
    exampleEn: 'One book.',
    variantNoteFr: 'Se prononce « goo » ou « go’o » ; s’accorde selon la classe du nom (gooto, wootere, ngootun).',
  },
  {
    id: 'num-2',
    value: 2,
    pulaar: 'Ɗiɗi',
    phonetic: 'ɗi-ɗi',
    visualDots: 2,
    names: { fr: 'Deux', ff: 'Ɗiɗi', en: 'Two', ar: 'اثنان', zh: '二', ru: 'Два' },
    examplePulaar: 'Yimɓe ɗiɗo.',
    exampleFr: 'Deux personnes.',
    exampleEn: 'Two people.',
  },
  {
    id: 'num-3',
    value: 3,
    pulaar: 'Tati',
    phonetic: 'ta-ti',
    visualDots: 3,
    names: { fr: 'Trois', ff: 'Tati', en: 'Three', ar: 'ثلاثة', zh: '三', ru: 'Три' },
    examplePulaar: 'Balɗe tati.',
    exampleFr: 'Trois jours.',
    exampleEn: 'Three days.',
  },
  {
    id: 'num-4',
    value: 4,
    pulaar: 'Nayi',
    phonetic: 'na-yi',
    visualDots: 4,
    names: { fr: 'Quatre', ff: 'Nayi', en: 'Four', ar: 'أربعة', zh: '四', ru: 'Четыре' },
    examplePulaar: 'Cuuɗi nayi.',
    exampleFr: 'Quatre maisons.',
    exampleEn: 'Four houses.',
  },
  {
    id: 'num-5',
    value: 5,
    pulaar: 'Joyi',
    phonetic: 'djo-yi',
    visualDots: 5,
    names: { fr: 'Cinq', ff: 'Joyi', en: 'Five', ar: 'خمسة', zh: '五', ru: 'Пять' },
    examplePulaar: 'Peɗeeli joyi.',
    exampleFr: 'Cinq doigts.',
    exampleEn: 'Five fingers.',
    variantNoteFr: 'Pivot du système : 6 à 9 se construisent à partir de « jeey / joyi » (5 + 1, 5 + 2, 5 + 3, 5 + 4).',
  },
  {
    id: 'num-6',
    value: 6,
    pulaar: 'Jeegom',
    phonetic: 'djéé-gom',
    visualDots: 6,
    names: { fr: 'Six', ff: 'Jeegom', en: 'Six', ar: 'ستة', zh: '六', ru: 'Шесть' },
    examplePulaar: 'Jeegom = 5 + 1.',
    exampleFr: 'Six (5 + 1).',
    exampleEn: 'Six (5 + 1).',
    variantNoteFr: 'Au Fouta-Djalon, on entend souvent « jeego ».',
  },
  {
    id: 'num-7',
    value: 7,
    pulaar: 'Jeeɗiɗi',
    phonetic: 'djéé-ɗi-ɗi',
    visualDots: 7,
    names: { fr: 'Sept', ff: 'Jeeɗiɗi', en: 'Seven', ar: 'سبعة', zh: '七', ru: 'Семь' },
    examplePulaar: 'Balɗe jeeɗiɗi e nder yontere.',
    exampleFr: 'Sept jours dans la semaine.',
    exampleEn: 'Seven days in a week.',
  },
  {
    id: 'num-8',
    value: 8,
    pulaar: 'Jeetati',
    phonetic: 'djéé-ta-ti',
    visualDots: 8,
    names: { fr: 'Huit', ff: 'Jeetati', en: 'Eight', ar: 'ثمانية', zh: '八', ru: 'Восемь' },
    examplePulaar: 'Jeetati = 5 + 3.',
    exampleFr: 'Huit (5 + 3).',
    exampleEn: 'Eight (5 + 3).',
  },
  {
    id: 'num-9',
    value: 9,
    pulaar: 'Jeenayi',
    phonetic: 'djéé-na-yi',
    visualDots: 9,
    names: { fr: 'Neuf', ff: 'Jeenayi', en: 'Nine', ar: 'تسعة', zh: '九', ru: 'Девять' },
    examplePulaar: 'Jeenayi = 5 + 4.',
    exampleFr: 'Neuf (5 + 4).',
    exampleEn: 'Nine (5 + 4).',
  },
  {
    id: 'num-10',
    value: 10,
    pulaar: 'Sappo',
    phonetic: 'sap-po',
    visualDots: 10,
    names: { fr: 'Dix', ff: 'Sappo', en: 'Ten', ar: 'عشرة', zh: '十', ru: 'Десять' },
    examplePulaar: 'Sappo e go’o (11).',
    exampleFr: 'Onze (dix et un).',
    exampleEn: 'Eleven (ten and one).',
  },
  {
    id: 'num-20',
    value: 20,
    pulaar: 'Noogaas',
    phonetic: 'noo-gaas',
    visualDots: 20,
    names: { fr: 'Vingt', ff: 'Noogaas', en: 'Twenty', ar: 'عشرون', zh: '二十', ru: 'Двадцать' },
    examplePulaar: 'Noogaas e joyi (25).',
    exampleFr: 'Vingt-cinq.',
    exampleEn: 'Twenty-five.',
    variantNoteFr: 'Au Fouta-Djalon, on utilise fréquemment « laso / cappanɗe ɗiɗi » ou « noogaas ».',
  },
  {
    id: 'num-100',
    value: 100,
    pulaar: 'Teemedere',
    phonetic: 'téé-mé-dé-ré',
    visualDots: 100,
    names: { fr: 'Cent', ff: 'Teemedere', en: 'One hundred', ar: 'مائة', zh: '一百', ru: 'Сто' },
    examplePulaar: 'Teemedere e sappo (110).',
    exampleFr: 'Cent dix.',
    exampleEn: 'One hundred and ten.',
  },
  {
    id: 'num-1000',
    value: 1000,
    pulaar: 'Ujunere',
    phonetic: 'ou-djou-né-ré',
    visualDots: 1000,
    names: { fr: 'Mille', ff: 'Ujunere', en: 'One thousand', ar: 'ألف', zh: '一千', ru: 'Тысяча' },
    examplePulaar: 'Ujunere e teemedere.',
    exampleFr: 'Mille cent.',
    exampleEn: 'One thousand one hundred.',
    variantNoteFr: 'Pluriel : « ujunnaaje » (milliers).',
  },
];

/**
 * Plantes, arbres et cultures emblématiques du patrimoine peul et sahélien (termes vérifiés).
 */
export const PULAAR_PLANTS: PulaarPlantItem[] = [
  {
    id: 'pl-baobab',
    svgKey: 'baobab',
    pulaar: 'Ɓokki',
    phonetic: 'ɓok-ki',
    scientificName: 'Adansonia digitata',
    names: {
      fr: 'Baobab',
      ff: 'Ɓokki',
      en: 'Baobab tree',
      ar: 'شجرة الباوباب',
      zh: '猴面包树',
      ru: 'Баобаб',
    },
    culturalNoteFr:
      'Arbre millénaire de rassemblement et de mémoire. Son fruit (ɓohe) et ses feuilles (lalo) occupent une place majeure dans la cuisine et la vie villageoise.',
    culturalNoteFf:
      'Lekki mawki pinal e kawrital. Ɓiɓɓe makki (ɓohe) e haako makki (lalo) ina naftoroo no feewi e nguura men.',
    culturalNoteEn:
      'Iconic gathering tree of memory. Its fruit (ɓohe) and leaves (lalo) are deeply valued in daily cuisine and village life.',
    variantNoteFr: 'Pluriel : « ɓowɗe ». Terme attesté dans tout l’espace Pulaar / Fulfulde.',
  },
  {
    id: 'pl-jujube',
    svgKey: 'jujube',
    pulaar: 'Jaabi',
    phonetic: 'djaa-bi',
    scientificName: 'Ziziphus mauritiana',
    names: {
      fr: 'Jujubier',
      ff: 'Jaabi',
      en: 'Jujube tree',
      ar: 'شجرة السدر / النبق',
      zh: '枣树（非洲枣）',
      ru: 'Ююба (зизифус)',
    },
    culturalNoteFr:
      'Arbre généreux du Sahel dont les fruits doux (jaabe) sont savourés par les enfants et utilisés dans la pharmacopée traditionnelle.',
    culturalNoteFf:
      'Lekki Sahel moƴƴi ; ɓiɓɓe makki (jaabe) ina weli sanne, ina kuutoree kadi e safaara aada.',
    culturalNoteEn:
      'Beloved Sahelian tree whose sweet berries (jaabe) are enjoyed across generations and valued in traditional care.',
    variantNoteFr: 'Arbre : « jaabi » ; fruits : « jaabe ».',
  },
  {
    id: 'pl-desert-date',
    svgKey: 'desert_date',
    pulaar: 'Tanni',
    phonetic: 'tan-ni',
    scientificName: 'Balanites aegyptiaca',
    names: {
      fr: 'Dattier du désert (Soump)',
      ff: 'Tanni',
      en: 'Desert date tree',
      ar: 'شجرة الهجليج (بلح الصحراء)',
      zh: '沙漠枣树',
      ru: 'Пустынный финик',
    },
    culturalNoteFr:
      'Arbre résistant à la sécheresse, précieux pour les éleveurs. Ses fruits (tanne) et son bois solide sont connus dans toute la vallée du fleuve Sénégal.',
    culturalNoteFf:
      'Lekki tiiɗki e yooro, nafoowo aynaaɓe. Ɓiɓɓe makki (tanne) ina anndaa e Fuuta fof.',
    culturalNoteEn:
      'Drought-resilient tree prized by pastoralists; its fruit (tanne) and sturdy wood are well known across the Senegal River valley.',
    variantNoteFr: 'Arbre : « tanni » ; fruits : « tanne ».',
  },
  {
    id: 'pl-millet',
    svgKey: 'millet',
    pulaar: 'Gawri',
    phonetic: 'gaw-ri',
    scientificName: 'Pennisetum glaucum',
    names: {
      fr: 'Mil / Céréale',
      ff: 'Gawri',
      en: 'Millet',
      ar: 'الدُّخن',
      zh: '小米 / 谷子',
      ru: 'Просо',
    },
    culturalNoteFr:
      'Céréale nourricière par excellence, base du couscous (lacciri) et des bouillies (gosi / boyri) partagées en famille.',
    culturalNoteFf:
      'Nguura tuugnorgal e nder galle : lacciri e boyri ina mbaɗee e gawri.',
    culturalNoteEn:
      'Foundational staple grain used for traditional couscous (lacciri) and nourishing family porridges.',
    variantNoteFr: 'Attesté dans tout le monde peul ; certaines variétés locales portent des noms spécifiques (ex. muuri, saño).',
  },
  {
    id: 'pl-rice',
    svgKey: 'rice',
    pulaar: 'Maaro',
    phonetic: 'maa-ro',
    scientificName: 'Oryza sativa / glaberrima',
    names: {
      fr: 'Riz',
      ff: 'Maaro',
      en: 'Rice',
      ar: 'أرز',
      zh: '稻米 / 大米',
      ru: 'Рис',
    },
    culturalNoteFr:
      'Cultivé le long des fleuves (Sénégal, Niger, Gambie) et au cœur des repas d’hospitalité.',
    culturalNoteFf:
      'Ina remee e daande maayo, ina jeyaa e ñiiri koɗaagu ɓurndi lollude.',
    culturalNoteEn:
      'Grown along West African river valleys and central to hospitality meals.',
    variantNoteFr: 'Forme « maaro » partagée du Fuuta Tooro au Fouta-Djalon et au Maasina.',
  },
  {
    id: 'pl-cowpea',
    svgKey: 'cowpea',
    pulaar: 'Ñebbe',
    phonetic: 'nyéb-bé',
    scientificName: 'Vigna unguiculata',
    names: {
      fr: 'Niébé (haricot)',
      ff: 'Ñebbe',
      en: 'Cowpea (black-eyed pea)',
      ar: 'اللوبيا',
      zh: '豇豆',
      ru: 'Коровий горох (ньебе)',
    },
    culturalNoteFr:
      'Légumineuse essentielle qui enrichit naturellement la terre et accompagne les plats traditionnels.',
    culturalNoteFf:
      'Ñebbe ina moƴƴi e nguura kadi ina ɓeyda doole leydi ndema.',
    culturalNoteEn:
      'Vital legume that naturally enriches the soil and nourishes families.',
    variantNoteFr: 'S’écrit avec la nasale palatale « ñ » (ou « ɲebbe » selon la convention orthographique).',
  },
  {
    id: 'pl-peanut',
    svgKey: 'peanut',
    pulaar: 'Gerte / Tiga',
    phonetic: 'guér-té / ti-ga',
    scientificName: 'Arachis hypogaea',
    names: {
      fr: 'Arachide',
      ff: 'Gerte / Tiga',
      en: 'Peanut / Groundnut',
      ar: 'فول سوداني',
      zh: '花生',
      ru: 'Арахис',
    },
    culturalNoteFr:
      'Culture majeure d’Afrique de l’Ouest, utilisée en pâte (tigaadege / maafe), grillée ou en huile.',
    culturalNoteFf:
      'Ina huutoree sanne e maafe, e ñaamduuji galle e nder Afrik hirnaange.',
    culturalNoteEn:
      'Major West African crop enjoyed roasted, as oil, or in savory stews (maafe).',
    variantNoteFr: '« Gerte » est très fréquent au Fuuta Tooro (Sénégal/Mauritanie) ; « tiga / tige » est courant au Fouta-Djalon et au Mali.',
  },
  {
    id: 'pl-shea',
    svgKey: 'shea',
    pulaar: 'Kaare / Kareehi',
    phonetic: 'kaa-ré / ka-réé-hi',
    scientificName: 'Vitellaria paradoxa',
    names: {
      fr: 'Karité',
      ff: 'Kaare / Kareehi',
      en: 'Shea tree',
      ar: 'شجرة الشيا',
      zh: '乳木果树',
      ru: 'Дерево ши (карите)',
    },
    culturalNoteFr:
      'Arbre protecteur dont les noix donnent le beurre de karité, précieux pour le soin de la peau et la cuisine.',
    culturalNoteFf:
      'Lekki barkinɗi ; nebbam kaare ina naftoroo e cellal ɓalndu e defgol.',
    culturalNoteEn:
      'Treasured tree whose nuts produce shea butter, valued for skin care and cooking.',
    variantNoteFr: 'Arbre : « kareehi » ; fruits / beurre : « kaare / nebbam kaare ».',
  },
];
