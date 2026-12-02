import type { UILanguage } from '../types/pulaar';

export interface AlphabetItem {
  letter: string;
  nameFr: string;
  nameFf: string;
  soundDescFr: string;
  soundDescFf: string;
  examplePulaar: string;
  exampleFr: string;
  exampleEn: string;
}

export type FuutaAlphabetGroup =
  | 'vowels'
  | 'consonants'
  | 'specials'
  | 'prenasalized'
  | 'long_vowels';

export interface FuutaAlphabetItem {
  id: string;
  order: number;
  letter: string;
  group: FuutaAlphabetGroup;
  phonetic: string;
  examplePulaar: string;
  exampleMeaning: Record<UILanguage, string>;
  note: Record<UILanguage, string>;
  regionalNote?: Record<UILanguage, string>;
}

export interface GrammarTopic {
  id: string;
  titleFr: string;
  titleFf: string;
  summaryFr: string;
  summaryFf: string;
  examples: { pulaar: string; fr: string; noteFr: string; noteFf: string }[];
}

export interface VocabItem {
  id: string;
  category: 'greetings' | 'family' | 'nature' | 'daily';
  fr: string;
  en: string;
  ar: string;
  fuutaTooro: string;
  foutaDjalon?: string;
  fulfuldeEast?: string;
  noteFr: string;
}

export interface ReadingPassage {
  id: string;
  titlePulaar: string;
  titleFr: string;
  variantLabel: string;
  pulaarLines: string[];
  frenchLines: string[];
  vocabHighlights: { word: string; meaningFr: string }[];
}

export interface QuizQuestion {
  id: string;
  questionFr: string;
  questionFf: string;
  options: string[];
  correctIndex: number;
  explanationFr: string;
  explanationFf: string;
}

export const PULAAR_ALPHABET_SPECIALS: AlphabetItem[] = [
  {
    letter: 'Ɓ / ɓ',
    nameFr: 'B implosif (ɓe)',
    nameFf: 'Ɓ (ɓe)',
    soundDescFr: 'Prononcé avec une légère aspiration vers l’intérieur au niveau des lèvres, contrairement au « b » ordinaire.',
    soundDescFf: 'Ina haalee e ŋakkere henndu naatooru e tonngi.',
    examplePulaar: 'ɓiɗɗo',
    exampleFr: 'enfant',
    exampleEn: 'child',
  },
  {
    letter: 'Ɗ / ɗ',
    nameFr: 'D implosif (ɗe)',
    nameFf: 'Ɗ (ɗe)',
    soundDescFr: 'Prononcé en plaquant la langue contre le palais avec une légère implosion interne.',
    soundDescFf: 'Ina haalee e tappugol ɗemngal e dow haɓɓere.',
    examplePulaar: 'ɗemngal',
    exampleFr: 'langue / idiome',
    exampleEn: 'tongue / language',
  },
  {
    letter: 'Ƴ / ƴ',
    nameFr: 'Y implosif / glottalisé (ƴe)',
    nameFf: 'Ƴ (ƴe)',
    soundDescFr: 'Un son « y » accompagné d’une légère fermeture glottale au début de la syllabe.',
    soundDescFf: 'Daande « y » jogiinde dartol tokosol e daande.',
    examplePulaar: 'ƴiiƴam',
    exampleFr: 'sang',
    exampleEn: 'blood',
  },
  {
    letter: 'Ŋ / ŋ',
    nameFr: 'N vélaire (ŋe)',
    nameFf: 'Ŋ (ŋe)',
    soundDescFr: 'Proche du « ng » final en anglais (ex. "sing"), produit à l’arrière du palais.',
    soundDescFf: 'Wano daande « ng » to caggal hunduko.',
    examplePulaar: 'ŋari',
    exampleFr: 'beauté, élégance',
    exampleEn: 'beauty, grace',
  },
  {
    letter: 'Ñ / ñ',
    nameFr: 'N palatal Fuuta Tooro (ñe)',
    nameFf: 'Ñ (ñe — Fuuta Tooro)',
    soundDescFr:
      'Son palatal (« gn » dans « montagne »), graphie officielle du Pulaar au Fuuta Tooro (Sénégal et Mauritanie).',
    soundDescFf:
      'Daande « gn », kuutorteende e mbinndiin Pulaar to Fuuta Tooro (Senegaal e Muritani).',
    examplePulaar: 'ñalawma',
    exampleFr: 'journée',
    exampleEn: 'day',
  },
  {
    letter: 'Ɲ / ɲ',
    nameFr: 'N palatal régional (ɲe — Fouta-Djalon, Mali, Niger)',
    nameFf: 'Ɲ (ɲe — calɗi goɗɗi)',
    soundDescFr:
      'Même son palatal (« gn ») que « ñ », employé dans la norme harmonisée (UNESCO / Bamako) au Fouta-Djalon, au Mali et au Niger.',
    soundDescFf:
      'Daande wootere e « ñ », kuutorteende e mbinndiin njuɓɓinaaɗo to Fuuta Jaloo, Maali e Niijer.',
    examplePulaar: 'ɲiiwa',
    exampleFr: 'éléphant',
    exampleEn: 'elephant',
  },
  {
    letter: 'aa / ee / ii / oo / uu',
    nameFr: 'Voyelles longues (masɗe juutɗe)',
    nameFf: 'Masɗe juutɗe',
    soundDescFr:
      'Doubler une voyelle change le sens du mot ! Ex : « sela » (dévier) vs « seela » (trancher en lanières), ou « maayo » (fleuve).',
    soundDescFf: 'Sowde masal ina wayla maanaa helmere : « sela » vs « seela », « maayo ».',
    examplePulaar: 'maayo',
    exampleFr: 'fleuve',
    exampleEn: 'river',
  },
];

/**
 * Alphabet complet officiel du Pulaar du Fuuta Tooro (Sénégal / Mauritanie).
 * Présenté dans l'ordre pédagogique rigoureux :
 * - 5 voyelles courtes (a, e, i, o, u)
 * - 17 consonnes simples (b, c, d, f, g, h, j, k, l, m, n, p, r, s, t, w, y)
 * - 6 caractères spécifiques Fuuta Tooro (ɓ, ɗ, ŋ, ñ, ƴ, ’)
 * - 4 digrammes prénasalisés (mb, nd, ng, nj)
 * - 5 voyelles longues (aa, ee, ii, oo, uu)
 * Zéro mélange de langues : chaque fiche affiche le Pulaar du Fuuta Tooro
 * accompagné uniquement de la langue d'interface choisie parmi les 6 langues retenues.
 */
const mkNote = (
  fr: string,
  ff: string,
  en: string,
  ar: string,
  zh: string,
  ru: string
): Record<UILanguage, string> => ({ fr, ff, en, ar, zh, ru });

export const PULAAR_FUUTA_TOORO_ALPHABET: FuutaAlphabetItem[] = [
  // 1. Voyelles courtes (5)
  {
    id: 'ft-a',
    order: 1,
    letter: 'A / a',
    group: 'vowels',
    phonetic: 'a (ouvert et bref)',
    examplePulaar: 'anndude',
    exampleMeaning: mkNote('savoir, connaître', 'anndude', 'to know', 'يعرف', '知道 / 了解', 'знать'),
    note: mkNote(
      'Voyelle brève et ouverte, prononcée nettement comme dans « ami ».',
      'Masal raɓɓal laaɓtungal.',
      'Short open vowel pronounced cleanly like "a" in "father".',
      'حرف علة قصير مفتوح يُنطق بوضوح.',
      '短开口元音，发音清晰自然。',
      'Краткий открытый гласный, произносится чётко.'
    ),
  },
  {
    id: 'ft-e',
    order: 2,
    letter: 'E / e',
    group: 'vowels',
    phonetic: 'é / è (bref)',
    examplePulaar: 'en',
    exampleMeaning: mkNote('nous (inclusif)', 'en (enon fof)', 'we (inclusive)', 'نحن (شامل)', '我们（包含对方）', 'мы (включая вас)'),
    note: mkNote(
      'Voyelle brève, jamais muette en Pulaar du Fuuta Tooro.',
      'Masal raɓɓal ; ngal ŋakkataa e daande.',
      'Short vowel, always clearly pronounced and never silent.',
      'حرف علة قصير يُنطق دائمًا بوضوح.',
      '短元音，在普拉尔语中从不静音。',
      'Краткий гласный, всегда произносится отчётливо.'
    ),
  },
  {
    id: 'ft-i',
    order: 3,
    letter: 'I / i',
    group: 'vowels',
    phonetic: 'i (bref)',
    examplePulaar: 'innde',
    exampleMeaning: mkNote('nom / prénom', 'innde', 'name', 'اسم', '名字', 'имя'),
    note: mkNote(
      'Voyelle brève et claire, prononcée comme « i » dans « midi ».',
      'Masal raɓɓal laaɓtungal.',
      'Short crisp vowel like "i" in "machine".',
      'حرف علة قصير واضح مثل الكسرة.',
      '短而清晰的元音，类似中文“衣”的短音。',
      'Краткий чистый гласный, как русский «и».'
    ),
  },
  {
    id: 'ft-o',
    order: 4,
    letter: 'O / o',
    group: 'vowels',
    phonetic: 'o (bref)',
    examplePulaar: 'on',
    exampleMeaning: mkNote('vous (respect / pluriel)', 'on', 'you (plural / respectful)', 'أنتم', '你们 / 您', 'вы'),
    note: mkNote(
      'Voyelle brève et arrondie, toujours nette en fin de mot.',
      'Masal raɓɓal muulngal.',
      'Short rounded vowel, always articulated cleanly.',
      'حرف علة قصير مضموم واضح.',
      '短圆唇元音，在词尾也清晰发音。',
      'Краткий округлённый гласный «о».'
    ),
  },
  {
    id: 'ft-u',
    order: 5,
    letter: 'U / u',
    group: 'vowels',
    phonetic: 'ou (bref)',
    examplePulaar: 'ummo',
    exampleMeaning: mkNote('se lever', 'ummo', 'to stand up', 'ينهض', '起身', 'встать'),
    note: mkNote(
      'Se prononce toujours « ou » (jamais comme le « u » français).',
      'Ina haalee no « ou » nii, wonaa « u » Farayse.',
      'Always pronounced "oo" as in "moon", never like French "u".',
      'يُنطق دائمًا مثل الضمة (أو) بوضوح.',
      '始终发“乌”(oo) 音，不发法语的 ü。',
      'Всегда произносится как русский «у».'
    ),
  },

  // 2. Consonnes spécifiques du Fuuta Tooro (6) — placées au cœur de l'apprentissage
  {
    id: 'ft-b-impl',
    order: 6,
    letter: 'Ɓ / ɓ',
    group: 'specials',
    phonetic: 'b implosif (ɓe)',
    examplePulaar: 'ɓiɗɗo',
    exampleMeaning: mkNote('enfant', 'ɓiɗɗo', 'child', 'طفل / ابن', '孩子', 'ребёнок'),
    note: mkNote(
      'Consonne implosive du Fuuta Tooro : lèvres légèrement aspirées vers l’intérieur.',
      'Harfeere moɗaande : tonngi ina ŋakka henndu naatooru.',
      'Implosive "b": lips gently draw air inward rather than pushing outward.',
      'باء داخلية (انفجارية نحو الداخل) مميزة للبولار.',
      '内爆音 b：双唇轻微向内吸气发声。',
      'Имплозивный «б»: губы слегка втягивают воздух внутрь.'
    ),
  },
  {
    id: 'ft-d-impl',
    order: 7,
    letter: 'Ɗ / ɗ',
    group: 'specials',
    phonetic: 'd implosif (ɗe)',
    examplePulaar: 'ɗemngal',
    exampleMeaning: mkNote('langue / idiome', 'ɗemngal', 'language / tongue', 'لغة / لسان', '语言 / 舌头', 'язык'),
    note: mkNote(
      'Consonne implosive : pointe de la langue contre le palais avec légère implosion.',
      'Harfeere moɗaande : ɗemngal ina tappoo e dow haɓɓere.',
      'Implosive "d": tongue tip presses the palate with a gentle inward release.',
      'دال داخلية مميزة تُنطق بلصق اللسان بسقف الفم.',
      '内爆音 d：舌尖轻抵上腭并微向内收气。',
      'Имплозивный «д»: кончик языка прижимается к нёбу.'
    ),
  },
  {
    id: 'ft-ng-velar',
    order: 8,
    letter: 'Ŋ / ŋ',
    group: 'specials',
    phonetic: 'ng vélaire (ŋe)',
    examplePulaar: 'ŋari',
    exampleMeaning: mkNote('beauté, élégance', 'ŋari', 'beauty, grace', 'جمال وأناقة', '美丽 / 优雅', 'красота, изящество'),
    note: mkNote(
      'N vélaire prononcé à l’arrière du palais, comme le « ng » final de « sing ».',
      'Harfeere « ŋ » haaleteeɗe to caggal hunduko.',
      'Velar nasal pronounced at the back of the palate, like "ng" in "sing".',
      'نون حلقية تشبه صوت (ng) في آخر كلمة sing.',
      '软腭鼻音，类似中文后鼻音 ng。',
      'Заднеязычный носовой звук, как «ng» в слове sing.'
    ),
  },
  {
    id: 'ft-ny-ft',
    order: 9,
    letter: 'Ñ / ñ',
    group: 'specials',
    phonetic: 'gn palatal (ñe — norme Fuuta Tooro)',
    examplePulaar: 'ñalawma',
    exampleMeaning: mkNote('journée', 'ñalawma', 'day / daytime', 'نهار / يوم', '白天 / 一天', 'день'),
    note: mkNote(
      'Graphie officielle du Pulaar du Fuuta Tooro (Sénégal & Mauritanie) pour le son palatal « gn » (comme dans « montagne »).',
      'Harfeere laawɗunde Pulaar Fuuta Tooro (Senegaal e Muritani) ngam daande « ñ ».',
      'Official Fuuta Tooro (Senegal & Mauritania) letter for the palatal "ny" sound.',
      'الحرف الرسمي في بولار فوتا تورو (السنغال وموريتانيا) لصوت (ني).',
      '富塔托罗普拉尔语官方字母，发腭化鼻音 ny。',
      'Официальная буква пулаар Фута-Торо для мягкого звука «нь».'
    ),
    regionalNote: mkNote(
      'Dans d’autres variantes (Fouta-Djalon, Mali, Niger), ce même son s’écrit souvent « Ɲ / ɲ ».',
      'E calɗi goɗɗi (Fuuta Jaloo, Maali, Niijer), ndee daande ina winndee « Ɲ / ɲ ».',
      'In Fouta-Djalon, Mali, and Niger, the same sound is commonly written "Ɲ / ɲ".',
      'في فوتا جالون ومالي والنيجر يُكتب الصوت نفسه غالبًا بالحرف « Ɲ / ɲ ».',
      '在富塔贾隆、马里和尼日尔常写作 Ɲ / ɲ。',
      'В Фута-Джалоне, Мали и Нигере этот звук часто пишется как «Ɲ / ɲ».'
    ),
  },
  {
    id: 'ft-y-impl',
    order: 10,
    letter: 'Ƴ / ƴ',
    group: 'specials',
    phonetic: 'y glottalisé / implosif (ƴe)',
    examplePulaar: 'ƴiiƴam',
    exampleMeaning: mkNote('sang', 'ƴiiƴam', 'blood', 'دم', '血液', 'кровь'),
    note: mkNote(
      'Son « y » précédé d’une légère fermeture glottale, propre au Pulaar.',
      'Daande « y » jogiinde dartol tokosol e daande.',
      'Glottalized "y" with a brief glottal catch at onset.',
      'ياء مزجّجة بوقفة حنجرية خفيفة خاصة بالبولار.',
      '喉塞化 y 音，起始带轻微喉塞。',
      'Глоттализованный «й» с лёгкой гортанной смычкой.'
    ),
  },
  {
    id: 'ft-glottal',
    order: 11,
    letter: '’ (ʔ)',
    group: 'specials',
    phonetic: 'coup de glotte',
    examplePulaar: 'na’i',
    exampleMeaning: mkNote('vaches / troupeau', 'na’i', 'cattle / cows', 'أبقار / قطيع', '牛群', 'коровы / стадо'),
    note: mkNote(
      'Brève interruption nette entre deux voyelles (ex. « go’o », « na’i »).',
      'Taƴre tokosere laaɓtunde hakkunde masɗe ɗiɗi (yeru « go’o », « na’i »).',
      'Brief, crisp glottal pause between two vowels (e.g. "go’o", "na’i").',
      'همزة / وقفة صوتية قصيرة بين حرفين متحركين.',
      '两个元音之间清晰短促的喉塞停顿。',
      'Краткая гортанная пауза между гласными.'
    ),
  },

  // 3. Consonnes simples de l'alphabet Pulaar du Fuuta Tooro (17)
  {
    id: 'ft-b',
    order: 12,
    letter: 'B / b',
    group: 'consonants',
    phonetic: 'b',
    examplePulaar: 'baaba',
    exampleMeaning: mkNote('père', 'baaba', 'father', 'أب', '父亲', 'отец'),
    note: mkNote(
      'Consonne « b » ordinaire, distincte du « ɓ » implosif.',
      'Harfeere « b » heewnde, seertunde e « ɓ ».',
      'Plain "b", distinct from implosive "ɓ".',
      'باء عادية مختلفة عن الباء الداخلية « ɓ ».',
      '普通辅音 b，注意区别于内爆音 ɓ。',
      'Обычный «б», отличается от имплозивного «ɓ».'
    ),
  },
  {
    id: 'ft-c',
    order: 13,
    letter: 'C / c',
    group: 'consonants',
    phonetic: 'tch (comme dans « tchèque »)',
    examplePulaar: 'cappanɗe',
    exampleMeaning: mkNote('dizaines', 'cappanɗe', 'tens', 'عشرات', '几十 / 十位', 'десятки'),
    note: mkNote(
      'En Pulaar du Fuuta Tooro, « c » se prononce toujours « tch » (jamais « k » ni « s »).',
      'E Pulaar, « c » ina haalee « tch » sahaa kala.',
      'Always pronounced "ch" as in "church", never "k" or "s".',
      'يُنطق دائمًا مثل (تش) وليس كافًا أو سينًا.',
      '始终发“ch”音，不发 k 或 s。',
      'Всегда произносится как «ч», никогда как «к» или «с».'
    ),
  },
  {
    id: 'ft-d',
    order: 14,
    letter: 'D / d',
    group: 'consonants',
    phonetic: 'd',
    examplePulaar: 'debbo',
    exampleMeaning: mkNote('femme', 'debbo', 'woman', 'امرأة', '女性 / 妇女', 'женщина'),
    note: mkNote(
      'Consonne « d » ordinaire, distincte du « ɗ » implosif.',
      'Harfeere « d » heewnde, seertunde e « ɗ ».',
      'Plain "d", distinct from implosive "ɗ".',
      'دال عادية مختلفة عن الدال الداخلية « ɗ ».',
      '普通辅音 d，区别于内爆音 ɗ。',
      'Обычный «д», отличается от имплозивного «ɗ».'
    ),
  },
  {
    id: 'ft-f',
    order: 15,
    letter: 'F / f',
    group: 'consonants',
    phonetic: 'f',
    examplePulaar: 'Fulɓe',
    exampleMeaning: mkNote('les Peuls', 'Fulɓe', 'Fulani people', 'شعب الفولان', '富拉尼人', 'фульбе'),
    note: mkNote(
      'Consonne « f » claire ; alterne souvent avec « p » (Pullo / Fulɓe).',
      'Harfeere « f » laaɓtunde ; ina waawi waylaade e « p » (Pullo / Fulɓe).',
      'Clear "f"; alternates grammatically with "p" (Pullo / Fulɓe).',
      'فاء واضحة تتناوب نحويًا مع « p » (Pullo / Fulɓe).',
      '清晰的 f 音，在词形变化中常与 p 交替。',
      'Чистый «ф»; чередуется с «p» (Pullo / Fulɓe).'
    ),
  },
  {
    id: 'ft-g',
    order: 16,
    letter: 'G / g',
    group: 'consonants',
    phonetic: 'g dur (comme dans « gare »)',
    examplePulaar: 'galle',
    exampleMeaning: mkNote('maison / foyer', 'galle', 'home / compound', 'منزل / دار', '家 / 庭院', 'дом / очаг'),
    note: mkNote(
      'Toujours dur (« gu »), même devant « e » et « i ».',
      'Ina tiiɗi sahaa kala, hay yeeso « e » e « i ».',
      'Always hard "g" as in "go", even before "e" and "i".',
      'دائمًا جيم مصرية/صلبة حتى قبل e و i.',
      '始终发硬音 g，即使在 e 和 i 前也不软化。',
      'Всегда твёрдый «г», даже перед «e» и «i».'
    ),
  },
  {
    id: 'ft-h',
    order: 17,
    letter: 'H / h',
    group: 'consonants',
    phonetic: 'h aspiré',
    examplePulaar: 'hannde',
    exampleMeaning: mkNote('aujourd’hui', 'hannde', 'today', 'اليوم', '今天', 'сегодня'),
    note: mkNote(
      'Toujours aspiré et audible en Pulaar.',
      'Ina haalee e henndu laaɓtundu.',
      'Always lightly aspirated and clearly pronounced.',
      'هاء منطوقة وواضحة دائمًا.',
      '始终清晰送气发音。',
      'Всегда отчётливо придыхательный «х».'
    ),
  },
  {
    id: 'ft-j',
    order: 18,
    letter: 'J / j',
    group: 'consonants',
    phonetic: 'dj (comme dans « djembé »)',
    examplePulaar: 'jam',
    exampleMeaning: mkNote('paix', 'jam', 'peace', 'سلام', '和平 / 平安', 'мир'),
    note: mkNote(
      'Se prononce toujours « dj » (jamais comme le « j » français de « jour »).',
      'Ina haalee « dj » sahaa kala (yeru « jam »).',
      'Always pronounced "j" as in "joy" (never French "zh").',
      'يُنطق دائمًا مثل الجيم الفصحى (ج / dj).',
      '始终发 dj 音（如英语 joy）。',
      'Всегда произносится как «дж» (как в слове jam — мир).'
    ),
  },
  {
    id: 'ft-k',
    order: 19,
    letter: 'K / k',
    group: 'consonants',
    phonetic: 'k',
    examplePulaar: 'kosam',
    exampleMeaning: mkNote('lait', 'kosam', 'milk', 'حليب', '牛奶', 'молоко'),
    note: mkNote(
      'Consonne « k » nette et régulière.',
      'Harfeere « k » laaɓtunde.',
      'Crisp, regular "k" sound.',
      'كاف واضحة ومنتظمة.',
      '清晰干脆的 k 音。',
      'Чёткий звук «к».'
    ),
  },
  {
    id: 'ft-l',
    order: 20,
    letter: 'L / l',
    group: 'consonants',
    phonetic: 'l',
    examplePulaar: 'lekki',
    exampleMeaning: mkNote('arbre / remède', 'lekki', 'tree / remedy', 'شجرة / دواء', '树 / 良药', 'дерево / лекарство'),
    note: mkNote(
      'Consonne « l » claire ; doublée (« ll »), elle se tient plus longuement (ex. « galle »).',
      'Harfeere « l » ; so sowaama (« ll »), ina juuta (yeru « galle »).',
      'Clear "l"; when doubled ("ll"), hold it noticeably longer.',
      'لام واضحة وتُشدَّد عند تضعيفها (ll).',
      '清晰 l 音；双写 ll 时需延长停顿。',
      'Чистый «л»; при удвоении «ll» произносится протяжно.'
    ),
  },
  {
    id: 'ft-m',
    order: 21,
    letter: 'M / m',
    group: 'consonants',
    phonetic: 'm',
    examplePulaar: 'munyal',
    exampleMeaning: mkNote('patience', 'munyal', 'patience', 'صبر', '耐心', 'терпение'),
    note: mkNote(
      'Consonne « m » nette, y compris en fin de mot au Fuuta Tooro (ex. « jam », « ndiyam »).',
      'Harfeere « m » laaɓtunde hay e joofnirde helmere to Fuuta Tooro.',
      'Clear "m", pronounced distinctly at word endings in Fuuta Tooro ("jam", "ndiyam").',
      'ميم واضحة حتى في آخر الكلمة في بولار فوتا تورو.',
      '清晰的 m 音，富塔托罗词尾也清晰闭唇。',
      'Чёткий «м», включая конец слова в Фута-Торо (jam, ndiyam).'
    ),
  },
  {
    id: 'ft-n',
    order: 22,
    letter: 'N / n',
    group: 'consonants',
    phonetic: 'n',
    examplePulaar: 'neene',
    exampleMeaning: mkNote('mère / maman', 'neene', 'mother / mom', 'أم', '母亲', 'мама'),
    note: mkNote(
      'Consonne « n » toujours prononcée distinctement (ne nasalise pas la voyelle comme en français).',
      'Harfeere « n » laaɓtunde, wonaa no Farayse nii.',
      'Always pronounced distinctly as "n" (does not nasalize the preceding vowel like French).',
      'نون واضحة تُنطق كاملة دائمًا.',
      '清晰发 n 音，不会像法语那样使前元音鼻化。',
      'Чёткий «н», не назализует предыдущий гласный.'
    ),
  },
  {
    id: 'ft-p',
    order: 23,
    letter: 'P / p',
    group: 'consonants',
    phonetic: 'p',
    examplePulaar: 'Pulaar',
    exampleMeaning: mkNote('langue pulaar', 'Pulaar', 'Pulaar language', 'لغة البولار', '普拉尔语', 'язык пулаар'),
    note: mkNote(
      'Consonne « p » claire et ferme.',
      'Harfeere « p » laaɓtunde.',
      'Crisp, clear "p" sound.',
      'باء مهموسة (p) واضحة.',
      '清晰有力的 p 音。',
      'Чёткий глухой «п».'
    ),
  },
  {
    id: 'ft-r',
    order: 24,
    letter: 'R / r',
    group: 'consonants',
    phonetic: 'r roulé léger',
    examplePulaar: 'rewɓe',
    exampleMeaning: mkNote('femmes', 'rewɓe', 'women', 'نساء', '妇女们', 'женщины'),
    note: mkNote(
      'R léger battu avec la pointe de la langue (et non le « r » guttural français).',
      'Harfeere « r » tappeteende e ɗemngal.',
      'Light tapped/rolled "r" with the tip of the tongue.',
      'راء خفيفة مرققة بطرف اللسان.',
      '轻弹舌颤音 r。',
      'Лёгкий переднеязычный «р».'
    ),
  },
  {
    id: 'ft-s',
    order: 25,
    letter: 'S / s',
    group: 'consonants',
    phonetic: 's sourd (comme dans « soleil »)',
    examplePulaar: 'subaka',
    exampleMeaning: mkNote('matin', 'subaka', 'morning', 'صباح', '早晨', 'утро'),
    note: mkNote(
      'Toujours prononcé « ss », même entre deux voyelles.',
      'Ina haalee « s » laaɓtuɗo sahaa kala.',
      'Always voiceless "s" as in "sun", never "z".',
      'سين صافية دائمًا ولا تُنطق زايًا.',
      '始终发清音 s，绝不发 z。',
      'Всегда глухой «с», даже между гласными.'
    ),
  },
  {
    id: 'ft-t',
    order: 26,
    letter: 'T / t',
    group: 'consonants',
    phonetic: 't',
    examplePulaar: 'teddungal',
    exampleMeaning: mkNote('respect / honneur', 'teddungal', 'respect / honor', 'احترام وشرف', '尊重 / 荣誉', 'уважение / честь'),
    note: mkNote(
      'Consonne « t » nette et dentale.',
      'Harfeere « t » laaɓtunde.',
      'Clean dental "t".',
      'تاء واضحة.',
      '清晰的舌尖清音 t。',
      'Чёткий звук «т».'
    ),
  },
  {
    id: 'ft-w',
    order: 27,
    letter: 'W / w',
    group: 'consonants',
    phonetic: 'w (comme dans « oui »)',
    examplePulaar: 'waalde',
    exampleMeaning: mkNote('passer la nuit', 'waalde', 'to spend the night', 'يبيت', '过夜', 'переночевать'),
    note: mkNote(
      'Semi-voyelle « w » douce, comme dans « oui ».',
      'Harfeere « w » leefnde.',
      'Soft "w" as in "water".',
      'واو لينة واضحة.',
      '柔和的半元音 w。',
      'Мягкий полугласный «w».'
    ),
  },
  {
    id: 'ft-y',
    order: 28,
    letter: 'Y / y',
    group: 'consonants',
    phonetic: 'y (comme dans « yeux »)',
    examplePulaar: 'yimɓe',
    exampleMeaning: mkNote('les gens / personnes', 'yimɓe', 'people', 'الناس', '人们', 'люди'),
    note: mkNote(
      'Consonne « y » douce, distincte du « ƴ » glottalisé.',
      'Harfeere « y » leefnde, seertunde e « ƴ ».',
      'Plain "y" as in "yes", distinct from glottalized "ƴ".',
      'ياء عادية تختلف عن « ƴ ».',
      '普通半元音 y，区别于喉塞音 ƴ。',
      'Обычный «й», отличается от глоттализованного «ƴ».'
    ),
  },

  // 4. Digrammes prénasalisés (4)
  {
    id: 'ft-mb',
    order: 29,
    letter: 'Mb / mb',
    group: 'prenasalized',
    phonetic: 'mb (en un seul souffle)',
    examplePulaar: 'mbadda',
    exampleMeaning: mkNote('comment vas-tu ? (No mbadda)', 'No mbadda ?', 'how are you? (No mbadda)', 'كيف حالك؟', '你好吗？', 'как дела?'),
    note: mkNote(
      'Consonne prénasalisée prononcée d’un seul bloc, fréquente en début de mot au Fuuta Tooro.',
      'Harfeere kawrunde « mb » haaleteeɗe e foofaango wooto.',
      'Prenasalized consonant pronounced as one smooth unit, common word-initially.',
      'صوت مركّب « mb » يُنطق كوحدة واحدة متصلة.',
      '前鼻化辅音 mb，作为一个连贯音素发出。',
      'Преназализованный согласный «мб», произносится слитно.'
    ),
  },
  {
    id: 'ft-nd',
    order: 30,
    letter: 'Nd / nd',
    group: 'prenasalized',
    phonetic: 'nd (en un seul souffle)',
    examplePulaar: 'ndiyam',
    exampleMeaning: mkNote('eau', 'ndiyam', 'water', 'ماء', '水', 'вода'),
    note: mkNote(
      'Consonne prénasalisée d’un seul tenant (ex. « ndiyam » : eau).',
      'Harfeere kawrunde « nd » (yeru « ndiyam »).',
      'Prenasalized "nd" pronounced smoothly together (e.g. "ndiyam").',
      'صوت مركّب « nd » يُنطق متصلاً كما في كلمة ndiyam.',
      '前鼻化辅音 nd，连贯发音（如 ndiyam 水）。',
      'Преназализованный «нд», произносится слитно.'
    ),
  },
  {
    id: 'ft-ng',
    order: 31,
    letter: 'Ng / ng',
    group: 'prenasalized',
    phonetic: 'ng (en un seul souffle)',
    examplePulaar: 'nguurndam',
    exampleMeaning: mkNote('vie / existence', 'nguurndam', 'life', 'حياة', '生活 / 生命', 'жизнь'),
    note: mkNote(
      'Consonne prénasalisée « ng » (g dur), distincte du « ŋ » seul.',
      'Harfeere kawrunde « ng », seertunde e « ŋ ».',
      'Prenasalized hard "ng", distinct from standalone "ŋ".',
      'صوت مركّب « ng » مختلف عن « ŋ » المفردة.',
      '前鼻化硬音 ng，区别于单独的 ŋ。',
      'Преназализованный «нг», отличается от отдельного «ŋ».'
    ),
  },
  {
    id: 'ft-nj',
    order: 32,
    letter: 'Nj / nj',
    group: 'prenasalized',
    phonetic: 'ndj (en un seul souffle)',
    examplePulaar: 'njahii',
    exampleMeaning: mkNote('sommes partis (En njahii)', 'En njahii', 'went (plural)', 'ذهبنا', '去了（复数）', 'пошли'),
    note: mkNote(
      'Consonne prénasalisée prononcée « ndj » en une seule articulation.',
      'Harfeere kawrunde « nj » haaleteeɗe no « ndj » nii.',
      'Prenasalized "nj" pronounced smoothly as "ndj".',
      'صوت مركّب « nj » يُنطق (ندج) دفعة واحدة.',
      '前鼻化辅音 nj，发连贯的 ndj 音。',
      'Преназализованный «ндж», произносится слитно.'
    ),
  },

  // 5. Voyelles longues (5)
  {
    id: 'ft-aa',
    order: 33,
    letter: 'Aa / aa',
    group: 'long_vowels',
    phonetic: 'aa (long)',
    examplePulaar: 'maayo',
    exampleMeaning: mkNote('fleuve / rivière', 'maayo', 'river', 'نهر', '河流', 'река'),
    note: mkNote(
      'Voyelle longue : la durée est essentielle en Pulaar car elle distingue le sens des mots.',
      'Masal juutngal : njuuteendi ina wayla maanaa helmere.',
      'Long vowel: holding the length distinguishes word meanings in Pulaar.',
      'حرف علة طويل يغيّر معنى الكلمة عند إطالته.',
      '长元音 aa：音长在普拉尔语中区分词义。',
      'Долгий гласный «аа»: длительность различает смысл слов.'
    ),
  },
  {
    id: 'ft-ee',
    order: 34,
    letter: 'Ee / ee',
    group: 'long_vowels',
    phonetic: 'éé (long)',
    examplePulaar: 'leydi',
    exampleMeaning: mkNote('terre / pays (exemple : seela = trancher)', 'seela', 'to slice (long ee)', 'يُقطّع شرائح', '切条（长音 ee）', 'резать полосками'),
    note: mkNote(
      'Voyelle « e » tenue longuement (ex. « sela » dévier vs « seela » trancher).',
      'Masal « e » juutngal (yeru « sela » vs « seela »).',
      'Long "ee" (compare short "sela" deviate vs long "seela" slice).',
      'مدّ طويل للصوت « e » يفرق بين المعاني.',
      '长元音 ee（如 sela 偏离 vs seela 切条）。',
      'Долгий «ээ» (ср. sela — свернуть и seela — нарезать).'
    ),
  },
  {
    id: 'ft-ii',
    order: 35,
    letter: 'Ii / ii',
    group: 'long_vowels',
    phonetic: 'ii (long)',
    examplePulaar: 'ñiiri',
    exampleMeaning: mkNote('repas / plat', 'ñiiri', 'meal / dish', 'وجبة طعام', '餐食', 'еда / блюдо'),
    note: mkNote(
      'Voyelle « i » tenue deux fois plus longtemps que « i » bref.',
      'Masal « i » juutngal, soweteengal e daande.',
      'Long "ii" held twice as long as short "i".',
      'مدّ طويل للصوت « i ».',
      '长元音 ii，发音时长为短 i 的两倍。',
      'Долгий гласный «ии».'
    ),
  },
  {
    id: 'ft-oo',
    order: 36,
    letter: 'Oo / oo',
    group: 'long_vowels',
    phonetic: 'oo (long)',
    examplePulaar: 'noogaas',
    exampleMeaning: mkNote('vingt (20)', 'noogaas (20)', 'twenty (20)', 'عشرون (20)', '二十 (20)', 'двадцать (20)'),
    note: mkNote(
      'Voyelle « o » longue et posée (ex. « Fuuta Tooro », « noogaas »).',
      'Masal « o » juutngal (yeru « Fuuta Tooro », « noogaas »).',
      'Long steady "oo" (as in "Fuuta Tooro", "noogaas").',
      'مدّ طويل للصوت « o » كما في Fuuta Tooro.',
      '长元音 oo（如 Fuuta Tooro、noogaas）。',
      'Долгий гласный «оо» (как в Fuuta Tooro).'
    ),
  },
  {
    id: 'ft-uu',
    order: 37,
    letter: 'Uu / uu',
    group: 'long_vowels',
    phonetic: 'ouu (long)',
    examplePulaar: 'Fuuta',
    exampleMeaning: mkNote('Fouta (Fuuta Tooro)', 'Fuuta Tooro', 'Futa (Fuuta Tooro)', 'فوتا تورو', '富塔（富塔托罗）', 'Фута (Фута-Торо)'),
    note: mkNote(
      'Voyelle « ou » longue, comme dans « Fuuta Tooro » et « suudu » (maison).',
      'Masal « u » juutngal, wano e « Fuuta Tooro » e « suudu ».',
      'Long "oo" sound, as in "Fuuta Tooro" and "suudu" (house).',
      'مدّ طويل لصوت الضمة كما في Fuuta Tooro.',
      '长元音 uu（如 Fuuta Tooro、suudu 房屋）。',
      'Долгий «уу» (как в Fuuta Tooro и suudu).'
    ),
  },
];

export const PULAAR_GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'pronouns',
    titleFr: 'Pronoms personnels & « en » vs « min »',
    titleFf: 'Lomtotooɗi innde : « en » e « min »',
    summaryFr:
      'Le Pulaar distingue deux formes pour « nous » : « min » (nous exclusif : moi et mon groupe, sans toi) et « en » (nous inclusif : toi et moi ensemble).',
    summaryFf:
      'Pulaar ina seerndi « min » (minon tan, tawa aan alaa heen) e « en » (enon fof, eɗen kawri e maa).',
    examples: [
      {
        pulaar: 'Miɗo yaha.',
        fr: 'Je pars / Je vais.',
        noteFr: 'Pronom 1re pers. sing. (aspect inaccompli)',
        noteFf: 'Lomtotooɗo gooto (mi)',
      },
      {
        pulaar: 'Min njahii.',
        fr: 'Nous sommes partis (sans vous).',
        noteFr: 'Nous exclusif (min)',
        noteFf: 'Minon tan (min)',
      },
      {
        pulaar: 'En njahii.',
        fr: 'Nous sommes partis (toi et moi / nous tous).',
        noteFr: 'Nous inclusif (en)',
        noteFf: 'Enon fof (en)',
      },
    ],
  },
  {
    id: 'alternation',
    titleFr: 'Alternance consonantique (Mbayliigu harfeere)',
    titleFf: 'Mbayliigu harfeere (singulier / pluriel)',
    summaryFr:
      'Au singulier et au pluriel, la consonne initiale de nombreux noms et verbes change selon des séries régulières (ex. p ↔ f, r ↔ d, w ↔ mb, y ↔ ng).',
    summaryFf:
      'So helmere wayliima gila e gooto fayde e keewal, harfeere adannde ndee ina heewi waylaade.',
    examples: [
      {
        pulaar: 'Pullo / Fulɓe',
        fr: 'Un(e) Peul(e) / Des Peuls',
        noteFr: 'Alternance p → f avec suffixe de classe -ɓe',
        noteFf: 'p → f, joofnirde -ɓe',
      },
      {
        pulaar: 'Rawandu / Dawaaɗi',
        fr: 'Chien / Chiens',
        noteFr: 'Alternance r → d',
        noteFf: 'r → d',
      },
      {
        pulaar: 'Debbo / Rewɓe',
        fr: 'Femme / Femmes',
        noteFr: 'Alternance d → r',
        noteFf: 'd → r',
      },
    ],
  },
  {
    id: 'noun_classes',
    titleFr: 'Classes nominales (Pelle inɗe)',
    titleFf: 'Pelle inɗe e nder Pulaar',
    summaryFr:
      'Les noms sont classés par catégories sémantiques et grammaticales repérables à leur suffixe (classe -o pour une personne, -ɓe pour les personnes au pluriel, -ɗam pour les liquides, -ki pour les arbres…).',
    summaryFf:
      'Inɗe ɗee ina peccii e pelle keewɗe tuugiiɗe e joofnirde mum en (-o, -ɓe, -ɗam, -ki…).',
    examples: [
      {
        pulaar: 'ndiyam / kosam / nebam',
        fr: 'eau / lait / huile (beurre)',
        noteFr: 'Classe -ɗam / -am des liquides',
        noteFf: 'Fedde ndiyam (-ɗam / -am)',
      },
      {
        pulaar: 'lekki / ɓokki / mangoroowi',
        fr: 'arbre / baobab / manguier',
        noteFr: 'Classe -ki (arbres, certains objets longs)',
        noteFf: 'Fedde -ki (leɗɗe)',
      },
    ],
  },
];

export const PULAAR_VOCABULARY: VocabItem[] = [
  {
    id: 'v1',
    category: 'greetings',
    fr: 'Comment vas-tu ? (La paix seulement)',
    en: 'How are you? (Peace only)',
    ar: 'كيف حالك؟ (سلام فقط)',
    fuutaTooro: 'No mbadda? — Jam tan!',
    foutaDjalon: 'No marsuɗaa? — Jam tun!',
    fulfuldeEast: 'A jam na? — Jam tan!',
    noteFr: 'Réponse traditionnelle centrée sur « jam » (la paix).',
  },
  {
    id: 'v2',
    category: 'greetings',
    fr: 'Merci beaucoup',
    en: 'Thank you very much',
    ar: 'شكراً جزيلاً',
    fuutaTooro: 'A jaaraama sanne',
    foutaDjalon: 'On jaaraama buy',
    fulfuldeEast: 'Useko / A jaaraama masin',
    noteFr: '« On jaaraama » s’emploie aussi pour le vouvoiement de respect.',
  },
  {
    id: 'v3',
    category: 'family',
    fr: 'La famille / le foyer',
    en: 'Family / household',
    ar: 'العائلة',
    fuutaTooro: 'Ɓesngu / Galle',
    foutaDjalon: 'Ɓeynguure',
    fulfuldeEast: 'Iyalu / Saare',
    noteFr: '« Galle » désigne aussi la maison/concession au Fuuta Tooro.',
  },
  {
    id: 'v4',
    category: 'family',
    fr: 'Mère / Père',
    en: 'Mother / Father',
    ar: 'الأم / الأب',
    fuutaTooro: 'Neene / Baaba',
    foutaDjalon: 'Neene / Baaba',
    fulfuldeEast: 'Daada / Baaba',
    noteFr: '« Yaaya » ou « Inna » sont également employés selon les régions.',
  },
  {
    id: 'v5',
    category: 'nature',
    fr: 'Eau / Lait',
    en: 'Water / Milk',
    ar: 'ماء / حليب',
    fuutaTooro: 'Ndiyam / Kosam',
    foutaDjalon: 'Ndiyan / Kosan',
    fulfuldeEast: 'Ndiyam / Kosam',
    noteFr: 'Au Fouta-Djalon, le -m final devient souvent -n (ndiyan, kosan).',
  },
  {
    id: 'v6',
    category: 'nature',
    fr: 'Vache / Troupeau',
    en: 'Cow / Herd',
    ar: 'بقرة / قطيع',
    fuutaTooro: 'Nagge / Na’i',
    foutaDjalon: 'Nagge / Na’i',
    fulfuldeEast: 'Nagge / Na’i',
    noteFr: 'Mot pan-peul remarquablement stable dans toutes les variantes.',
  },
  {
    id: 'v7',
    category: 'daily',
    fr: 'Je veux apprendre le Pulaar',
    en: 'I want to learn Pulaar',
    ar: 'أريد أن أتعلم اللغة البولارية',
    fuutaTooro: 'Miɗo yiɗi jaŋde Pulaar',
    foutaDjalon: 'Miɗo faalaa janngude Pular',
    fulfuldeEast: 'Miɗo yiɗi ekkitugo Fulfulde',
    noteFr: 'Verbes « vouloir/apprendre » varient sensiblement d’une région à l’autre.',
  },
  {
    id: 'v8',
    category: 'daily',
    fr: 'Aujourd’hui / Demain',
    en: 'Today / Tomorrow',
    ar: 'اليوم / غداً',
    fuutaTooro: 'Hannde / Jaŋngo',
    foutaDjalon: 'Hande / Jaŋngo',
    fulfuldeEast: 'Hande / Jaaŋgo',
    noteFr: '« Jaŋngo » signifie à la fois demain et l’avenir proche.',
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'r1',
    titlePulaar: 'Calminaali Subaka e Galle',
    titleFr: 'Salutations du matin à la maison',
    variantLabel: 'Fuuta Tooro',
    pulaarLines: [
      'Subaka moƴƴo, neene ! No waali ?',
      'Jam tan, ɓiɗɗo am. A waalii e jam ?',
      'Eey, alhamdullilaahi. Miɗo yaha jaŋde hannde.',
      'Yo Allah hokku ma faamu e barke.',
    ],
    frenchLines: [
      'Bonjour maman ! Comment as-tu passé la nuit ?',
      'En paix seulement, mon enfant. As-tu dormi en paix ?',
      'Oui, Dieu merci. Je vais étudier aujourd’hui.',
      'Que Dieu t’accorde compréhension et bénédiction.',
    ],
    vocabHighlights: [
      { word: 'waalde', meaningFr: 'passer la nuit' },
      { word: 'jaŋde', meaningFr: 'étude, école, lecture' },
      { word: 'faamu', meaningFr: 'compréhension' },
    ],
  },
  {
    id: 'r2',
    titlePulaar: 'Teddungal e Pulaagu',
    titleFr: 'Le respect et l’éthique du Pulaagu',
    variantLabel: 'Pan-Pulaar',
    pulaarLines: [
      'Pulaagu ko laawol teddungal, munyal e neɗɗaaku.',
      'Neɗɗo ina foti hormaade mawɓe e sukaaɓe fof.',
      'So aɗa haala, suɓo konnguɗi moƴƴi.',
    ],
    frenchLines: [
      'Le Pulaagu est une voie de respect, de patience et d’humanité.',
      'Chacun doit honorer aussi bien les aînés que les plus jeunes.',
      'Lorsque tu parles, choisis des paroles bienveillantes.',
    ],
    vocabHighlights: [
      { word: 'munyal', meaningFr: 'patience, maîtrise de soi' },
      { word: 'neɗɗaaku', meaningFr: 'humanité, dignité morale' },
      { word: 'hormaade', meaningFr: 'respecter, honorer' },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    questionFr: 'Que signifie « en » par rapport à « min » en Pulaar ?',
    questionFf: 'Hol ko seerndi « en » e « min » e nder Pulaar ?',
    options: [
      '« en » inclut l’interlocuteur (toi et moi), « min » l’exclut',
      '« en » est uniquement au singulier',
      '« min » s’emploie seulement pour les animaux',
      'Il n’y a aucune différence',
    ],
    correctIndex: 0,
    explanationFr: '« En » est le « nous » inclusif (avec la personne à qui l’on parle), tandis que « min » est exclusif.',
    explanationFf: '« En » ina naatna kaaldeteeɗo oo, kono « min » ko minon tan.',
  },
  {
    id: 'q2',
    questionFr: 'Quel mot signifie « langue / idiome » et comporte un « ɗ » implosif ?',
    questionFf: 'Hol helmere firtata « langue » jogiinde harfeere « ɗ » ?',
    options: ['ɗemngal', 'ndiyam', 'nagge', 'galle'],
    correctIndex: 0,
    explanationFr: '« ɗemngal » signifie la langue (organe et idiome).',
    explanationFf: '« ɗemngal » firti ko ɗemngal haala walla ngal e nder hunduko.',
  },
  {
    id: 'q3',
    questionFr: 'Comment dit-on « Une femme / Des femmes » avec l’alternance consonantique ?',
    questionFf: 'No wi’etee « femme / femmes » e mbayliigu harfeere ?',
    options: ['Debbo / Rewɓe', 'Pullo / Fulɓe', 'Ɓiɗɗo / Ɓikkon', 'Nagge / Na’i'],
    correctIndex: 0,
    explanationFr: '« Debbo » (singulier) alterne d → r pour donner « Rewɓe » (pluriel).',
    explanationFf: '« Debbo » ina waylaade gila d fayde r : « Rewɓe ».',
  },
  {
    id: 'q4',
    questionFr: 'Quelle variante utilise couramment « Jam tun! » au lieu de « Jam tan! » ?',
    questionFf: 'Hol calɗi keewɗi wi’de « Jam tun! » e nokku « Jam tan! » ?',
    options: [
      'Pular du Fouta-Djalon (Guinée)',
      'Pulaar du Fuuta Tooro',
      'Fulfulde du Cameroun',
      'Fulfulde du Tchad',
    ],
    correctIndex: 0,
    explanationFr: 'En Guinée (Fouta-Djalon), « tun » correspond à « tan » (seulement) dans les salutations.',
    explanationFf: 'To Fuuta Jaloo (Gine), « tun » ina huutoree e nokku « tan ».',
  },
];
