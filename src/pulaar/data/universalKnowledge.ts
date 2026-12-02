/**
 * Base de Connaissances Universelle Évolutive — PULAAR (Étape 1).
 *
 * Architecture relationnelle extensible (prête pour des milliers de fiches avec pagination,
 * filtres, recherche instantanée et sources datées).
 *
 * Principes d'honnêteté & de fiabilité :
 * - Aucun fait historique, traduction pulaar, chiffre géographique ou vertu médicale inventé.
 * - Convention transparente : 195 États souverains ONU (193 membres + 2 observateurs),
 *   54 États africains membres de l'ONU / 55 membres de l'Union africaine.
 * - Liens croisés directs vers la fiche centrale unique de Papa Malick Dieng depuis :
 *   le Sénégal, Kaolack, Tambacounda et les 13 métiers artistiques & artisanaux liés.
 */

import { PAPA_MALICK_DIENG_CRAFT_IDS, PAPA_MALICK_DIENG_SLUG } from './papaMalickDieng';
import { LIVING_LANGUAGES } from './livingLanguages';

export type KnowledgeSectionId =
  | 'pays'
  | 'villes'
  | 'metiers'
  | 'fruits_objets'
  | 'temps_saisons'
  | 'animaux'
  | 'histoire'
  | 'nature_univers'
  | 'proverbes'
  | 'tiindi'
  | 'langues'
  | 'dimensions'
  | 'souvenirs';

export interface KnowledgeArticle {
  id: string;
  section: 'pays' | 'villes' | 'metiers' | 'histoire' | 'nature_univers';
  subCategory: string;
  titleFr: string;
  titleNative?: string;
  subtitleFr: string;
  summaryFr: string;
  bodyParagraphsFr: string[];
  keyFacts: Array<{ label: string; value: string }>;
  tags: string[];
  /** Cross-link to Papa Malick Dieng Virtual Museum when relevant */
  linkedArtistSlug?: string;
  sourceNote: string;
  updatedAt: string;
}

export interface WorldProverbEntry {
  id: string;
  originGroup: 'Pulaar / Peul' | 'Afrique de l’Ouest' | 'Maghreb & Monde arabe' | 'Europe' | 'Asie' | 'Amériques';
  originDetail: string;
  originalText?: string;
  textFr: string;
  meaningFr: string;
  lifeLessonFr: string;
  authenticity: 'tradition_orale_attestee' | 'reference_classique';
}

export interface TiindiRiddleEntry {
  id: string;
  category: 'Nature & Ciel' | 'Vie quotidienne' | 'Sagesse & Observation' | 'Langue & Mémoire';
  level: 'Accessible' | 'Intermédiaire' | 'Réflexion';
  originNote: string;
  authenticity: 'tradition_orale' | 'devinette_educative';
  questionPulaar?: string;
  questionFr: string;
  hintFr: string;
  answerFr: string;
  answerPulaar?: string;
  lessonFr: string;
}

export interface PulaarDimensionItem {
  number: number;
  titleFr: string;
  subtitleFr: string;
  descriptionFr: string;
  targetSection?: KnowledgeSectionId;
}

// ==================== 1. PAYS DU MONDE (Priorité Afrique + Monde) ====================

export const COUNTRIES_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'senegal',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Sénégal',
    titleNative: 'Senegaal',
    subtitleFr: 'Capitale : Dakar · Afrique de l’Ouest',
    summaryFr:
      'Pays d’Afrique de l’Ouest bordé par l’océan Atlantique, berceau majeur de la langue pulaar (Fuuta Tooro, Sénégal oriental, Fouladou) et de la culture de la teranga (hospitalité).',
    bodyParagraphsFr: [
      'Le Sénégal s’étend des rives du fleuve Sénégal au nord jusqu’aux forêts verdoyantes de Casamance au sud, et de la presqu’île du Cap-Vert jusqu’aux grandes savanes de Tambacounda et de Kédougou à l’est.',
      'Riche de plus de vingt langues nationales (wolof, pulaar, sérère, diola, malinké, soninké, hassanya, bassari…), le pays abrite des sites inscrits au patrimoine mondial de l’UNESCO : l’île de Gorée, Saint-Louis, le parc national du Niokolo-Koba, les cercles mégalithiques de Sénégambie, le delta du Saloum et le Pays bassari.',
      'Sa vie artistique est portée autant par les grandes capitales que par des maîtres créateurs enracinés en région, comme l’artiste pluridisciplinaire Papa Malick Dieng à Tambacounda.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Dakar' },
      { label: 'Superficie', value: '196 712 km²' },
      { label: 'Monnaie', value: 'Franc CFA (XOF)' },
      { label: 'Langues', value: 'Français, Wolof, Pulaar, Sérère, Diola, Malinké, Soninké…' },
      { label: 'Frontières', value: 'Mauritanie, Mali, Guinée, Guinée-Bissau, Gambie' },
    ],
    tags: ['Afrique', 'Sénégal', 'Fuuta Tooro', 'Tambacounda', 'Kaolack', 'Teranga', 'Pulaar'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Données géographiques de référence (ONU / UNESCO)',
    updatedAt: '2026',
  },
  {
    id: 'mauritanie',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Mauritanie',
    titleNative: 'Muritani · موريتانيا',
    subtitleFr: 'Capitale : Nouakchott · Pont entre Maghreb et Sahel',
    summaryFr:
      'Trait d’union entre le Sahara et la vallée du fleuve Sénégal, la Mauritanie abrite d’importantes communautés pulaar (rive droite du Fuuta Tooro : Kaédi, Boghé, Bababé, Rosso) et les cités anciennes de Chinguetti et Ouadane.',
    bodyParagraphsFr: [
      'La vallée du fleuve Sénégal constitue le cœur agricole et historique partagé par les populations pulaar, soninké, wolof et maures.',
      'Les bibliothèques anciennes de Chinguetti, classées au patrimoine mondial de l’UNESCO, conservent des siècles de manuscrits scientifiques, juridiques et poétiques.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Nouakchott' },
      { label: 'Superficie', value: '1 030 700 km²' },
      { label: 'Monnaie', value: 'Ouguiya (MRU)' },
      { label: 'Langues', value: 'Arabe, Pulaar, Soninké, Wolof, Français' },
    ],
    tags: ['Afrique', 'Mauritanie', 'Fuuta Tooro', 'Kaédi', 'Boghé', 'Chinguetti'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'guinee',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Guinée',
    titleNative: 'Gine',
    subtitleFr: 'Capitale : Conakry · Château d’eau de l’Afrique de l’Ouest',
    summaryFr:
      'Berceau du massif du Fouta-Djalon, la Guinée voit naître les fleuves Sénégal, Niger et Gambie. Le pular y est parlé par des millions de locuteurs et y a vu naître l’alphabet Adlam en 1989.',
    bodyParagraphsFr: [
      'Les hauts plateaux du Fouta-Djalon (Labé, Timbo, Dalaba, Pita, Mamou) sont célèbres pour leurs cascades, leur climat frais et leur immense patrimoine littéraire et poétique en pular.',
      'Le pays rassemble quatre grandes régions naturelles : la Basse-Guinée, la Moyenne-Guinée (Fouta-Djalon), la Haute-Guinée et la Guinée forestière.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Conakry' },
      { label: 'Superficie', value: '245 857 km²' },
      { label: 'Monnaie', value: 'Franc guinéen (GNF)' },
      { label: 'Langues', value: 'Français, Pular, Malinké, Soussou, Kissi, Guerzé, Toma' },
    ],
    tags: ['Afrique', 'Guinée', 'Fouta-Djalon', 'Labé', 'Adlam', 'Pular'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'mali',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Mali',
    titleNative: 'Maali',
    subtitleFr: 'Capitale : Bamako · Terres d’empires et de manuscrits',
    summaryFr:
      'Héritier des empires du Ghana, du Mali, du Songhaï et du Macina (Maasina), le Mali est un haut lieu du patrimoine africain avec Tombouctou, Djenné et les falaises de Bandiagara.',
    bodyParagraphsFr: [
      'Dans le delta intérieur du fleuve Niger (Mopti, Djenné, Hamdallaye), le fulfulde du Maasina occupe une place historique majeure aux côtés du bamanankan, du songhaï, du dogon, du soninké et du tamasheq.',
      'La Grande Mosquée de Djenné et les manuscrits de Tombouctou témoignent du rayonnement architectural et savant de la région.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Bamako' },
      { label: 'Superficie', value: '1 241 238 km²' },
      { label: 'Monnaie', value: 'Franc CFA (XOF)' },
      { label: 'Langues', value: 'Bambara, Fulfulde, Soninké, Songhaï, Tamasheq, Dogon…' },
    ],
    tags: ['Afrique', 'Mali', 'Macina', 'Tombouctou', 'Djenné', 'Mopti', 'Fulfulde'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'gambie',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Gambie',
    titleNative: 'Gammbi',
    subtitleFr: 'Capitale : Banjul · Le long du fleuve Gambie',
    summaryFr:
      'Plus petit État d’Afrique continentale, la Gambie s’étire de part et d’autre du fleuve Gambie et partage histoire, familles et langues (pulaar, mandinka, wolof, jola) avec le Sénégal.',
    bodyParagraphsFr: [
      'Le fleuve Gambie structure la vie économique, la pêche et les échanges commerciaux de tout le pays.',
      'L’île Kunta Kinteh (James Island) et les cercles mégalithiques de Wassu sont inscrits au patrimoine mondial de l’UNESCO.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Banjul' },
      { label: 'Superficie', value: '11 295 km²' },
      { label: 'Monnaie', value: 'Dalasi (GMD)' },
      { label: 'Langues', value: 'Anglais, Mandinka, Pulaar, Wolof, Diola, Serahuli' },
    ],
    tags: ['Afrique', 'Gambie', 'Banjul', 'Sénégambie', 'Pulaar'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'niger',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Niger',
    titleNative: 'Niiser',
    subtitleFr: 'Capitale : Niamey · Sahel et Sahara',
    summaryFr:
      'Vaste pays sahélo-saharien traversé par le fleuve Niger, célèbre pour la cité historique d’Agadez, les cultures haoussa, zarma, touarègue et fulfulde (dont les éleveurs Wodaabe).',
    bodyParagraphsFr: [
      'Niamey accueillit en 1978 la réunion internationale ayant adopté l’Alphabet africain de référence, essentiel à l’orthographe moderne du pulaar/fulfulde.',
      'Le massif de l’Aïr et le désert du Ténéré comptent parmi les paysages les plus majestueux du continent.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Niamey' },
      { label: 'Superficie', value: '1 267 000 km²' },
      { label: 'Monnaie', value: 'Franc CFA (XOF)' },
      { label: 'Langues', value: 'Hausa, Zarma-Songhaï, Fulfulde, Tamasheq, Kanouri…' },
    ],
    tags: ['Afrique', 'Niger', 'Niamey', 'Agadez', 'Fulfulde'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'cameroun',
    section: 'pays',
    subCategory: 'Afrique centrale',
    titleFr: 'Cameroun',
    titleNative: 'Kamerun',
    subtitleFr: 'Capitale : Yaoundé · « L’Afrique en miniature »',
    summaryFr:
      'Surnommé « l’Afrique en miniature » pour sa diversité de climats et de cultures, le Cameroun abrite dans son Grand Nord (Adamaoua, Nord, Extrême-Nord) un grand foyer historique du fulfulde.',
    bodyParagraphsFr: [
      'Des plages atlantiques et du mont Cameroun aux forêts équatoriales du Sud et aux hauts plateaux de l’Adamaoua (Ngaoundéré, Garoua, Maroua), le pays rassemble plus de 250 langues vivantes.',
      'Le fulfulde joue un rôle majeur de langue d’échange et de culture dans tout le nord du pays.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Yaoundé' },
      { label: 'Superficie', value: '475 442 km²' },
      { label: 'Monnaie', value: 'Franc CFA (XAF)' },
      { label: 'Langues', value: 'Français, Anglais, Fulfulde, Ewondo, Douala, Bamiléké…' },
    ],
    tags: ['Afrique', 'Cameroun', 'Adamaoua', 'Ngaoundéré', 'Fulfulde'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'nigeria',
    section: 'pays',
    subCategory: 'Afrique de l’Ouest',
    titleFr: 'Nigeria',
    titleNative: 'Nijeeriya',
    subtitleFr: 'Capitale : Abuja · Pays le plus peuplé d’Afrique',
    summaryFr:
      'Géant démographique, culturel et artistique d’Afrique (littérature, cinéma, musique, bronzes d’Ife et du Bénin), le Nigeria compte des millions de locuteurs du fulfulde dans le Nord (Sokoto, Kano, Adamawa).',
    bodyParagraphsFr: [
      'Plus de 500 langues coexistent au Nigeria, notamment le haoussa, le yoruba, l’igbo et le fulfulde.',
      'Son patrimoine historique réunit les royaumes d’Ife, du Bénin, du Kanem-Bornou et le califat historique de Sokoto.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Abuja (métropole : Lagos)' },
      { label: 'Superficie', value: '923 768 km²' },
      { label: 'Monnaie', value: 'Naira (NGN)' },
      { label: 'Langues', value: 'Anglais, Hausa, Yoruba, Igbo, Fulfulde et +500 langues' },
    ],
    tags: ['Afrique', 'Nigeria', 'Abuja', 'Sokoto', 'Fulfulde'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'maroc',
    section: 'pays',
    subCategory: 'Afrique du Nord',
    titleFr: 'Maroc',
    titleNative: 'المغرب · ⵍⵎⵖⵔⵉⴱ',
    subtitleFr: 'Capitale : Rabat · Carrefour atlantique, méditerranéen et saharien',
    summaryFr:
      'Pays d’Afrique du Nord réputé pour ses médinas millénaires (Fès, Marrakech, Meknès), ses arts de la céramique, du cuir et du bois sculpté, et ses liens séculaires avec l’Afrique de l’Ouest.',
    bodyParagraphsFr: [
      'La bibliothèque et université Al Quaraouiyine de Fès (fondée au IXe siècle par Fatima al-Fihri) est l’un des plus anciens centres d’enseignement du monde.',
      'L’arabe et l’amazigh (écrit en Tifinagh) sont les deux langues officielles du royaume.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Rabat' },
      { label: 'Superficie', value: '446 550 km² (hors territoires contestés ONU)' },
      { label: 'Monnaie', value: 'Dirham marocain (MAD)' },
      { label: 'Langues', value: 'Arabe, Amazigh (Tamazight), Français' },
    ],
    tags: ['Afrique', 'Maroc', 'Rabat', 'Fès', 'Tifinagh', 'Artisanat'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'ethiopie',
    section: 'pays',
    subCategory: 'Afrique de l’Est',
    titleFr: 'Éthiopie',
    titleNative: 'ኢትዮጵያ',
    subtitleFr: 'Capitale : Addis-Abeba · Siège de l’Union africaine',
    summaryFr:
      'Hauts plateaux de la Corne de l’Afrique, berceau du café arabica, des églises rupestres de Lalibela et d’une écriture africaine millénaire (Ge’ez).',
    bodyParagraphsFr: [
      'L’Éthiopie possède l’une des plus anciennes traditions d’État souverain et d’écriture continue sur le continent africain.',
      'Addis-Abeba abrite le siège de l’Union africaine, symbole d’unité continentale.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Addis-Abeba' },
      { label: 'Superficie', value: '1 104 300 km²' },
      { label: 'Monnaie', value: 'Birr éthiopien (ETB)' },
      { label: 'Langues', value: 'Amharique, Oromo, Tigrigna, Somali, Afar…' },
    ],
    tags: ['Afrique', 'Éthiopie', 'Addis-Abeba', 'Lalibela', 'Union africaine'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'egypte',
    section: 'pays',
    subCategory: 'Afrique du Nord',
    titleFr: 'Égypte',
    titleNative: 'مصر',
    subtitleFr: 'Capitale : Le Caire · Vallée du Nil',
    summaryFr:
      'Terre de la civilisation pharaonique, des pyramides de Gizeh, des temples de Louxor et de la bibliothèque d’Alexandrie, nourrie depuis des millénaires par le Nil.',
    bodyParagraphsFr: [
      'La vallée du Nil a vu naître l’écriture hiéroglyphique, la géométrie pratique, la médecine antique et une architecture monumentale admirée dans le monde entier.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Le Caire' },
      { label: 'Superficie', value: '1 001 450 km²' },
      { label: 'Monnaie', value: 'Livre égyptienne (EGP)' },
      { label: 'Langues', value: 'Arabe' },
    ],
    tags: ['Afrique', 'Égypte', 'Nil', 'Pyramides', 'Histoire'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'afrique-du-sud',
    section: 'pays',
    subCategory: 'Afrique australe',
    titleFr: 'Afrique du Sud',
    titleNative: 'South Africa · uMzantsi Afrika',
    subtitleFr: 'Capitales : Pretoria, Le Cap, Bloemfontein · Nation arc-en-ciel',
    summaryFr:
      'Située à la rencontre des océans Atlantique et Indien, l’Afrique du Sud reconnaît 12 langues officielles (dont la langue des signes sud-africaine depuis 2023).',
    bodyParagraphsFr: [
      'Marquée par la lutte historique contre l’apartheid et la figure de Nelson Mandela, elle incarne la pluralité linguistique et culturelle de l’Afrique australe.',
    ],
    keyFacts: [
      { label: 'Capitales', value: 'Pretoria (adm.), Le Cap (lég.), Bloemfontein (jud.)' },
      { label: 'Superficie', value: '1 221 037 km²' },
      { label: 'Monnaie', value: 'Rand (ZAR)' },
      { label: 'Langues', value: '12 langues officielles (Zoulou, Xhosa, Anglais, SASL…)' },
    ],
    tags: ['Afrique', 'Afrique du Sud', 'Langue des signes', 'Nelson Mandela'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'france',
    section: 'pays',
    subCategory: 'Europe',
    titleFr: 'France',
    titleNative: 'France',
    subtitleFr: 'Capitale : Paris · Europe occidentale & Outre-mer',
    summaryFr:
      'Pays d’Europe occidentale et d’outre-mer relié à l’Afrique et au monde par l’histoire, la francophonie et d’importantes diasporas africaines et pulaar.',
    bodyParagraphsFr: [
      'Connue pour son patrimoine architectural, littéraire, scientifique et gastronomique, la France rassemble des territoires en Europe, dans les Caraïbes, l’océan Indien et le Pacifique.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Paris' },
      { label: 'Superficie', value: 'env. 643 801 km² (avec outre-mer)' },
      { label: 'Monnaie', value: 'Euro (€)' },
      { label: 'Langues', value: 'Français et langues régionales (breton, basque, corse, créoles…)' },
    ],
    tags: ['Europe', 'France', 'Paris', 'Francophonie'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'japon',
    section: 'pays',
    subCategory: 'Asie',
    titleFr: 'Japon',
    titleNative: '日本 (Nihon)',
    subtitleFr: 'Capitale : Tokyo · Archipel d’Asie de l’Est',
    summaryFr:
      'Archipel volcanique alliant artisanat séculaire (céramique, bois, papier washi), respect des saisons et innovations technologiques.',
    bodyParagraphsFr: [
      'La culture japonaise accorde une haute estime aux maîtres artisans — parfois honorés comme « Trésors nationaux vivants » — faisant écho au respect dû aux maîtres de la matière partout dans le monde.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Tokyo' },
      { label: 'Superficie', value: '377 975 km²' },
      { label: 'Monnaie', value: 'Yen (JPY)' },
      { label: 'Langues', value: 'Japonais (et langues autochtones aïnou et ryūkyū)' },
    ],
    tags: ['Asie', 'Japon', 'Tokyo', 'Artisanat', 'Céramique'],
    sourceNote: 'ONU / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'bresil',
    section: 'pays',
    subCategory: 'Amériques',
    titleFr: 'Brésil',
    titleNative: 'Brasil',
    subtitleFr: 'Capitale : Brasília · Amazonie et métissage afro-américain',
    summaryFr:
      'Plus grand pays d’Amérique du Sud, abritant la majeure partie de la forêt amazonienne et un immense héritage culturel afro-brésilien (Bahia, musique, arts).',
    bodyParagraphsFr: [
      'Le Brésil témoigne de liens culturels, musicaux et linguistiques profonds avec l’Afrique, ainsi que d’une grande diversité de peuples autochtones d’Amazonie.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Brasília' },
      { label: 'Superficie', value: '8 515 767 km²' },
      { label: 'Monnaie', value: 'Réal brésilien (BRL)' },
      { label: 'Langues', value: 'Portugais et plus de 150 langues autochtones' },
    ],
    tags: ['Amériques', 'Brésil', 'Amazonie', 'Culture'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'inde',
    section: 'pays',
    subCategory: 'Asie',
    titleFr: 'Inde',
    titleNative: 'भारत (Bhārat)',
    subtitleFr: 'Capitale : New Delhi · Sous-continent aux mille langues',
    summaryFr:
      'Civilisation millénaire d’Asie du Sud marquée par les mathématiques (invention du zéro), la diversité linguistique (22 langues constitutionnelles et des centaines de langues régionales) et l’artisanat.',
    bodyParagraphsFr: [
      'Du massif de l’Himalaya à l’océan Indien, l’Inde déploie une richesse extraordinaire d’écritures (Devanagari, Tamoul, Bengali…), de textiles, d’épices et de philosophies.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'New Delhi' },
      { label: 'Superficie', value: '3 287 263 km²' },
      { label: 'Monnaie', value: 'Roupie indienne (INR)' },
      { label: 'Langues', value: 'Hindi, Anglais, 22 langues reconnues et des centaines de langues locales' },
    ],
    tags: ['Asie', 'Inde', 'Devanagari', 'Sciences'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'canada',
    section: 'pays',
    subCategory: 'Amériques',
    titleFr: 'Canada',
    titleNative: 'Canada',
    subtitleFr: 'Capitale : Ottawa · Amérique du Nord',
    summaryFr:
      'Deuxième plus vaste pays du monde, bilingue (français et anglais) et terre des Premières Nations, des Inuits (Inuktitut) et des Métis.',
    bodyParagraphsFr: [
      'Le Canada accueille également une diaspora africaine et sénégalaise très active, notamment au Québec et en Ontario.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Ottawa' },
      { label: 'Superficie', value: '9 984 670 km²' },
      { label: 'Monnaie', value: 'Dollar canadien (CAD)' },
      { label: 'Langues', value: 'Anglais, Français, Inuktitut, Cri et langues autochtones' },
    ],
    tags: ['Amériques', 'Canada', 'Francophonie', 'Inuktitut'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
  {
    id: 'nouvelle-zelande',
    section: 'pays',
    subCategory: 'Océanie',
    titleFr: 'Nouvelle-Zélande (Aotearoa)',
    titleNative: 'Aotearoa',
    subtitleFr: 'Capitale : Wellington · Océanie',
    summaryFr:
      'Archipel du Pacifique Sud reconnu pour ses paysages montagneux et marins, sa culture māori (sculpture sur bois whakairo) et la reconnaissance officielle de la langue des signes néo-zélandaise.',
    bodyParagraphsFr: [
      'Aotearoa (« terre du long nuage blanc ») est un exemple mondial de revitalisation d’une langue autochtone et d’inclusion linguistique.',
    ],
    keyFacts: [
      { label: 'Capitale', value: 'Wellington' },
      { label: 'Superficie', value: '268 021 km²' },
      { label: 'Monnaie', value: 'Dollar néo-zélandais (NZD)' },
      { label: 'Langues', value: 'Anglais, Te Reo Māori, NZSL (langue des signes)' },
    ],
    tags: ['Océanie', 'Nouvelle-Zélande', 'Māori', 'Sculpture'],
    sourceNote: 'ONU',
    updatedAt: '2026',
  },
];

// ==================== 2. VILLES & VILLAGES DU MONDE ====================

export const CITIES_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'tambacounda',
    section: 'villes',
    subCategory: 'Sénégal — Sénégal oriental',
    titleFr: 'Tambacounda',
    titleNative: 'Tambaakundaa',
    subtitleFr: 'Capitale du Sénégal oriental · Carrefour de peuples et d’arts',
    summaryFr:
      'Grande ville chaleureuse du Sénégal oriental, porte d’entrée du parc national du Niokolo-Koba et ville d’atelier de l’artiste pionnier pluridisciplinaire Papa Malick Dieng.',
    bodyParagraphsFr: [
      'Située sur l’axe historique reliant Dakar au Mali (ligne du chemin de fer Dakar-Niger) et au carrefour des routes vers la Guinée et la Gambie, Tambacounda est un lieu de rencontre vivant entre cultures pulaar, mandingue, wolof, soninké, bassari et bédik.',
      'Sa lumière dorée, ses terres de latérite, ses baobabs et ses marchés animés nourrissent une vie artisanale et artistique riche. C’est à Tambacounda que Papa Malick Dieng façonne le bois, le métal, l’argile, le ciment, le cuir, le papier et la couleur.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal' },
      { label: 'Région', value: 'Tambacounda (Sénégal oriental)' },
      { label: 'Patrimoine proche', value: 'Parc national du Niokolo-Koba (UNESCO)' },
      { label: 'Artiste mis à l’honneur', value: 'Papa Malick Dieng' },
    ],
    tags: ['Tambacounda', 'Sénégal', 'Niokolo-Koba', 'Papa Malick Dieng', 'Artisanat'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Référence géographique Sénégal / UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'kaolack',
    section: 'villes',
    subCategory: 'Sénégal — Bassin du Saloum',
    titleFr: 'Kaolack',
    titleNative: 'Kawlak',
    subtitleFr: 'Cité du Saloum · Ville natale de Papa Malick Dieng',
    summaryFr:
      'Grande ville carrefour du centre-ouest du Sénégal sur les rives du fleuve Saloum, réputée pour son grand marché couvert, ses salines et son rayonnement spirituel (Médina Baye). Ville natale de Papa Malick Dieng (5 juillet 1955).',
    bodyParagraphsFr: [
      'Héritière de l’histoire du royaume du Saloum, Kaolack relie Dakar, la Gambie, le Sine et le Sénégal oriental.',
      'Son architecture commerciale, ses marais salants et son dynamisme artisanal et intellectuel en font l’une des villes majeures du Sénégal.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal' },
      { label: 'Région', value: 'Kaolack (Saloum)' },
      { label: 'Repère culturel', value: 'Grand marché de Kaolack, Médina Baye, salines du Saloum' },
      { label: 'Personnalité liée', value: 'Papa Malick Dieng (né le 5 juillet 1955)' },
    ],
    tags: ['Kaolack', 'Saloum', 'Sénégal', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Référence géographique Sénégal',
    updatedAt: '2026',
  },
  {
    id: 'matam',
    section: 'villes',
    subCategory: 'Sénégal — Fuuta Tooro',
    titleFr: 'Matam',
    titleNative: 'Maatam',
    subtitleFr: 'Cœur du Fuuta Tooro sur le fleuve Sénégal',
    summaryFr:
      'Capitale régionale du nord-est du Sénégal, haut lieu historique et vivant de la langue pulaar, de la poésie orale et de la vallée du fleuve.',
    bodyParagraphsFr: [
      'Avec ses villages riverains, ses cultures de décrue (waalo) et ses pâturages du jeeri, Matam incarne la vitalité du Fuuta Tooro et la solidarité de sa diaspora à travers le monde.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal' },
      { label: 'Région', value: 'Matam (Fuuta Tooro)' },
      { label: 'Fleuve', value: 'Fleuve Sénégal' },
    ],
    tags: ['Matam', 'Fuuta Tooro', 'Pulaar', 'Sénégal'],
    sourceNote: 'Référence géographique Sénégal',
    updatedAt: '2026',
  },
  {
    id: 'podor',
    section: 'villes',
    subCategory: 'Sénégal — Fuuta Tooro',
    titleFr: 'Podor',
    titleNative: 'Podoor',
    subtitleFr: 'Cité historique sur l’île à Morphil',
    summaryFr:
      'Ville historique du nord du Sénégal au bord du fleuve, liée au royaume du Tekrour et au Fuuta Tooro, célèbre pour ses quais anciens et sa vie musicale et culturelle.',
    bodyParagraphsFr: [
      'Située sur l’île à Morphil, Podor conserve une mémoire pluriséculaire de commerce fluvial, de savoirs coraniques et de chants pulaar.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal' },
      { label: 'Région', value: 'Saint-Louis (Département de Podor)' },
      { label: 'Patrimoine', value: 'Quais anciens, Fort de Podor, mémoire du Tekrour' },
    ],
    tags: ['Podor', 'Tekrour', 'Fuuta Tooro', 'Pulaar'],
    sourceNote: 'Référence géographique Sénégal',
    updatedAt: '2026',
  },
  {
    id: 'saint-louis',
    section: 'villes',
    subCategory: 'Sénégal — Embouchure du fleuve',
    titleFr: 'Saint-Louis (Ndar)',
    titleNative: 'Ndar',
    subtitleFr: 'Île classée au patrimoine mondial de l’UNESCO',
    summaryFr:
      'Ancienne capitale située sur une île à l’embouchure du fleuve Sénégal, célèbre pour le pont Faidherbe, son architecture historique et son festival international de jazz.',
    bodyParagraphsFr: [
      'Ndar unit l’océan Atlantique, la Langue de Barbarie et le fleuve Sénégal dans une atmosphère unique de pêche, de musique et de lettres.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal' },
      { label: 'Inscription', value: 'Patrimoine mondial UNESCO (2000)' },
    ],
    tags: ['Saint-Louis', 'Ndar', 'UNESCO', 'Sénégal'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'labe',
    section: 'villes',
    subCategory: 'Guinée — Fouta-Djalon',
    titleFr: 'Labé',
    titleNative: 'Labe',
    subtitleFr: 'Grande cité culturelle du Fouta-Djalon',
    summaryFr:
      'Chef-lieu de la Moyenne-Guinée perché sur les plateaux verdoyants du Fouta-Djalon, foyer majeur de la langue pular, du miel de montagne et de l’artisanat textile (leppi).',
    bodyParagraphsFr: [
      'Réputée pour la fraîcheur de son climat et la beauté de ses chutes d’eau voisines (Saala, Kambadaga), Labé perpétue une riche tradition poétique et savante.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Guinée' },
      { label: 'Région', value: 'Fouta-Djalon (Moyenne-Guinée)' },
      { label: 'Savoir-faire', value: 'Teinture indigo leppi, vannerie, agriculture de plateau' },
    ],
    tags: ['Labé', 'Fouta-Djalon', 'Guinée', 'Pular'],
    sourceNote: 'Référence géographique Guinée',
    updatedAt: '2026',
  },
  {
    id: 'kaedi',
    section: 'villes',
    subCategory: 'Mauritanie — Gorgol',
    titleFr: 'Kaédi',
    titleNative: 'Kayhayɗi',
    subtitleFr: 'Cité du fleuve Sénégal et d’architecture de terre',
    summaryFr:
      'Chef-lieu du Gorgol en Mauritanie, grand centre culturel pulaar et soninké sur la rive droite du fleuve Sénégal, célèbre notamment pour l’architecture en briques de terre de son hôpital (prix Aga Khan).',
    bodyParagraphsFr: [
      'Carrefour agricole et commercial du sud mauritanien, Kaédi entretient des liens familiaux et linguistiques quotidiens avec toute la vallée du Fuuta Tooro.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Mauritanie' },
      { label: 'Région', value: 'Gorgol' },
      { label: 'Architecture', value: 'Hôpital régional de Kaédi (briques de terre cuite)' },
    ],
    tags: ['Kaédi', 'Mauritanie', 'Fuuta Tooro', 'Pulaar'],
    sourceNote: 'Référence géographique Mauritanie',
    updatedAt: '2026',
  },
  {
    id: 'djenne',
    section: 'villes',
    subCategory: 'Mali — Delta intérieur du Niger',
    titleFr: 'Djenné',
    titleNative: 'Jenne',
    subtitleFr: 'Cité millénaire en terre crue (UNESCO)',
    summaryFr:
      'L’une des plus anciennes cités d’Afrique subsaharienne, célèbre pour sa Grande Mosquée en banco, son grand marché du lundi et son art des maçons traditionnels.',
    bodyParagraphsFr: [
      'Chaque année, le « crépissage » collectif de la Grande Mosquée rassemble toute la communauté dans un moment de solidarité et de transmission des savoir-faire bâtisseurs.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Mali' },
      { label: 'Inscription', value: 'Patrimoine mondial UNESCO (1988)' },
    ],
    tags: ['Djenné', 'Mali', 'Architecture', 'UNESCO'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'tombouctou',
    section: 'villes',
    subCategory: 'Mali — Porte du Sahara',
    titleFr: 'Tombouctou',
    titleNative: 'Tumbutu',
    subtitleFr: 'Cité des manuscrits et de l’université de Sankoré',
    summaryFr:
      'Symbole universel du savoir africain médiéval, Tombouctou conserve des centaines de milliers de manuscrits anciens en astronomie, médecine, droit, poésie et diplomatie.',
    bodyParagraphsFr: [
      'Point de rencontre des caravanes sahariennes et du fleuve Niger, elle a accueilli des savants venus de toute l’Afrique du Nord et de l’Ouest.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Mali' },
      { label: 'Patrimoine', value: 'Mosquées de Djingareyber, Sankoré et Sidi Yahia (UNESCO)' },
    ],
    tags: ['Tombouctou', 'Mali', 'Manuscrits', 'Histoire', 'UNESCO'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'ngaoundere',
    section: 'villes',
    subCategory: 'Cameroun — Adamaoua',
    titleFr: 'Ngaoundéré',
    titleNative: 'Ngawndere',
    subtitleFr: 'Capitale du plateau de l’Adamaoua',
    summaryFr:
      'Grande ville du nord du Cameroun nichée à plus de 1 100 mètres d’altitude, haut lieu du lamidat historique, de l’élevage pastoral et de la langue fulfulde.',
    bodyParagraphsFr: [
      'Ngaoundéré est le point de rencontre entre les forêts du sud et les savanes sahéliennes du nord, marquée par l’artisanat du cuir, la cavalerie traditionnelle et la poésie fulfulde.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Cameroun' },
      { label: 'Région', value: 'Adamaoua' },
    ],
    tags: ['Ngaoundéré', 'Cameroun', 'Adamaoua', 'Fulfulde'],
    sourceNote: 'Référence géographique Cameroun',
    updatedAt: '2026',
  },
  {
    id: 'goree',
    section: 'villes',
    subCategory: 'Sénégal — Île de mémoire',
    titleFr: 'Île de Gorée',
    titleNative: 'Beer (Gorée)',
    subtitleFr: 'Haut lieu mondial de mémoire (UNESCO)',
    summaryFr:
      'Petite île au large de Dakar classée dès 1978 au patrimoine mondial de l’UNESCO, dédiée à la mémoire de la traite atlantique et au dialogue entre les peuples.',
    bodyParagraphsFr: [
      'Aujourd’hui sans voitures, ses ruelles couleur ocre accueillent musées, ateliers d’artistes et visiteurs venus du monde entier se recueillir.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Sénégal (au large de Dakar)' },
      { label: 'Inscription', value: 'Patrimoine mondial UNESCO (1978)' },
    ],
    tags: ['Gorée', 'Sénégal', 'UNESCO', 'Mémoire'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'timbo',
    section: 'villes',
    subCategory: 'Guinée — Village historique du Fouta-Djalon',
    titleFr: 'Timbo',
    titleNative: 'Timbo',
    subtitleFr: 'Ancienne capitale politique et spirituelle du Fouta-Djalon',
    summaryFr:
      'Village historique emblématique de la préfecture de Mamou en Guinée, qui fut la capitale de l’Almamiyat du Fouta-Djalon du XVIIIe au XIXe siècle.',
    bodyParagraphsFr: [
      'Riche de sa mémoire institutionnelle et de sa mosquée historique, Timbo rappelle que les villages ruraux portent autant d’histoire universelle que les grandes métropoles.',
    ],
    keyFacts: [
      { label: 'Pays', value: 'Guinée' },
      { label: 'Région', value: 'Mamou (Fouta-Djalon)' },
    ],
    tags: ['Timbo', 'Village', 'Fouta-Djalon', 'Histoire', 'Pular'],
    sourceNote: 'Histoire de l’Afrique de l’Ouest',
    updatedAt: '2026',
  },
];

// ==================== 3. MÉTIERS & SAVOIR-FAIRE (dont les 13 métiers reliés à Papa Malick Dieng) ====================

const ARTISTIC_CRAFT_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'sculpteur-bois',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpteur sur bois',
    titleNative: 'Sehoowo leɗɗe',
    subtitleFr: 'Façonner la mémoire et le mouvement dans le bois',
    summaryFr:
      'Artisan et artiste qui taille, creuse, assemble et polit des essences de bois pour créer des sculptures, reliefs, objets d’art ou pièces architecturales.',
    bodyParagraphsFr: [
      'Le sculpteur sur bois lit d’abord le fil, les nœuds et la densité de la bille avant d’utiliser l’herminette, les gouges, les ciseaux et le maillet.',
      'En Afrique de l’Ouest comme dans le monde entier, la sculpture sur bois unit maîtrise technique, patience et regard poétique sur la nature.',
    ],
    keyFacts: [
      { label: 'Outils clés', value: 'Herminette, gouges, ciseaux à bois, râpes, maillet' },
      { label: 'Qualités', value: 'Patience, sens des volumes, connaissance des essences' },
    ],
    tags: ['Sculpture', 'Bois', 'Artisanat', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'sculpteur-metal',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpteur sur métal',
    titleNative: 'Sehoowo njamndi',
    subtitleFr: 'Donner grâce et légèreté au métal',
    summaryFr:
      'Artiste qui découpe, cintre, martèle, soude ou assemble différents métaux pour réaliser des œuvres expressives et durables.',
    bodyParagraphsFr: [
      'La sculpture sur métal demande une alliance rare de précision technique, de sécurité en atelier et d’imagination plastique pour transformer des tiges, tôles ou pièces métalliques en formes vivantes.',
    ],
    keyFacts: [
      { label: 'Matières', value: 'Fer, acier, cuivre, laiton, métaux recyclés' },
      { label: 'Techniques', value: 'Martelage, pliage, assemblage, soudure, patine' },
    ],
    tags: ['Sculpture', 'Métal', 'Atelier', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'sculpteur-fer-forgeron',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpteur sur fer / Forgeron artistique',
    titleNative: 'Baylo naalanke',
    subtitleFr: 'Dialogue ancestral entre la forge, le feu et l’art',
    summaryFr:
      'Maître du fer qui travaille le métal à chaud ou à froid sur l’enclume pour façonner des sculptures, ferronneries et créations originales.',
    bodyParagraphsFr: [
      'Dans les sociétés sahéliennes et ouest-africaines, les forgerons (wayluɓe) sont traditionnellement respectés comme maîtres de la transformation de la matière par le feu.',
    ],
    keyFacts: [
      { label: 'Outils clés', value: 'Forge, enclume, marteaux, pinces, burins' },
      { label: 'Qualités', value: 'Maîtrise du feu, endurance, précision du geste' },
    ],
    tags: ['Fer', 'Forgeron', 'Baylo', 'Sculpture', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'peintre',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Peintre',
    titleNative: 'Pentoowo',
    subtitleFr: 'Raconter le monde par la couleur, la lumière et la texture',
    summaryFr:
      'Artiste visuel qui compose sur toile, bois, mur ou papier à l’aide de pigments, d’ocres, d’huiles, d’acryliques ou de techniques mixtes.',
    bodyParagraphsFr: [
      'La peinture explore le portrait, le paysage, la mémoire collective, l’abstraction et les couleurs de la terre, révélant l’invisible dans le quotidien.',
    ],
    keyFacts: [
      { label: 'Supports', value: 'Toile, bois, papier, mur, supports mixtes' },
      { label: 'Qualités', value: 'Sens des couleurs, composition, observation' },
    ],
    tags: ['Peinture', 'Couleur', 'Beaux-Arts', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'plasticien',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Artiste plasticien',
    titleNative: 'Naalanke tagoowo',
    subtitleFr: 'Unir plusieurs matières au service d’une vision',
    summaryFr:
      'Créateur contemporain ou traditionnel qui invente des formes en combinant librement sculpture, peinture, modelage, assemblage et matières naturelles.',
    bodyParagraphsFr: [
      'L’artiste plasticien ne s’enferme pas dans un seul matériau : il choisit la matière exacte que réclame son idée.',
    ],
    keyFacts: [
      { label: 'Étymologie', value: 'Du grec plastikos (« modeler, donner forme »)' },
      { label: 'Démarche', value: 'Recherche de formes, dialogue entre matières' },
    ],
    tags: ['Plasticien', 'Art', 'Création', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'sculpture-ciment',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpture sur ciment',
    titleNative: 'Sehugol simaa',
    subtitleFr: 'Modelage durable pour œuvres extérieures et monumentales',
    summaryFr:
      'Technique sculpturale consistant à armer, modeler et tailler le mortier de ciment avant sa prise complète pour créer des œuvres résistantes aux éléments.',
    bodyParagraphsFr: [
      'Très appréciée en Afrique de l’Ouest pour les œuvres de plein air, la sculpture sur ciment exige rapidité d’exécution au moment de la prise et sens rigoureux des armatures.',
    ],
    keyFacts: [
      { label: 'Techniques', value: 'Armature métallique, modelage frais, taille directe, finition' },
      { label: 'Atout', value: 'Grande longévité en extérieur' },
    ],
    tags: ['Ciment', 'Sculpture', 'Monumental', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'sculpture-argile',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpture sur argile',
    titleNative: 'Mahugol loopal',
    subtitleFr: 'Le premier geste de l’humanité : modeler la terre',
    summaryFr:
      'Art du modelage direct de la terre humide à la main et à l’ébauchoir, permettant une expressivité immédiate des visages, silhouettes et reliefs.',
    bodyParagraphsFr: [
      'De la civilisation Nok au Nigeria aux ateliers contemporains, l’argile est l’une des matières les plus anciennes et les plus sensibles de l’histoire de l’art.',
    ],
    keyFacts: [
      { label: 'Outils', value: 'Mains, ébauchoirs, mirettes, estèques' },
      { label: 'Étapes', value: 'Malaxage, modelage, séchage lent, cuisson ou moulage' },
    ],
    tags: ['Argile', 'Terre', 'Modelage', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'ceramiste',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Céramiste',
    titleNative: 'Mahoowo poɗɗe e loopal',
    subtitleFr: 'Alchimie de la terre, de l’eau et du feu',
    summaryFr:
      'Artisan-artiste qui façonne, décore et cuit la terre (faïence, grès, terre cuite) pour créer des vases, pièces décoratives ou sculptures durables.',
    bodyParagraphsFr: [
      'Le céramiste maîtrise le choix des argiles, le façonnage au colombin ou au tour, le séchage sans fissures et la cuisson qui transforme la terre fragile en matière pérenne.',
    ],
    keyFacts: [
      { label: 'Techniques', value: 'Colombin, plaque, tournage, engobes, cuisson' },
      { label: 'Patrimoine', value: 'Savoir-faire universel présent dans tous les villages d’Afrique' },
    ],
    tags: ['Céramique', 'Poterie', 'Feu', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'art-papier-papier-mache',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Art du papier et papier mâché',
    titleNative: 'Naalankaagal kaayit',
    subtitleFr: 'Sculpter la légèreté à partir de fibres simples',
    summaryFr:
      'Discipline créative qui transforme papier, fibres végétales et colles naturelles en volumes sculptés, masques, reliefs et pièces peintes d’une grande finesse.',
    bodyParagraphsFr: [
      'Accessible, léger et respectueux de l’environnement, le papier mâché démontre qu’un matériau humble peut devenir œuvre d’art majeure entre des mains habiles.',
    ],
    keyFacts: [
      { label: 'Matières', value: 'Papiers recyclés, fibres naturelles, liants, pigments' },
      { label: 'Qualités', value: 'Finesse, sens du détail, créativité durable' },
    ],
    tags: ['Papier', 'Papier mâché', 'Sculpture', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'artisan-cuir',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Artisan du cuir (Maroquinier / Sakke)',
    titleNative: 'Sakke / Golloowo nguru',
    subtitleFr: 'Découpe, gravure et couture d’une matière noble',
    summaryFr:
      'Spécialiste du tannage, de la teinture, du repoussage et de l’assemblage du cuir pour créer objets d’art, selles, sacs, étuis et pièces décoratives.',
    bodyParagraphsFr: [
      'Dans la culture peule et sahélienne, les artisans du cuir (sakkeebe) perpétuent un raffinement géométrique et une solidité transmis de génération en génération.',
    ],
    keyFacts: [
      { label: 'Techniques', value: 'Coupe, parage, gravure, repoussage, couture sellier' },
      { label: 'Tradition', value: 'Savoir-faire emblématique du Sahel et d’Afrique du Nord' },
    ],
    tags: ['Cuir', 'Sakke', 'Maroquinerie', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'sculpture-ecologique-recuperation',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Sculpture écologique & création par récupération',
    titleNative: 'Naalankaagal kuuje mooftaaɗe',
    subtitleFr: 'Transformer les matériaux modestes en œuvres porteuses de sens',
    summaryFr:
      'Courant artistique et artisanal qui réemploie bois flotté, métaux usagés, fibres, papiers et objets délaissés pour créer des œuvres originales et sensibiliser au respect de la Terre.',
    bodyParagraphsFr: [
      'L’art de la récupération unit génie inventif et conscience écologique : rien ne se perd lorsque le regard de l’artiste sait voir la beauté cachée dans la matière ordinaire.',
    ],
    keyFacts: [
      { label: 'Philosophie', value: 'Créativité responsable, sobriété et seconde vie des matières' },
    ],
    tags: ['Écologie', 'Récupération', 'Sculpture', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'artisanat-traditionnel-africain',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Artisanat traditionnel africain',
    titleNative: 'Ñeeñal gaadanteewal Afrik',
    subtitleFr: 'Mémoire vivante des mains, des motifs et des territoires',
    summaryFr:
      'Ensemble des arts manuels — sculpture, tissage, teinture, forge, vannerie, poterie, cuir — qui transmettent l’identité, l’esthétique et l’ingéniosité des peuples d’Afrique.',
    bodyParagraphsFr: [
      'Loin d’être figé dans le passé, l’artisanat africain dialogue chaque jour avec le présent grâce aux maîtres qui forment les nouvelles générations.',
    ],
    keyFacts: [
      { label: 'Transmission', value: 'Apprentissage en atelier, observation et pratique patiente' },
    ],
    tags: ['Artisanat', 'Afrique', 'Transmission', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'UNESCO / Patrimoine culturel immatériel',
    updatedAt: '2026',
  },
  {
    id: 'createur-pluridisciplinaire',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Créateur pluridisciplinaire',
    titleNative: 'Tagoowo fannuuji keewɗi',
    subtitleFr: 'Passerelle libre entre plusieurs arts et savoir-faire',
    summaryFr:
      'Artiste capable de passer avec maîtrise de la peinture à la sculpture sur bois, métal, argile, ciment, cuir et papier pour faire dialoguer toutes les matières.',
    bodyParagraphsFr: [
      'Cette polyvalence rare est le fruit d’années de curiosité, d’humilité devant chaque matériau et d’expérimentation patiente en atelier.',
    ],
    keyFacts: [
      { label: 'Force', value: 'Liberté créative et maîtrise croisée de multiples techniques' },
    ],
    tags: ['Pluridisciplinaire', 'Artiste', 'Atelier', 'Papa Malick Dieng'],
    linkedArtistSlug: PAPA_MALICK_DIENG_SLUG,
    sourceNote: 'Répertoire des métiers d’art',
    updatedAt: '2026',
  },
];

const OTHER_PROFESSIONS_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'agriculture-agroecologie',
    section: 'metiers',
    subCategory: 'Terre, Alimentation & Nature',
    titleFr: 'Agriculteur & Agroécologue',
    titleNative: 'Demoowo',
    subtitleFr: 'Nourrir les communautés tout en préservant les sols',
    summaryFr:
      'Métier essentiel de la vie humaine : cultiver céréales (mil, sorgho, fonio, riz), légumineuses (niébé) et arbres fruitiers en respectant l’eau et la fertilité des terres.',
    bodyParagraphsFr: [
      'En zone sahélienne comme ailleurs, l’agroécologie marie les savoirs paysans anciens (haies vives, compostage, rotation des cultures) aux connaissances agronomiques modernes.',
    ],
    keyFacts: [
      { label: 'Enjeux', value: 'Souveraineté alimentaire, gestion de l’eau, protection des sols' },
    ],
    tags: ['Agriculture', 'Mil', 'Fonio', 'Écologie'],
    sourceNote: 'FAO / Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'elevage-pastoral',
    section: 'metiers',
    subCategory: 'Terre, Alimentation & Nature',
    titleFr: 'Éleveur pastoral',
    titleNative: 'Gaynaako / Duroowo',
    subtitleFr: 'Savoir millénaire du troupeau, des saisons et des pâturages',
    summaryFr:
      'Profession emblématique de l’histoire peule, fondée sur la connaissance fine des troupeaux, des plantes, des points d’eau et des équilibres écologiques.',
    bodyParagraphsFr: [
      'Le pastoralisme contribue à la sécurité alimentaire (lait, fromage, viande) et à la fertilisation naturelle des terres agricoles.',
    ],
    keyFacts: [
      { label: 'Savoirs', value: 'Soins aux animaux, orientation, gestion durable des parcours' },
    ],
    tags: ['Élevage', 'Pastoralisme', 'Gaynaako', 'Pulaar'],
    sourceNote: 'FAO / Patrimoine sahélien',
    updatedAt: '2026',
  },
  {
    id: 'medecine-sante',
    section: 'metiers',
    subCategory: 'Santé & Soin',
    titleFr: 'Médecin & Infirmier / Sage-femme',
    titleNative: 'Cafroowo',
    subtitleFr: 'Prévenir, soigner et accompagner chaque âge de la vie',
    summaryFr:
      'Métiers dédiés à la santé humaine, alliant rigueur scientifique, écoute bienveillante et engagement auprès des villes comme des villages ruraux.',
    bodyParagraphsFr: [
      'De la médecine générale à la pédiatrie, la gériatrie et la santé communautaire, les soignants protègent la dignité et la vie à chaque étape.',
    ],
    keyFacts: [
      { label: 'Qualités', value: 'Empathie, rigueur scientifique, éthique médicale' },
    ],
    tags: ['Santé', 'Médecine', 'Soin'],
    sourceNote: 'OMS / Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'enseignant-educateur',
    section: 'metiers',
    subCategory: 'Éducation & Transmission',
    titleFr: 'Enseignant & Formateur',
    titleNative: 'Jannginoowo',
    subtitleFr: 'Ouvrir les portes du savoir à toutes les générations',
    summaryFr:
      'Passeur de connaissances, de langues et d’esprit critique, de l’école primaire à l’université et à la formation des adultes.',
    bodyParagraphsFr: [
      'Enseigner dans la langue maternelle puis ouvrir vers d’autres langues renforce la confiance et la réussite durable des apprenants.',
    ],
    keyFacts: [
      { label: 'Qualités', value: 'Pédagogie, patience, écoute, curiosité' },
    ],
    tags: ['Éducation', 'Enseignement', 'Savoir'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'developpeur-ingenieur-numerique',
    section: 'metiers',
    subCategory: 'Sciences, Numérique & Innovation',
    titleFr: 'Développeur & Ingénieur numérique',
    titleNative: 'Injeniyoor ordinateer',
    subtitleFr: 'Construire des outils utiles, accessibles et inclusifs',
    summaryFr:
      'Spécialiste qui conçoit des applications, sites web, systèmes sécurisés et outils linguistiques au service des citoyens et des langues du monde.',
    bodyParagraphsFr: [
      'Le numérique permet aujourd’hui de documenter les langues africaines, de relier les diasporas et de rendre le savoir accessible aux personnes en situation de handicap.',
    ],
    keyFacts: [
      { label: 'Compétences', value: 'Algorithmique, sécurité, accessibilité, écoute des usagers' },
    ],
    tags: ['Informatique', 'Numérique', 'Sciences', 'Innovation'],
    sourceNote: 'Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'architecte-batisseur',
    section: 'metiers',
    subCategory: 'Métiers modernes & techniques',
    titleFr: 'Architecte & Bâtisseur bioclimatique',
    titleNative: 'Mahoowo',
    subtitleFr: 'Concevoir des lieux beaux, frais et durables',
    summaryFr:
      'Professionnel qui imagine des maisons, écoles, musées et espaces publics adaptés au climat local, notamment grâce aux matériaux durables (terre crue, pierre, bois).',
    bodyParagraphsFr: [
      'L’architecture bioclimatique africaine (comme à Djenné ou à l’hôpital de Kaédi) montre comment allier confort thermique naturel et beauté.',
    ],
    keyFacts: [
      { label: 'Compétences', value: 'Dessin, physique du bâtiment, respect de l’environnement' },
    ],
    tags: ['Architecture', 'Construction', 'Bioclimatique'],
    sourceNote: 'Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'forgeron-baylo',
    section: 'metiers',
    subCategory: 'Artisanat traditionnel',
    titleFr: 'Forgeron & Maître du feu',
    titleNative: 'Baylo',
    subtitleFr: 'Façonner le fer, les outils agricoles et les bijoux d’exception',
    summaryFr:
      'Artisan fondamental des sociétés peules et ouest-africaines, le forgeron (Baylo) transforme le métal par le feu et l’enclume pour fabriquer houes, outils, parures et œuvres d’art.',
    bodyParagraphsFr: [
      'Gardien d’un savoir métallurgique millénaire, le Baylo est aussi médiateur social respecté dans de nombreuses communautés du Sahel.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Baylo (pluriel : Wayluɓe)' },
      { label: 'Savoir-faire', value: 'Forge, trempe du métal, fabrication d’outils et d’orfèvrerie' },
    ],
    tags: ['Forgeron', 'Blacksmith', 'Baylo', 'Artisanat'],
    sourceNote: 'Patrimoine artisanal africain',
    updatedAt: '2026',
  },
  {
    id: 'tisserand-mabo',
    section: 'metiers',
    subCategory: 'Artisanat traditionnel',
    titleFr: 'Tisserand & Maître du textile',
    titleNative: 'Maabo / Cañoowo',
    subtitleFr: 'Tisser les bandes de coton, la laine et les motifs identitaires',
    summaryFr:
      'Créateur d’étoffes traditionnelles sur métier à tisser, le tisserand (Maabo) entrelace coton, soie ou laine pour réaliser pagnes, couvertures peules (kaasa) et tenues d’apparat.',
    bodyParagraphsFr: [
      'Les textiles du Maasina, du Fuuta Tooro et du Fouta-Djalon portent dans leurs rayures et losanges géométriques la mémoire visuelle des terroirs.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Maabo / Cañoowo' },
      { label: 'Créations', value: 'Bandes de coton tissées, couvertures kaasa, teinture indigo' },
    ],
    tags: ['Tissage', 'Textile', 'Weaving', 'Artisanat'],
    sourceNote: 'Patrimoine textile ouest-africain',
    updatedAt: '2026',
  },
  {
    id: 'bijoutier-orfevre',
    section: 'metiers',
    subCategory: 'Artisanat traditionnel',
    titleFr: 'Bijoutier & Orfèvre',
    titleNative: 'Baylo kaŋŋe e cardi',
    subtitleFr: 'Ciseler l’or, l’argent et le filigrane avec précision',
    summaryFr:
      'Artisan joaillier spécialisé dans le travail fin de l’or et de l’argent, célèbre en Afrique de l’Ouest pour les boucles d’oreilles peules torsadées (kootone) et les pendentifs ciselés.',
    bodyParagraphsFr: [
      'Chaque bijou raconte une histoire familiale, marque les cérémonies heureuses et témoigne d’une maîtrise remarquable du filigrane et de la gravure.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Baylo kaŋŋe' },
      { label: 'Techniques', value: 'Fonte, martelage, filigrane, ciselure' },
    ],
    tags: ['Bijoutier', 'Goldsmith', 'Orfèvrerie', 'Artisanat'],
    sourceNote: 'Métiers d’art',
    updatedAt: '2026',
  },
  {
    id: 'veterinaire-sante-animale',
    section: 'metiers',
    subCategory: 'Terre, Alimentation & Nature',
    titleFr: 'Vétérinaire & Santé animale',
    titleNative: 'Cafroowo jawdi',
    subtitleFr: 'Protéger la santé des troupeaux et la sécurité alimentaire',
    summaryFr:
      'Professionnel qui veille à la prévention, aux soins et au bien-être des bovins, ovins, caprins et volailles, en lien étroit avec les éleveurs pastoraux.',
    bodyParagraphsFr: [
      'La médecine vétérinaire allie science moderne et connaissance traditionnelle des plantes pastorales pour soutenir les familles d’éleveurs.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Cafroowo jawdi' },
      { label: 'Rôle', value: 'Vaccination, soins cliniques, conseil en nutrition animale' },
    ],
    tags: ['Vétérinaire', 'Élevage', 'Veterinarian', 'Troupeau'],
    sourceNote: 'FAO / Métiers de l’élevage',
    updatedAt: '2026',
  },
  {
    id: 'pharmacien-herboriste',
    section: 'metiers',
    subCategory: 'Santé & Soin',
    titleFr: 'Pharmacien & Connaisseur des plantes',
    titleNative: 'Golloowo leɗɗe safaara',
    subtitleFr: 'Délivrer les traitements sûrs et valoriser la pharmacopée',
    summaryFr:
      'Spécialiste du médicament, de la posologie et des plantes médicinales vérifiées, accompagnant chaque patient avec pédagogie et prudence.',
    bodyParagraphsFr: [
      'Le pharmacien conseille les familles sur le bon usage des remèdes et contribue à la recherche sur les plantes africaines reconnues comme le kinkeliba, le baobab ou le moringa.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Golloowo leɗɗe safaara' },
      { label: 'Qualités', value: 'Précision, écoute, vigilance scientifique' },
    ],
    tags: ['Pharmacie', 'Pharmacist', 'Plantes', 'Santé'],
    sourceNote: 'OMS / Pharmacopée',
    updatedAt: '2026',
  },
  {
    id: 'commercant-entrepreneur',
    section: 'metiers',
    subCategory: 'Commerce & Gestion',
    titleFr: 'Commerçant & Entrepreneur',
    titleNative: 'Julaajo / Yeeyoowo',
    subtitleFr: 'Animer les marchés, relier producteurs et familles',
    summaryFr:
      'Acteur vital de l’économie locale et internationale : négocier avec équité, gérer sa caisse, rendre la monnaie avec exactitude et développer son activité.',
    bodyParagraphsFr: [
      'Des marchés vivants de Dakar, Conakry, Bamako ou Touba au commerce international, le sens de l’accueil, de la parole donnée et du calcul exact fondent la confiance durable.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Julaajo / Yeeyoowo' },
      { label: 'Compétences', value: 'Calcul rapide, gestion de caisse, accueil client, logistique' },
    ],
    tags: ['Commerce', 'Market', 'Entrepreneuriat', 'Julaajo'],
    sourceNote: 'Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'comptable-gestionnaire',
    section: 'metiers',
    subCategory: 'Commerce & Gestion',
    titleFr: 'Comptable & Gestionnaire financier',
    titleNative: 'Hiisiyaŋke kaalis',
    subtitleFr: 'Maîtriser les budgets, les comptes et la transparence',
    summaryFr:
      'Professionnel des chiffres qui accompagne artisans, coopératives, commerçants et entreprises dans la tenue claire de leurs comptes et la réussite de leurs projets.',
    bodyParagraphsFr: [
      'Une gestion claire et honnête permet aux initiatives familiales, agricoles et associatives de grandir sereinement.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Hiisiyaŋke' },
      { label: 'Compétences', value: 'Comptabilité, budget, gestion multi-devises' },
    ],
    tags: ['Comptabilité', 'Finance', 'Gestion', 'Commerce'],
    sourceNote: 'Répertoire des métiers',
    updatedAt: '2026',
  },
  {
    id: 'technicien-energie-solaire',
    section: 'metiers',
    subCategory: 'Sciences, Numérique & Innovation',
    titleFr: 'Technicien en énergie solaire',
    titleNative: 'Karallo doole naange',
    subtitleFr: 'Transformer la lumière du soleil en énergie propre pour tous',
    summaryFr:
      'Métier d’avenir en plein essor : installer, dimensionner et entretenir des panneaux photovoltaïques pour électrifier maisons, écoles, dispensaires et pompes agricoles.',
    bodyParagraphsFr: [
      'Particulièrement précieux dans les zones ensoleillées du Sahel et du monde entier, le solaire renforce l’autonomie des villages et la transition écologique.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Karallo doole naange' },
      { label: 'Impact', value: 'Énergie renouvelable, pompage agricole, éclairage durable' },
    ],
    tags: ['Solaire', 'Solar panel', 'Énergie', 'Numérique'],
    sourceNote: 'Métiers de la transition énergétique',
    updatedAt: '2026',
  },
  {
    id: 'couturier-styliste',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Couturier & Styliste créateur',
    titleNative: 'Ñootoowo',
    subtitleFr: 'Sublimer le bazin, le coton tissé et les coupes contemporaines',
    summaryFr:
      'Artisan-créateur qui imagine, coupe, brode et assemble des vêtements élégants, alliant tradition vestimentaire (grands boubous brodés) et mode moderne internationale.',
    bodyParagraphsFr: [
      'La broderie de précision et le choix des teintes lumineuses font des ateliers de couture africains des références mondiales de créativité.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Ñootoowo' },
      { label: 'Savoir-faire', value: 'Patronage, coupe, broderie fine, stylisme' },
    ],
    tags: ['Couture', 'Tailor', 'Mode', 'Broderie'],
    sourceNote: 'Métiers de la mode & de l’artisanat',
    updatedAt: '2026',
  },
  {
    id: 'musicien-griot-kora',
    section: 'metiers',
    subCategory: 'Arts, Sculpture & Matière',
    titleFr: 'Musicien, Conteur & Maître de la kora',
    titleNative: 'Gawlo / Bambaaɗo',
    subtitleFr: 'Transmettre la mémoire chantée, la poésie et l’harmonie',
    summaryFr:
      'Artiste de la parole et des cordes (kora, hoddu, flûte peule tambin), gardien des généalogies, des épopées historiques et des mélodies qui rassemblent les cœurs.',
    bodyParagraphsFr: [
      'En pays peul et mandingue, la musique traditionnelle est à la fois art poétique, archive vivante de l’histoire et école d’écoute.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Gawlo / Bambaaɗo' },
      { label: 'Instruments', value: 'Hoddu (luth peul), tambin (flûte), kora, ñaañooru' },
    ],
    tags: ['Musique', 'Kora', 'Griot', 'Arts'],
    sourceNote: 'Patrimoine musical africain',
    updatedAt: '2026',
  },
  {
    id: 'pecheur-cubballo',
    section: 'metiers',
    subCategory: 'Terre, Alimentation & Nature',
    titleFr: 'Pêcheur & Homme du fleuve',
    titleNative: 'Cubballo',
    subtitleFr: 'Connaître les courants, les pirogues et la richesse des eaux',
    summaryFr:
      'Métier ancestral des rives du fleuve Sénégal, du Niger et des côtes atlantiques, fondé sur le respect des saisons de pêche, la navigation en pirogue et la solidarité d’équipage.',
    bodyParagraphsFr: [
      'Les Subalɓe (pêcheurs peuls du fleuve) possèdent un patrimoine exceptionnel de chants fluviaux (pekkaan) et de connaissances hydrologiques.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Cubballo (pluriel : Subalɓe)' },
      { label: 'Patrimoine', value: 'Pirogues, filets, chants pekkaan du fleuve' },
    ],
    tags: ['Pêcheur', 'Fisherman', 'Fleuve', 'Cubballo'],
    sourceNote: 'Patrimoine du fleuve Sénégal',
    updatedAt: '2026',
  },
  {
    id: 'cuisinier-gastronome',
    section: 'metiers',
    subCategory: 'Métiers modernes & techniques',
    titleFr: 'Cuisinier & Chef gastronome',
    titleNative: 'Defoowo',
    subtitleFr: 'Célébrer les terroirs et le partage autour de la table',
    summaryFr:
      'Artisan du goût qui marie céréales locales (mil, fonio, riz), légumes frais, épices et techniques culinaires du monde entier pour nourrir avec créativité et générosité.',
    bodyParagraphsFr: [
      'Du lakh et du thiéré traditionnels aux grandes tables gastronomiques contemporaines, la cuisine est l’un des plus beaux langages d’hospitalité.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Defoowo' },
      { label: 'Savoir-faire', value: 'Hygiène alimentaire, équilibre nutritionnel, arts culinaires' },
    ],
    tags: ['Cuisine', 'Chef', 'Gastronomie', 'Alimentation'],
    sourceNote: 'Arts culinaires',
    updatedAt: '2026',
  },
  {
    id: 'mecanicien-electricien',
    section: 'metiers',
    subCategory: 'Métiers modernes & techniques',
    titleFr: 'Mécanicien & Électricien',
    titleNative: 'Karallo masiŋaaji',
    subtitleFr: 'Réparer, entretenir et maintenir en mouvement villes et villages',
    summaryFr:
      'Technicien indispensable du quotidien, capable de diagnostiquer pannes électriques, moteurs, pompes et véhicules avec ingéniosité et sens de la sécurité.',
    bodyParagraphsFr: [
      'Les ateliers de mécanique et d’électricité forment chaque année des milliers de jeunes à des métiers concrets, utiles et porteurs d’autonomie.',
    ],
    keyFacts: [
      { label: 'Nom en Pulaar', value: 'Karallo masiŋaaji' },
      { label: 'Compétences', value: 'Diagnostic, sécurité électrique, maintenance mécanique' },
    ],
    tags: ['Mécanicien', 'Mechanic', 'Électricien', 'Technique'],
    sourceNote: 'Métiers techniques',
    updatedAt: '2026',
  },
];

export const PROFESSIONS_ENTRIES: KnowledgeArticle[] = [
  ...ARTISTIC_CRAFT_ENTRIES,
  ...OTHER_PROFESSIONS_ENTRIES,
];

// ==================== 4. HISTOIRE & CIVILISATIONS ====================

export const HISTORY_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'fuuta-tooro-histoire',
    section: 'histoire',
    subCategory: 'Histoire peule & Afrique de l’Ouest',
    titleFr: 'Le Fuuta Tooro et le royaume du Tekrour',
    titleNative: 'Fuuta Tooro · Tekruur',
    subtitleFr: 'Vallée du fleuve Sénégal · Du IXe siècle à l’Almamiyat (1776)',
    summaryFr:
      'Berceau historique majeur de la langue pulaar, le Fuuta Tooro prolonge l’ancien royaume du Tekrour avant la dynastie Denyanke puis la révolution tooroodo de 1776.',
    bodyParagraphsFr: [
      'Mentionné dès le XIe siècle par le géographe Al-Bakri, le Tekrour joua un rôle commercial et intellectuel central dans la vallée du fleuve Sénégal.',
      'Au XVIe siècle, Koli Tenguella fonda la dynastie Denyanke. En 1776, le mouvement réformateur mené par Suleyman Baal puis par l’Almamy Abdoul Kader Kane établit l’Almamiyat du Fuuta Tooro, qui s’opposa notamment à la traite des captifs le long du fleuve.',
    ],
    keyFacts: [
      { label: 'Repères datés', value: 'Tekrour (XIe s.) · Denyanke (XVIe s.) · Almamiyat (1776)' },
      { label: 'Zone', value: 'Rives sénégalaise et mauritanienne du fleuve Sénégal' },
    ],
    tags: ['Fuuta Tooro', 'Tekrour', 'Histoire', 'Pulaar', 'Sénégal', 'Mauritanie'],
    sourceNote: 'Histoire générale de l’Afrique (UNESCO)',
    updatedAt: '2026',
  },
  {
    id: 'empire-du-mali',
    section: 'histoire',
    subCategory: 'Grands empires africains',
    titleFr: 'L’Empire du Mali et la Charte du Manden',
    titleNative: 'Manden',
    subtitleFr: 'XIIIe – XVIe siècles · Soundiata Keïta et Kanka Moussa',
    summaryFr:
      'Fondé vers 1235 par Soundiata Keïta, l’Empire du Mali a rayonné par son organisation politique, la richesse de ses cités savantes et la tradition orale de la Charte du Manden.',
    bodyParagraphsFr: [
      'Sous Mansa Kanka Moussa (XIVe siècle), l’empire relia l’Atlantique à la boucle du Niger, stimulant la construction de mosquées, d’écoles et de bibliothèques à Tombouctou et Gao.',
      'La Charte du Manden (Kouroukan Fouga), transmise par les griots (tradition orale inscrite au patrimoine culturel immatériel de l’UNESCO en 2009), proclame la paix sociale et le respect de la vie humaine.',
    ],
    keyFacts: [
      { label: 'Fondateur', value: 'Soundiata Keïta (vers 1235)' },
      { label: 'Distinction', value: 'Charte du Manden (UNESCO, tradition orale)' },
    ],
    tags: ['Empire du Mali', 'Soundiata', 'Tombouctou', 'Histoire', 'Afrique'],
    sourceNote: 'Histoire générale de l’Afrique (UNESCO)',
    updatedAt: '2026',
  },
  {
    id: 'fouta-djalon-macina',
    section: 'histoire',
    subCategory: 'Histoire peule & Afrique de l’Ouest',
    titleFr: 'Fouta-Djalon et Empire peul du Macina',
    titleNative: 'Fuuta Jaloo · Maasina',
    subtitleFr: 'XVIIIe – XIXe siècles · Timbo, Labé et Hamdallaye',
    summaryFr:
      'Deux grands ensembles politiques et savants de l’histoire peule : la confédération du Fouta-Djalon en Guinée et la Diina du Macina au Mali.',
    bodyParagraphsFr: [
      'Au XVIIIe siècle, le Fouta-Djalon s’organisa en neuf provinces (diwe) autour de Timbo, développant une intense production littéraire en pular (notamment en écriture Ajami).',
      'Au XIXe siècle, Sékou Amadou fonda la Diina du Macina autour de Hamdallaye, réglementant notamment la transhumance pastorale dans le delta intérieur du Niger (bourgoutières).',
    ],
    keyFacts: [
      { label: 'Fouta-Djalon', value: 'Capitale historique : Timbo (Guinée)' },
      { label: 'Macina', value: 'Capitale historique : Hamdallaye (Mali, XIXe s.)' },
    ],
    tags: ['Fouta-Djalon', 'Macina', 'Histoire', 'Pulaar', 'Fulfulde'],
    sourceNote: 'Histoire générale de l’Afrique (UNESCO)',
    updatedAt: '2026',
  },
  {
    id: 'empire-ghana-wagadou',
    section: 'histoire',
    subCategory: 'Grands empires africains',
    titleFr: 'L’Empire du Ghana (Wagadou)',
    titleNative: 'Wagadu',
    subtitleFr: 'IVe – XIe siècles · Koumbi Saleh',
    summaryFr:
      'Premier grand empire connu d’Afrique de l’Ouest, fondé par les Soninkés entre le sud-est de la Mauritanie et l’ouest du Mali actuels.',
    bodyParagraphsFr: [
      'Célèbre pour la maîtrise du commerce transsaharien de l’or et du sel, le Wagadou a profondément marqué la mémoire et les récits épiques de toute l’Afrique de l’Ouest.',
    ],
    keyFacts: [
      { label: 'Capitale archéologique', value: 'Koumbi Saleh (sud-est de la Mauritanie)' },
    ],
    tags: ['Ghana', 'Wagadou', 'Soninké', 'Histoire'],
    sourceNote: 'Histoire générale de l’Afrique (UNESCO)',
    updatedAt: '2026',
  },
  {
    id: 'grand-zimbabwe',
    section: 'histoire',
    subCategory: 'Grands royaumes africains',
    titleFr: 'Le Grand Zimbabwe',
    titleNative: 'Dzimba dza mabwe',
    subtitleFr: 'XIe – XVe siècles · Architecture monumentale en pierre sèche',
    summaryFr:
      'Vaste cité médiévale d’Afrique australe bâtie de murs de granit ajustés sans mortier, centre d’échanges relié jusqu’à l’océan Indien.',
    bodyParagraphsFr: [
      'Son nom vient du shona « Dzimba dza mabwe » (« maisons de pierre »). Le site est classé au patrimoine mondial de l’UNESCO depuis 1986.',
    ],
    keyFacts: [
      { label: 'Période d’apogée', value: 'XIe – XVe siècles' },
      { label: 'Localisation', value: 'Zimbabwe (Afrique australe)' },
    ],
    tags: ['Grand Zimbabwe', 'Afrique australe', 'Architecture', 'UNESCO'],
    sourceNote: 'UNESCO',
    updatedAt: '2026',
  },
  {
    id: 'prehistoire-berceau-humanite',
    section: 'histoire',
    subCategory: 'Origines de l’humanité',
    titleFr: 'L’Afrique, berceau de l’humanité',
    subtitleFr: 'Paléoanthropologie · Des millions d’années d’histoire commune',
    summaryFr:
      'Les découvertes fossiles d’Afrique orientale, centrale, australe et du Nord (dont Jebel Irhoud au Maroc et les sites de la vallée du Rift) montrent que toute l’humanité partage une origine africaine commune.',
    bodyParagraphsFr: [
      'L’apparition d’Homo sapiens en Afrique, il y a environ 300 000 ans, rappelle la fraternité profonde qui unit tous les peuples, toutes les langues et toutes les cultures de la Terre.',
    ],
    keyFacts: [
      { label: 'Homo sapiens', value: 'Fossiles les plus anciens datés d’environ 300 000 ans en Afrique' },
    ],
    tags: ['Préhistoire', 'Origines', 'Humanité', 'Sciences'],
    sourceNote: 'Consensus scientifique paléoanthropologique',
    updatedAt: '2026',
  },
];

// ==================== 5. ANIMAUX, FRUITS, NATURE, SAISONS & UNIVERS ====================

export const NATURE_UNIVERSE_ENTRIES: KnowledgeArticle[] = [
  {
    id: 'baobab-buy',
    section: 'nature_univers',
    subCategory: 'Arbres & Fruits',
    titleFr: 'Le Baobab et son fruit (Pain de singe)',
    titleNative: 'Ɓokki · Ɓuy (fruit)',
    subtitleFr: 'Adansonia digitata · Arbre millénaire des savanes africaines',
    summaryFr:
      'Arbre emblématique d’Afrique pouvant vivre plus de mille ans, stocker l’eau dans son tronc massif et offrir un fruit (ɓuy / bouye) naturellement riche en vitamine C et en fibres.',
    bodyParagraphsFr: [
      'Arbre à palabres au cœur des villages, le baobab abrite oiseaux, abeilles et biodiversité. Sa pulpe sert à préparer la célèbre boisson rafraîchissante « jus de bouye », et ses feuilles séchées (lalo) entrent dans la cuisine traditionnelle ouest-africaine.',
    ],
    keyFacts: [
      { label: 'Nom scientifique', value: 'Adansonia digitata' },
      { label: 'Nutrition', value: 'Pulpe source naturelle de vitamine C, potassium et fibres' },
    ],
    tags: ['Baobab', 'Bouye', 'Arbre', 'Afrique', 'Nature'],
    sourceNote: 'Botanique & FAO',
    updatedAt: '2026',
  },
  {
    id: 'fonio',
    section: 'nature_univers',
    subCategory: 'Céréales & Alimentation',
    titleFr: 'Le Fonio',
    titleNative: 'Fooniyo',
    subtitleFr: 'Digitaria exilis · Céréale ancienne d’Afrique de l’Ouest',
    summaryFr:
      'Petite céréale cultivée depuis des millénaires en Guinée (Fouta-Djalon), au Sénégal oriental (Tambacounda, Kédougou) et au Mali, appréciée pour sa finesse, sa cuisson rapide et sa tolérance aux sols secs.',
    bodyParagraphsFr: [
      'Naturellement sans gluten, le fonio joue un rôle précieux dans la diversité agricole face au changement climatique.',
    ],
    keyFacts: [
      { label: 'Nom scientifique', value: 'Digitaria exilis' },
      { label: 'Zones majeures', value: 'Fouta-Djalon, Sénégal oriental, Mali, Burkina Faso' },
    ],
    tags: ['Fonio', 'Céréale', 'Fouta-Djalon', 'Tambacounda'],
    sourceNote: 'FAO / CIRAD',
    updatedAt: '2026',
  },
  {
    id: 'mangue',
    section: 'nature_univers',
    subCategory: 'Fruits & Légumes',
    titleFr: 'La Mangue',
    titleNative: 'Mango',
    subtitleFr: 'Mangifera indica · Fruit tropical généreux',
    summaryFr:
      'Fruit charnu et parfumé apprécié dans toute l’Afrique de l’Ouest (Casamance, Niayes, Fouta-Djalon, Mali) et dans les régions tropicales du monde entier.',
    bodyParagraphsFr: [
      'Source de vitamine C et de bêta-carotène (provitamine A), le manguier offre aussi une ombre fraîche très recherchée dans les cours familiales pendant la saison sèche.',
    ],
    keyFacts: [
      { label: 'Nom scientifique', value: 'Mangifera indica' },
      { label: 'Saison en Afrique de l’Ouest', value: 'Généralement d’avril à août selon les variétés' },
    ],
    tags: ['Mangue', 'Fruit', 'Nutrition', 'Saisons'],
    sourceNote: 'Botanique & FAO',
    updatedAt: '2026',
  },
  {
    id: 'elephant-afrique',
    section: 'nature_univers',
    subCategory: 'Animaux',
    titleFr: 'L’Éléphant de savane d’Afrique',
    titleNative: 'Ñiiwa',
    subtitleFr: 'Loxodonta africana · Géant sage et ingénieur des écosystèmes',
    summaryFr:
      'Plus grand mammifère terrestre vivant, doté d’une mémoire sociale remarquable et d’une organisation familiale matriarcale.',
    bodyParagraphsFr: [
      'En dispersant les graines sur de longues distances et en ouvrant des clairières, l’éléphant joue un rôle écologique vital pour la régénération des savanes et des forêts. L’espèce est classée « En danger » par l’UICN et protégée contre le braconnage.',
    ],
    keyFacts: [
      { label: 'Nom scientifique', value: 'Loxodonta africana' },
      { label: 'Statut UICN', value: 'En danger (espèce protégée)' },
    ],
    tags: ['Éléphant', 'Animaux', 'Savane', 'Biodiversité'],
    sourceNote: 'UICN (Liste rouge)',
    updatedAt: '2026',
  },
  {
    id: 'lion-afrique',
    section: 'nature_univers',
    subCategory: 'Animaux',
    titleFr: 'Le Lion d’Afrique',
    titleNative: 'Baroode / Mbaroodi',
    subtitleFr: 'Panthera leo · Grand félin social des savanes',
    summaryFr:
      'Seul grand félin vivant en groupes familiaux organisés, présent notamment en Afrique de l’Est, australe et dans quelques refuges d’Afrique de l’Ouest comme le parc national du Niokolo-Koba.',
    bodyParagraphsFr: [
      'La sous-population de lions d’Afrique de l’Ouest est particulièrement rare et protégée : la préservation des parcs comme le Niokolo-Koba (région de Tambacounda) est cruciale pour sa survie.',
    ],
    keyFacts: [
      { label: 'Nom scientifique', value: 'Panthera leo' },
      { label: 'Statut UICN', value: 'Vulnérable (en danger critique en Afrique de l’Ouest)' },
    ],
    tags: ['Lion', 'Animaux', 'Niokolo-Koba', 'Tambacounda'],
    sourceNote: 'UICN',
    updatedAt: '2026',
  },
  {
    id: 'saisons-sahel-et-monde',
    section: 'nature_univers',
    subCategory: 'Climat & Saisons',
    titleFr: 'Les saisons du Sahel (Ndungu, Ceedu, Dabbunde) et du monde',
    titleNative: 'Ndungu · Ceedu · Dabbunde · Kawle',
    subtitleFr: 'Comprendre les rythmes climatiques de la Terre',
    summaryFr:
      'Tandis que les régions tempérées vivent quatre saisons (printemps, été, automne, hiver), le Sahel s’organise autour des pluies (Ndungu), des récoltes (Kawle), de la fraîcheur de l’harmattan (Dabbunde) et de la grande chaleur sèche (Ceedu).',
    bodyParagraphsFr: [
      'Toutes les saisons naissent de l’inclinaison de l’axe de la Terre (23,4°) durant sa révolution autour du Soleil, créant la magnifique diversité des climats de notre planète.',
    ],
    keyFacts: [
      { label: 'Sahel', value: 'Ndungu (pluies) · Kawle · Dabbunde (frais) · Ceedu (sec et chaud)' },
      { label: 'Zones tempérées', value: 'Printemps · Été · Automne · Hiver' },
    ],
    tags: ['Saisons', 'Ndungu', 'Ceedu', 'Harmattan', 'Climat'],
    sourceNote: 'Météorologie & Calendrier traditionnel pulaar',
    updatedAt: '2026',
  },
  {
    id: 'systeme-solaire-univers',
    section: 'nature_univers',
    subCategory: 'Sciences & Univers',
    titleFr: 'La Terre, le Système solaire et la Voie lactée',
    titleNative: 'Leydi · Naange · Lewru',
    subtitleFr: 'Astronomie · Notre place dans le cosmos',
    summaryFr:
      'Notre planète Terre orbite autour du Soleil parmi 8 planètes principales, au sein de la Voie lactée qui compte des centaines de milliards d’étoiles.',
    bodyParagraphsFr: [
      'La lumière du Soleil met environ 8 minutes et 20 secondes pour parcourir les quelque 150 millions de kilomètres qui nous séparent de lui.',
      'La Lune, notre satellite naturel situé en moyenne à 384 400 km, rythme les marées et les calendriers lunaires partout sur Terre.',
    ],
    keyFacts: [
      { label: 'Distance Terre–Soleil', value: 'env. 149,6 millions de km' },
      { label: 'Distance Terre–Lune', value: 'env. 384 400 km' },
      { label: 'Planètes du système', value: '8 (Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune)' },
    ],
    tags: ['Univers', 'Terre', 'Soleil', 'Lune', 'Sciences'],
    sourceNote: 'Union astronomique internationale (UAI)',
    updatedAt: '2026',
  },
];

export const ALL_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  ...COUNTRIES_ENTRIES,
  ...CITIES_ENTRIES,
  ...PROFESSIONS_ENTRIES,
  ...HISTORY_ENTRIES,
  ...NATURE_UNIVERSE_ENTRIES,
];

// ==================== 6. PROVERBES & SAGESSES DU MONDE ====================

export const WORLD_PROVERBS: WorldProverbEntry[] = [
  {
    id: 'prov-pul-1',
    originGroup: 'Pulaar / Peul',
    originDetail: 'Tradition orale pulaar (Afrique de l’Ouest)',
    originalText: 'Neddo ko bandum.',
    textFr: 'L’être humain est le remède (et le soutien) de l’être humain.',
    meaningFr: 'Aucun être humain ne se suffit à lui-même ; c’est par la solidarité, l’écoute et l’entraide que l’on guérit et que l’on grandit.',
    lifeLessonFr: 'Cultiver la fraternité et la présence bienveillante envers autrui.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-pul-2',
    originGroup: 'Pulaar / Peul',
    originDetail: 'Tradition orale pulaar',
    originalText: 'Munyal ko jawdi.',
    textFr: 'La patience est une richesse.',
    meaningFr: 'Savoir attendre avec dignité et persévérance vaut davantage que la précipitation.',
    lifeLessonFr: 'Les grandes œuvres et les vraies réussites se construisent dans la durée.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-pul-3',
    originGroup: 'Pulaar / Peul',
    originDetail: 'Tradition orale pulaar',
    originalText: 'Ko gite njiyi, hakkille anndata.',
    textFr: 'Ce que les yeux observent, l’intelligence le comprend.',
    meaningFr: 'L’observation attentive du monde et de la nature est le point de départ de la sagesse.',
    lifeLessonFr: 'Prendre le temps de regarder et d’apprendre avant de juger.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-pul-4',
    originGroup: 'Pulaar / Peul',
    originDetail: 'Tradition orale pulaar',
    originalText: 'Junngo ngootoro waawaa fiɓde tappungal.',
    textFr: 'Une seule main ne peut nouer un fagot.',
    meaningFr: 'Les tâches importantes demandent l’union et la coopération de plusieurs personnes.',
    lifeLessonFr: 'Travailler ensemble multiplie la force de chacun.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-pul-5',
    originGroup: 'Pulaar / Peul',
    originDetail: 'Tradition orale peule',
    originalText: 'Goonga ina metti, kono ina wuurina.',
    textFr: 'La vérité peut être exigeante, mais elle fait vivre.',
    meaningFr: 'L’honnêteté peut parfois déranger sur le moment, mais elle construit la confiance durable.',
    lifeLessonFr: 'Préférer la sincérité à la flatterie.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-afr-1',
    originGroup: 'Afrique de l’Ouest',
    originDetail: 'Sagesse wolof (Sénégal)',
    originalText: 'Nit, nit ay garabam.',
    textFr: 'L’être humain est le remède de l’être humain.',
    meaningFr: 'Proverbe frère du proverbe pulaar « Neddo ko bandum », rappelant le lien profond entre les cultures sénégalaises.',
    lifeLessonFr: 'Prendre soin des liens humains est notre trésor le plus précieux.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-afr-2',
    originGroup: 'Afrique de l’Ouest',
    originDetail: 'Sagesse ouest-africaine (Mali — attribuée à Amadou Hampâté Bâ)',
    textFr: 'En Afrique, un vieillard qui meurt est une bibliothèque qui brûle.',
    meaningFr: 'Les aînés portent une mémoire orale irremplaçable d’histoire, de langues, de métiers et de généalogies.',
    lifeLessonFr: 'Écouter, honorer et transmettre la parole des anciens.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-afr-3',
    originGroup: 'Afrique de l’Ouest',
    originDetail: 'Proverbe africain largement attesté',
    textFr: 'Si tu veux aller vite, marche seul ; si tu veux aller loin, marchons ensemble.',
    meaningFr: 'La solitude peut sembler rapide, mais la persévérance sur le long terme repose sur la solidarité.',
    lifeLessonFr: 'Construire des projets collectifs durables.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-afr-4',
    originGroup: 'Afrique de l’Ouest',
    originDetail: 'Sagesse ouest-africaine',
    textFr: 'Ce n’est pas le jour de la chasse qu’il faut élever le chien.',
    meaningFr: 'La préparation patiente précède toujours le moment de l’épreuve.',
    lifeLessonFr: 'Se préparer et apprendre régulièrement, avant l’urgence.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-afr-5',
    originGroup: 'Afrique de l’Ouest',
    originDetail: 'Sagesse ashanti / Afrique de l’Ouest',
    textFr: 'La sagesse est comme le tronc du baobab : une seule personne ne peut l’embrasser tout entier.',
    meaningFr: 'Personne ne détient tout le savoir seul ; la connaissance est un bien partagé entre tous les peuples.',
    lifeLessonFr: 'Rester humble et ouvert à ce que les autres savent.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-ara-1',
    originGroup: 'Maghreb & Monde arabe',
    originDetail: 'Proverbe arabe classique',
    originalText: 'اطلبوا العلم من المهد إلى اللحد.',
    textFr: 'Cherche le savoir du berceau jusqu’au dernier jour.',
    meaningFr: 'Il n’y a pas d’âge pour apprendre, découvrir et transmettre.',
    lifeLessonFr: 'Rester curieux à 16 ans comme à 90 ans.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-ara-2',
    originGroup: 'Maghreb & Monde arabe',
    originDetail: 'Proverbe maghrébin',
    textFr: 'Celui qui plante un palmier n’en mange pas toujours les premières dattes, mais ses enfants s’assoient à son ombre.',
    meaningFr: 'Les gestes généreux dépassent une seule vie et bénissent les générations futures.',
    lifeLessonFr: 'Agir aussi pour ceux qui viendront après nous.',
    authenticity: 'tradition_orale_attestee',
  },
  {
    id: 'prov-eur-1',
    originGroup: 'Europe',
    originDetail: 'Proverbe français',
    textFr: 'Petit à petit, l’oiseau fait son nid.',
    meaningFr: 'La régularité et la patience finissent toujours par bâtir une œuvre solide.',
    lifeLessonFr: 'Avancer étape par étape sans se décourager.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-eur-2',
    originGroup: 'Europe',
    originDetail: 'Sagesse antique méditerranéenne',
    textFr: 'Connais-toi toi-même.',
    meaningFr: 'Comprendre ses propres racines, forces et limites est la clé de la lucidité.',
    lifeLessonFr: 'Cultiver la connaissance de soi et de son héritage.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-asi-1',
    originGroup: 'Asie',
    originDetail: 'Proverbe chinois (Lao Tseu)',
    textFr: 'Un voyage de mille lieues commence toujours par un premier pas.',
    meaningFr: 'Même les plus grands projets commencent par une action simple, concrète et sérieuse.',
    lifeLessonFr: 'Oser commencer avec soin plutôt que d’attendre la perfection.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-asi-2',
    originGroup: 'Asie',
    originDetail: 'Proverbe japonais',
    textFr: 'Tomber sept fois, se relever huit fois.',
    meaningFr: 'La force véritable réside dans la persévérance après chaque difficulté.',
    lifeLessonFr: 'Ne jamais laisser un obstacle définir sa valeur.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-ame-1',
    originGroup: 'Amériques',
    originDetail: 'Sagesse autochtone d’Amérique (souvent citée à travers les nations)',
    textFr: 'Nous n’héritons pas de la Terre de nos ancêtres, nous l’empruntons à nos enfants.',
    meaningFr: 'La nature, l’eau et la biodiversité sont un dépôt sacré à transmettre intact.',
    lifeLessonFr: 'Respecter la Terre dans chacun de nos gestes.',
    authenticity: 'reference_classique',
  },
  {
    id: 'prov-ame-2',
    originGroup: 'Amériques',
    originDetail: 'Proverbe créole haïtien',
    originalText: 'Men anpil, chay pa lou.',
    textFr: 'Avec beaucoup de mains, la charge n’est pas lourde.',
    meaningFr: 'L’entraide communautaire rend légers les fardeaux les plus lourds.',
    lifeLessonFr: 'S’unir pour réussir ensemble.',
    authenticity: 'tradition_orale_attestee',
  },
];

// ==================== 7. TIINDI — DEVINETTES & SAGESSES ====================

export const TIINDI_RIDDLES: TiindiRiddleEntry[] = [
  {
    id: 'tiindi-1',
    category: 'Nature & Ciel',
    level: 'Accessible',
    originNote: 'Devinette d’observation inspirée des veillées sahéliennes',
    authenticity: 'devinette_educative',
    questionFr: 'Je voyage autour du monde entier sans jamais quitter mon chemin dans le ciel, je réveille les champs et je ne coûte rien à personne. Qui suis-je ?',
    hintFr: 'On m’appelle « Naange » en pulaar.',
    answerFr: 'Le Soleil',
    answerPulaar: 'Naange',
    lessonFr: 'La lumière et la chaleur sont partagées équitablement avec tous les vivants.',
  },
  {
    id: 'tiindi-2',
    category: 'Nature & Ciel',
    level: 'Accessible',
    originNote: 'Devinette traditionnelle d’observation',
    authenticity: 'devinette_educative',
    questionFr: 'J’accompagne chacun en plein jour, je grandis le matin et le soir, mais je disparais dès que la nuit tombe. Qui suis-je ?',
    hintFr: 'Regarde sur le sol lorsque le soleil brille derrière toi.',
    answerFr: 'L’ombre',
    answerPulaar: 'Mbeelu',
    lessonFr: 'Certaines présences ne se révèlent qu’à la lumière.',
  },
  {
    id: 'tiindi-3',
    category: 'Nature & Ciel',
    level: 'Intermédiaire',
    originNote: 'Devinette d’observation sahélienne',
    authenticity: 'devinette_educative',
    questionFr: 'Je tombe du ciel sans me blesser, je fais chanter les toits pendant Ndungu et je réveille les graines endormies dans la terre. Qui suis-je ?',
    hintFr: 'On m’attend avec joie à la fin de la saison sèche (Ceedu).',
    answerFr: 'La pluie',
    answerPulaar: 'Toɓo',
    lessonFr: 'La patience durant la saison sèche est récompensée par le retour de l’eau.',
  },
  {
    id: 'tiindi-4',
    category: 'Vie quotidienne',
    level: 'Accessible',
    originNote: 'Devinette éducative sur les métiers de la matière',
    authenticity: 'devinette_educative',
    questionFr: 'Je suis molle quand on me mouille, les mains de l’artiste me donnent un visage, et le feu me rend solide pour des siècles. Qui suis-je ?',
    hintFr: 'Je suis la matière du potier et du céramiste.',
    answerFr: 'L’argile (la terre cuite)',
    answerPulaar: 'Loopal',
    lessonFr: 'L’épreuve maîtrisée transforme la fragilité en solidité durable.',
  },
  {
    id: 'tiindi-5',
    category: 'Sagesse & Observation',
    level: 'Intermédiaire',
    originNote: 'Devinette de sagesse universelle',
    authenticity: 'devinette_educative',
    questionFr: 'Plus on me partage avec les autres, plus je grandis ; si on me garde enfermé, je finis par m’éteindre. Qui suis-je ?',
    hintFr: 'Les anciens le transmettent à travers les langues et les livres.',
    answerFr: 'Le savoir (la connaissance)',
    answerPulaar: 'Ganndal',
    lessonFr: 'Transmettre ce que l’on sait enrichit autant celui qui donne que celui qui reçoit.',
  },
  {
    id: 'tiindi-6',
    category: 'Langue & Mémoire',
    level: 'Intermédiaire',
    originNote: 'Devinette éducative sur la parole',
    authenticity: 'devinette_educative',
    questionFr: 'Je n’ai ni poids ni couleur, je peux voyager plus vite qu’un cheval, blesser comme une épine ou apaiser comme une source fraîche. Qui suis-je ?',
    hintFr: 'Le Pulaaku enseigne à la mesurer avec sagesse.',
    answerFr: 'La parole',
    answerPulaar: 'Haala / Konngol',
    lessonFr: 'Choisir des mots justes et respectueux est une force immense.',
  },
  {
    id: 'tiindi-7',
    category: 'Nature & Ciel',
    level: 'Accessible',
    originNote: 'Devinette d’observation sur la flore africaine',
    authenticity: 'devinette_educative',
    questionFr: 'Mes branches ressemblent à des racines tournées vers le ciel, mon tronc garde l’eau pendant des siècles et les villages se réunissent sous mon ombre. Qui suis-je ?',
    hintFr: 'Mon fruit s’appelle ɓuy (pain de singe).',
    answerFr: 'Le baobab',
    answerPulaar: 'Ɓokki',
    lessonFr: 'Les racines profondes permettent de traverser les saisons les plus arides.',
  },
  {
    id: 'tiindi-8',
    category: 'Vie quotidienne',
    level: 'Accessible',
    originNote: 'Devinette éducative',
    authenticity: 'devinette_educative',
    questionFr: 'J’ai des dents mais je ne mange jamais ; j’aide à mettre de l’ordre chaque matin. Qui suis-je ?',
    hintFr: 'On m’utilise pour se coiffer.',
    answerFr: 'Le peigne',
    lessonFr: 'L’apparence d’un mot peut cacher un tout autre usage.',
  },
  {
    id: 'tiindi-9',
    category: 'Sagesse & Observation',
    level: 'Réflexion',
    originNote: 'Devinette philosophique',
    authenticity: 'devinette_educative',
    questionFr: 'Je cours sans jamais me fatiguer, j’ai un lit mais je ne dors jamais, et j’ai une embouchure mais je ne parle pas. Qui suis-je ?',
    hintFr: 'Le Sénégal, le Niger et le Nil en sont des exemples majestueux.',
    answerFr: 'Le fleuve',
    answerPulaar: 'Maayo',
    lessonFr: 'La constance finit toujours par rejoindre l’océan.',
  },
  {
    id: 'tiindi-10',
    category: 'Sagesse & Observation',
    level: 'Réflexion',
    originNote: 'Devinette sur le temps',
    authenticity: 'devinette_educative',
    questionFr: 'On ne peut ni me voir ni me retenir dans sa main, je transforme les jeunes arbres en forêts et les épreuves en sagesse. Qui suis-je ?',
    hintFr: 'Chaque jour qui passe me mesure.',
    answerFr: 'Le temps',
    answerPulaar: 'Waktu / Jamaanu',
    lessonFr: 'Chaque âge de la vie, de 16 à 100 ans et plus, apporte sa propre lumière.',
  },
  {
    id: 'tiindi-11',
    category: 'Langue & Mémoire',
    level: 'Intermédiaire',
    originNote: 'Devinette éducative sur les écritures du monde',
    authenticity: 'devinette_educative',
    questionFr: 'Je suis né en Guinée en 1989 grâce à deux frères, je me lis de droite à gauche et je permets d’écrire le pulaar avec ses propres lettres. Qui suis-je ?',
    hintFr: 'Mon nom commence par la lettre A.',
    answerFr: 'L’alphabet Adlam',
    answerPulaar: 'Adlam (𞤀𞤁𞤂𞤀𞤃)',
    lessonFr: 'Une langue écrite et transmise traverse les siècles avec fierté.',
  },
  {
    id: 'tiindi-12',
    category: 'Vie quotidienne',
    level: 'Intermédiaire',
    originNote: 'Devinette éducative sur les arts',
    authenticity: 'devinette_educative',
    questionFr: 'On croit que je suis un simple morceau de bois ou de fer abandonné, jusqu’au jour où les mains d’un sculpteur révèlent la forme qui dormait en moi. Qu’est-ce que je deviens ?',
    hintFr: 'Pense à l’atelier de Papa Malick Dieng à Tambacounda.',
    answerFr: 'Une œuvre d’art',
    lessonFr: 'La vraie créativité révèle la beauté là où d’autres ne voient que de la matière ordinaire.',
  },
];

// ==================== 8. LES 10 DIMENSIONS DE PULAAR ====================

export const PULAAR_TEN_DIMENSIONS: PulaarDimensionItem[] = [
  {
    number: 1,
    titleFr: 'Dimension linguistique',
    subtitleFr: 'Pulaar au cœur · Toutes les langues de l’humanité en passerelle',
    descriptionFr: 'Préserver toutes les variantes du pulaar/fulfulde et ouvrir progressivement un pont respectueux vers toutes les langues et écritures du monde.',
    targetSection: 'langues',
  },
  {
    number: 2,
    titleFr: 'Dimension culturelle et patrimoniale',
    subtitleFr: 'Mémoire, arts vivants & hommage aux créateurs',
    descriptionFr: 'Honorer la littérature orale, les traditions, l’artisanat africain et le Musée Virtuel Papa Malick Dieng — L’Âme de la Matière.',
    targetSection: 'proverbes',
  },
  {
    number: 3,
    titleFr: 'Dimension éducative et scientifique',
    subtitleFr: 'Apprendre librement de 16 à 100 ans et plus',
    descriptionFr: 'Encyclopédie vérifiée, quiz renouvelables, calcul mental apaisé sans chronomètre imposé et sciences accessibles à tous.',
    targetSection: 'nature_univers',
  },
  {
    number: 4,
    titleFr: 'Dimension géographique et voyageuse',
    subtitleFr: 'Des grands continents aux petits villages',
    descriptionFr: 'Explorer les pays, capitales, villes et villages avec la même dignité — de Tambacounda et Kaolack jusqu’aux quatre coins du globe.',
    targetSection: 'pays',
  },
  {
    number: 5,
    titleFr: 'Dimension professionnelle et artisanale',
    subtitleFr: 'Comprendre tous les métiers du monde',
    descriptionFr: 'Découvrir les métiers d’art, de la terre, de la santé, de l’éducation et du numérique, reliés aux artisans réels.',
    targetSection: 'metiers',
  },
  {
    number: 6,
    titleFr: 'Dimension historique et mémorielle',
    subtitleFr: 'Comprendre le passé pour éclairer le présent',
    descriptionFr: 'Des origines de l’humanité en Afrique aux grands empires et cités savantes, en distinguant faits datés et traditions orales.',
    targetSection: 'histoire',
  },
  {
    number: 7,
    titleFr: 'Dimension économique et pratique',
    subtitleFr: 'Outils quotidiens fiables et gratuits',
    descriptionFr: 'Calculatrice commerciale exacte, monnaie à rendre et convertisseur de devises indicatif pour le marché et les activités quotidiennes.',
  },
  {
    number: 8,
    titleFr: 'Dimension écologique et cosmique',
    subtitleFr: 'Animaux, plantes, saisons et étoiles',
    descriptionFr: 'Observer le vivant, protéger les espèces menacées, comprendre les saisons du Sahel et contempler l’Univers.',
    targetSection: 'nature_univers',
  },
  {
    number: 9,
    titleFr: 'Dimension inclusive et universelle',
    subtitleFr: 'Accessibilité gratuite pour tous les handicaps',
    descriptionFr: 'Voix naturelle fluide, textes agrandissables, contraste élevé, réduction d’animations et respect des langues des signes.',
  },
  {
    number: 10,
    titleFr: 'Dimension intergénérationnelle',
    subtitleFr: 'Relier les jeunes, les parents et les aînés',
    descriptionFr: 'Un Coffre aux Souvenirs personnel et privé pour transmettre récits familiaux, proverbes et savoirs d’une génération à l’autre.',
    targetSection: 'souvenirs',
  },
];

// ==================== 9. UNIVERSAL INSTANT LOCAL SEARCH (ZERO AI QUOTA) ====================

export interface UniversalSearchResult {
  id: string;
  kind: 'article' | 'proverb' | 'tiindi' | 'language' | 'artist';
  section?: KnowledgeSectionId;
  title: string;
  subtitle: string;
}

export function searchUniversalKnowledge(query: string, limit = 12): UniversalSearchResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const results: UniversalSearchResult[] = [];

  // Match Papa Malick Dieng Museum directly
  if (
    'papa malick dieng tambacounda kaolack sculpteur peintre plasticien musee matiere'.includes(q) ||
    q.includes('malick') ||
    q.includes('dieng') ||
    q.includes('musée') ||
    q.includes('musee')
  ) {
    results.push({
      id: PAPA_MALICK_DIENG_SLUG,
      kind: 'artist',
      title: 'Musée Virtuel : Papa Malick Dieng — L’Âme de la Matière',
      subtitle: 'Artiste Pionnier d’Honneur · Kaolack & Tambacounda (Sénégal)',
    });
  }

  for (const art of ALL_KNOWLEDGE_ARTICLES) {
    const haystack = `${art.titleFr} ${art.titleNative || ''} ${art.subtitleFr} ${art.summaryFr} ${art.tags.join(' ')}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: art.id,
        kind: 'article',
        section: art.section,
        title: art.titleFr,
        subtitle: `${art.subCategory} · ${art.subtitleFr}`,
      });
    }
    if (results.length >= limit) return results;
  }

  for (const lang of LIVING_LANGUAGES) {
    const haystack = `${lang.nameFr} ${lang.nativeName} ${lang.countriesFr} ${lang.scriptNameFr} ${lang.familyFr}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: lang.id,
        kind: 'language',
        section: 'langues',
        title: `${lang.nameFr} (${lang.nativeName})`,
        subtitle: `Les langues vivantes de l’humanité · ${lang.scriptNameFr}`,
      });
    }
    if (results.length >= limit) return results;
  }

  for (const prov of WORLD_PROVERBS) {
    const haystack = `${prov.textFr} ${prov.originalText || ''} ${prov.originGroup} ${prov.meaningFr}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: prov.id,
        kind: 'proverb',
        section: 'proverbes',
        title: `« ${prov.textFr} »`,
        subtitle: `Proverbe · ${prov.originGroup}`,
      });
    }
    if (results.length >= limit) return results;
  }

  for (const r of TIINDI_RIDDLES) {
    const haystack = `${r.questionFr} ${r.answerFr} ${r.category}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: r.id,
        kind: 'tiindi',
        section: 'tiindi',
        title: r.questionFr.slice(0, 72) + (r.questionFr.length > 72 ? '…' : ''),
        subtitle: `Tiindi & Devinette · ${r.category}`,
      });
    }
    if (results.length >= limit) return results;
  }

  return results;
}

export function isCraftLinkedToPapaMalickDieng(craftId: string): boolean {
  return PAPA_MALICK_DIENG_CRAFT_IDS.has(craftId);
}
