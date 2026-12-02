/**
 * Répertoire illustré des Animaux du Monde (Daabaaji Aduna)
 * avec noms authentiques en Pulaar, phonétique, habitats, régimes et requêtes Wikimedia Commons HD.
 */

export type WorldAnimalCategory =
  | 'savane_sahel'
  | 'forets_montagnes'
  | 'oiseaux'
  | 'oceans_fleuves'
  | 'insectes_petits';

export interface WorldAnimalEntry {
  id: string;
  category: WorldAnimalCategory;
  nameFr: string;
  nameEn: string;
  namePulaar: string;
  phonetic: string;
  regionFr: string;
  regionFf: string;
  dietFr: string;
  noteFr: string;
  noteFf: string;
  wikimediaQuery: string;
  wikimediaFallback: string;
}

export const WORLD_ANIMALS: WorldAnimalEntry[] = [
  // ==================== 1. SAVANE, SAHEL & ÉLEVAGE ====================
  {
    id: 'animal-cow',
    category: 'savane_sahel',
    nameFr: 'Vache / Zébu',
    nameEn: 'Cow / Zebu cattle',
    namePulaar: 'Nagge (pl. Na’i)',
    phonetic: '[nag-gué / na-i]',
    regionFr: 'Sahel · Afrique · Monde entier',
    regionFf: 'Sahel · Afrik · Aduna fof',
    dietFr: 'Herbivore',
    noteFr:
      'Compagne emblématique de la culture pastorale peule (ngaynaaka), source de lait nourricier (kosam) et symbole d’abondance et de lien communautaire.',
    noteFf:
      'Nagge ko jawdi ɓurndi teddude e pinal ngaynaaka Fulɓe, ndokkoore kosam e nguura ɓesngu.',
    wikimediaQuery: 'Zebu Fulani cattle West Africa Sahel herd',
    wikimediaFallback: 'Zebu cattle Africa',
  },
  {
    id: 'animal-lion',
    category: 'savane_sahel',
    nameFr: 'Lion d’Afrique',
    nameEn: 'African Lion',
    namePulaar: 'Mbaroodi (Ndottiiwa)',
    phonetic: '[mba-roo-di]',
    regionFr: 'Savanes d’Afrique subsaharienne',
    regionFf: 'Ladde Afrik',
    dietFr: 'Carnivore',
    noteFr:
      'Grand félin majestueux vivant en troupe familiale, figure de courage et de dignité dans les récits, proverbes et épopées africaines.',
    noteFf:
      'Mbaroodi ko laamɗo ladde, maande cuusal e teddungal e nder taali e daartol Afrik.',
    wikimediaQuery: 'Panthera leo African lion savanna portrait',
    wikimediaFallback: 'African lion wildlife',
  },
  {
    id: 'animal-elephant',
    category: 'savane_sahel',
    nameFr: 'Éléphant d’Afrique',
    nameEn: 'African Elephant',
    namePulaar: 'Ñiiwa (Nyelbi)',
    phonetic: '[nyii-wa]',
    regionFr: 'Savanes et forêts d’Afrique',
    regionFf: 'Ladde e leɗɗe Afrik',
    dietFr: 'Herbivore',
    noteFr:
      'Plus grand mammifère terrestre vivant, célèbre pour sa mémoire remarquable, sa trompe agile et la solidarité exemplaire de ses troupeaux.',
    noteFf:
      'Ñiiwa ko daaba ɓurɗo mawnude e leydi, anndiraaɗo hakkille mum e ballondiral mum e ɓesngu.',
    wikimediaQuery: 'Loxodonta africana African bush elephant savanna',
    wikimediaFallback: 'African elephant savanna',
  },
  {
    id: 'animal-giraffe',
    category: 'savane_sahel',
    nameFr: 'Girafe',
    nameEn: 'Giraffe',
    namePulaar: 'Tireewa',
    phonetic: '[ti-rée-wa]',
    regionFr: 'Savanes d’Afrique',
    regionFf: 'Ladde Afrik',
    dietFr: 'Herbivore',
    noteFr:
      'Plus grand animal du monde en hauteur, atteignant les cimes des acacias grâce à son long cou gracieux et sa langue préhensile.',
    noteFf:
      'Tireewa ko daaba ɓurɗo toowde e winndere, nyaamoowo haakooji dow leɗɗe.',
    wikimediaQuery: 'Giraffa camelopardalis giraffe African savanna',
    wikimediaFallback: 'Giraffe wildlife Africa',
  },
  {
    id: 'animal-camel',
    category: 'savane_sahel',
    nameFr: 'Dromadaire / Chameau',
    nameEn: 'Dromedary Camel',
    namePulaar: 'Ngeelooba',
    phonetic: '[ngée-loo-ba]',
    regionFr: 'Sahara · Sahel · Moyen-Orient · Asie',
    regionFf: 'Sahara · Sahel · Fuɗnaange hakkundeejo',
    dietFr: 'Herbivore',
    noteFr:
      'Vaisseau du désert capable de parcourir de longues distances sans eau, compagnon historique des caravanes transsahariennes.',
    noteFf:
      'Ngeelooba ko daaba muñoowo ɗomka e nder jeereende, balloowo jahrooɓe Sahara.',
    wikimediaQuery: 'Camelus dromedarius Sahara desert caravan',
    wikimediaFallback: 'Dromedary camel desert',
  },
  {
    id: 'animal-horse',
    category: 'savane_sahel',
    nameFr: 'Cheval',
    nameEn: 'Horse',
    namePulaar: 'Puccu (pl. Pucci)',
    phonetic: '[pout-tchou]',
    regionFr: 'Afrique · Europe · Asie · Amériques',
    regionFf: 'Afrik · Orop · Aasi · Amerik',
    dietFr: 'Herbivore',
    noteFr:
      'Symbole de noblesse, de vitesse et de loyauté, célébré dans les fantasias, les fêtes équestres et la poésie héroïque du Fuuta et du Sahel.',
    noteFf:
      'Puccu ko maande teddungal e yaawre, yetteteengu e jimɗi e kewuuji Fuuta e Sahel.',
    wikimediaQuery: 'Arabian horse galloping golden light',
    wikimediaFallback: 'Horse running field',
  },
  {
    id: 'animal-sheep',
    category: 'savane_sahel',
    nameFr: 'Mouton / Bélier',
    nameEn: 'Sheep / Ram',
    namePulaar: 'Mbaalu / Njawdiri',
    phonetic: '[mbaa-lou / ndjaw-di-ri]',
    regionFr: 'Monde entier',
    regionFf: 'Aduna fof',
    dietFr: 'Herbivore',
    noteFr:
      'Animal paisible élevé en Afrique et dans le monde pour sa laine, son lait et les grandes célébrations familiales (Tabaski).',
    noteFf:
      'Mbaalu e njawdiri ko daabaaji jam, reeneteeɗi e galleeji e teddineteeɗi e juulde Taaske.',
    wikimediaQuery: 'Ladoum sheep ram West Africa Senegal',
    wikimediaFallback: 'Sheep flock pasture',
  },
  {
    id: 'animal-goat',
    category: 'savane_sahel',
    nameFr: 'Chèvre',
    nameEn: 'Goat',
    namePulaar: 'Mbeewa (pl. Be’i)',
    phonetic: '[mbée-wa]',
    regionFr: 'Afrique · Méditerranée · Asie · Monde',
    regionFf: 'Afrik · Mediteraane · Aasi · Aduna',
    dietFr: 'Herbivore',
    noteFr:
      'Agile et résistante, la chèvre s’adapte aux terres arides comme aux montagnes et fournit un lait riche et digeste.',
    noteFf:
      'Mbeewa ko daaba jaawɗo e tiiɗɗo, moƴƴo e leyɗeele joorɗe e kooseeje.',
    wikimediaQuery: 'West African Sahel goat herd',
    wikimediaFallback: 'Domestic goat nature',
  },
  {
    id: 'animal-hippo',
    category: 'savane_sahel',
    nameFr: 'Hippopotame',
    nameEn: 'Hippopotamus',
    namePulaar: 'Ngabbu',
    phonetic: '[ngab-bou]',
    regionFr: 'Fleuves et lacs d’Afrique',
    regionFf: 'Maaje e beeli Afrik',
    dietFr: 'Herbivore',
    noteFr:
      'Géant semi-aquatique des grands fleuves africains (Sénégal, Niger, Nil), passant la journée dans l’eau fraîche et broutant la nuit sur les berges.',
    noteFf:
      'Ngabbu ko daaba mawɗo gonɗo e maaje Afrik ñalawma, yaltata e jamma ngam ñaamde huɗo.',
    wikimediaQuery: 'Hippopotamus amphibius river Africa',
    wikimediaFallback: 'Hippopotamus water Africa',
  },
  {
    id: 'animal-crocodile',
    category: 'savane_sahel',
    nameFr: 'Crocodile du Nil',
    nameEn: 'Nile Crocodile',
    namePulaar: 'Noorwa',
    phonetic: '[noor-wa]',
    regionFr: 'Fleuves et marigots d’Afrique',
    regionFf: 'Maaje e caanɗi Afrik',
    dietFr: 'Carnivore',
    noteFr:
      'Reptile ancestral présent depuis des millions d’années dans les grands cours d’eau africains, protecteur surprenant de ses petits.',
    noteFf:
      'Noorwa ko daaba ndiyam e leydi, guurɗo gila e jamaanuji ɓooyɗi e maaje Afrik.',
    wikimediaQuery: 'Crocodylus niloticus Nile crocodile riverbank',
    wikimediaFallback: 'Nile crocodile Africa',
  },
  {
    id: 'animal-hyena',
    category: 'savane_sahel',
    nameFr: 'Hyène tachetée',
    nameEn: 'Spotted Hyena',
    namePulaar: 'Fowru (pl. Pobbi)',
    phonetic: '[fow-rou]',
    regionFr: 'Savanes d’Afrique',
    regionFf: 'Ladde Afrik',
    dietFr: 'Carnivore / Charognard',
    noteFr:
      'Personnage célèbre des contes traditionnels peuls (Fowru et Bojel le lièvre), jouant un rôle écologique essentiel dans la savane.',
    noteFf:
      'Fowru ko daaba lolluɗo e taali Fulɓe, balloowo laaɓingol ladde.',
    wikimediaQuery: 'Crocuta crocuta spotted hyena African savanna',
    wikimediaFallback: 'Spotted hyena Africa',
  },
  {
    id: 'animal-zebra',
    category: 'savane_sahel',
    nameFr: 'Zèbre',
    nameEn: 'Zebra',
    namePulaar: 'Mbaam-ladde diidiiɗo',
    phonetic: '[mbaam-lad-dé]',
    regionFr: 'Afrique de l’Est et australe',
    regionFf: 'Afrik Fuɗnaange e Worgo',
    dietFr: 'Herbivore',
    noteFr:
      'Équidé sauvage aux rayures noires et blanches uniques comme des empreintes digitales, vivant en hardes solidaires.',
    noteFf:
      'Daaba ladde mo diidi ɓaleeji e daneeji ceertuɗi, guurɗo e dental.',
    wikimediaQuery: 'Equus quagga plains zebra savanna Kenya',
    wikimediaFallback: 'Zebra herd savanna Africa',
  },

  // ==================== 2. FORÊTS & MONTAGNES DU MONDE ====================
  {
    id: 'animal-gorilla',
    category: 'forets_montagnes',
    nameFr: 'Gorille',
    nameEn: 'Gorilla',
    namePulaar: 'Baadi mawndi / Goriy',
    phonetic: '[baa-di maw-ndi]',
    regionFr: 'Forêts d’Afrique centrale (RDC, Rwanda, Ouganda, Cameroun, Gabon)',
    regionFf: 'Leɗɗe Afrik Hakkundeejo',
    dietFr: 'Herbivore / Frugivore',
    noteFr:
      'Grand singe paisible et profondément social des forêts tropicales africaines, protégé comme trésor de la biodiversité mondiale.',
    noteFf:
      'Daaba hakkilanteejo e jam e nder leɗɗe Afrik Hakkundeejo, jeyaaɗo e jawdi tagoore winndere.',
    wikimediaQuery: 'Gorilla beringei mountain gorilla Rwanda forest',
    wikimediaFallback: 'Mountain gorilla Africa',
  },
  {
    id: 'animal-chimpanzee',
    category: 'forets_montagnes',
    nameFr: 'Chimpanzé',
    nameEn: 'Chimpanzee',
    namePulaar: 'Waandu / Baadi',
    phonetic: '[waan-dou]',
    regionFr: 'Afrique de l’Ouest et centrale (Guinée, Sénégal oriental, Côte d’Ivoire, Congo)',
    regionFf: 'Afrik Hiirnaange e Hakkundeejo',
    dietFr: 'Omnivore',
    noteFr:
      'Primate extrêmement intelligent utilisant des brindilles et des pierres comme outils, présent notamment au Fouta-Djalon et au Niokolo-Koba.',
    noteFf:
      'Waandu ko daaba hakkilanteejo kuutortooɗo caɗe e kaaƴe, taweteeɗo e Fuuta Jaloo e Senegaal.',
    wikimediaQuery: 'Pan troglodytes chimpanzee African forest',
    wikimediaFallback: 'Chimpanzee wildlife',
  },
  {
    id: 'animal-tiger',
    category: 'forets_montagnes',
    nameFr: 'Tigre',
    nameEn: 'Tiger',
    namePulaar: 'Tiigar (Cewngu Aasi)',
    phonetic: '[tii-gar]',
    regionFr: 'Asie (Inde, Népal, Sibérie, Asie du Sud-Est)',
    regionFf: 'Aasi (Inndo, Siberi)',
    dietFr: 'Carnivore',
    noteFr:
      'Plus grand félin sauvage du monde, reconnaissable à son pelage orangé rayé de noir et à son excellente aisance dans l’eau.',
    noteFf:
      'Daaba ladde mawɗo e Aasi, anndiraaɗo nguru mum ooraas e diidi ɓaleeji.',
    wikimediaQuery: 'Panthera tigris Bengal tiger forest India',
    wikimediaFallback: 'Bengal tiger wildlife',
  },
  {
    id: 'animal-panda',
    category: 'forets_montagnes',
    nameFr: 'Panda géant',
    nameEn: 'Giant Panda',
    namePulaar: 'Pandaa mawɗo',
    phonetic: '[pan-daa]',
    regionFr: 'Montagnes de Chine (Sichuan)',
    regionFf: 'Kooseeje Siin',
    dietFr: 'Herbivore (bambou)',
    noteFr:
      'Ours emblématique noir et blanc vivant dans les forêts brumeuses de bambous en Chine, symbole universel de la protection de la nature.',
    noteFf:
      'Daaba ɓaleejo e daneejo guurɗo e kooseeje Siin, ñaamoowo bambu, maande reengol tagoore.',
    wikimediaQuery: 'Ailuropoda melanoleuca giant panda bamboo China',
    wikimediaFallback: 'Giant panda eating bamboo',
  },
  {
    id: 'animal-bear',
    category: 'forets_montagnes',
    nameFr: 'Ours brun',
    nameEn: 'Brown Bear',
    namePulaar: 'Ursu',
    phonetic: '[our-sou]',
    regionFr: 'Europe · Amérique du Nord · Asie du Nord',
    regionFf: 'Orop · Amerik · Aasi',
    dietFr: 'Omnivore',
    noteFr:
      'Puissant mammifère des forêts boréales et montagnes qui accumule des réserves en automne pour hiberner durant les mois glacials d’hiver.',
    noteFf:
      'Daaba mawɗo e leɗɗe Orop e Amerik, daanotooɗo e sahaa jaangol Dabbunde.',
    wikimediaQuery: 'Ursus arctos brown bear forest mountain',
    wikimediaFallback: 'Brown bear wildlife',
  },
  {
    id: 'animal-wolf',
    category: 'forets_montagnes',
    nameFr: 'Loup gris',
    nameEn: 'Gray Wolf',
    namePulaar: 'Baraa / Rawaandu-ladde',
    phonetic: '[ra-waan-dou lad-dé]',
    regionFr: 'Europe · Asie · Amérique du Nord',
    regionFf: 'Orop · Aasi · Amerik',
    dietFr: 'Carnivore',
    noteFr:
      'Canidé sauvage vivant en meute très organisée et communiquant sur de longues distances par des hurlements sonores.',
    noteFf:
      'Rawaandu-ladde guurdundu e dental, jokkondirndu e daande toownde.',
    wikimediaQuery: 'Canis lupus gray wolf snow forest',
    wikimediaFallback: 'Gray wolf wildlife',
  },
  {
    id: 'animal-kangaroo',
    category: 'forets_montagnes',
    nameFr: 'Kangourou',
    nameEn: 'Kangaroo',
    namePulaar: 'Kanguru',
    phonetic: '[kan-gou-rou]',
    regionFr: 'Australie (Océanie)',
    regionFf: 'Ostarali (Oseani)',
    dietFr: 'Herbivore',
    noteFr:
      'Marsupial emblématique d’Australie se déplaçant par bonds puissants et protégeant son petit dans une poche ventrale.',
    noteFf:
      'Daaba Ostarali diwoowo ko woɗɗi, reenoowo ɓiɗɗo mum e nder jiiba reedu mum.',
    wikimediaQuery: 'Macropus rufus red kangaroo Australia outback',
    wikimediaFallback: 'Kangaroo Australia wildlife',
  },
  {
    id: 'animal-koala',
    category: 'forets_montagnes',
    nameFr: 'Koala',
    nameEn: 'Koala',
    namePulaar: 'Kowalaa',
    phonetic: '[ko-wa-laa]',
    regionFr: 'Forêts d’eucalyptus d’Australie',
    regionFf: 'Leɗɗe Ostarali',
    dietFr: 'Herbivore (eucalyptus)',
    noteFr:
      'Marsupial arboricole paisible d’Australie qui passe la majeure partie de son temps dans les branches d’eucalyptus.',
    noteFf:
      'Daaba jam jooɗotooɗo e dow leɗɗe Ostarali, ñaamoowo haakooji.',
    wikimediaQuery: 'Phascolarctos cinereus koala eucalyptus tree Australia',
    wikimediaFallback: 'Koala tree Australia',
  },
  {
    id: 'animal-jaguar',
    category: 'forets_montagnes',
    nameFr: 'Jaguar',
    nameEn: 'Jaguar',
    namePulaar: 'Jagwaar',
    phonetic: '[djag-waar]',
    regionFr: 'Amazonie & Amérique latine',
    regionFf: 'Amasoni e Amerik',
    dietFr: 'Carnivore',
    noteFr:
      'Plus grand félin des Amériques, nageur habile des forêts tropicales d’Amazonie et figure sacrée des civilisations précolombiennes.',
    noteFf:
      'Daaba ladde ɓurɗo mawnude e Amerik, lummbotooɗo no moƴƴi e maaje Amasoni.',
    wikimediaQuery: 'Panthera onca jaguar Amazon rainforest',
    wikimediaFallback: 'Jaguar big cat wildlife',
  },
  {
    id: 'animal-llama',
    category: 'forets_montagnes',
    nameFr: 'Lama & Alpaga',
    nameEn: 'Llama & Alpaca',
    namePulaar: 'Lamaa (Ngeelooba Andees)',
    phonetic: '[la-maa]',
    regionFr: 'Cordillère des Andes (Pérou, Bolivie, Chili)',
    regionFf: 'Kooseeje Andees (Amerik)',
    dietFr: 'Herbivore',
    noteFr:
      'Camélidé des hauts plateaux andins, précieux compagnon des peuples des montagnes pour sa laine chaude et son pied sûr.',
    noteFf:
      'Daaba kooseeje toowɗe Amerik, dokkoowo leeɓi ngulɗi e balloowo yimɓe.',
    wikimediaQuery: 'Lama glama llama Andes mountains Peru',
    wikimediaFallback: 'Llama Andes Peru',
  },

  // ==================== 3. OISEAUX DU CIEL ====================
  {
    id: 'animal-eagle',
    category: 'oiseaux',
    nameFr: 'Aigle royal / Aigle pêcheur',
    nameEn: 'Eagle',
    namePulaar: 'Dutte / Ciiwal',
    phonetic: '[dout-té / tchii-wal]',
    regionFr: 'Afrique · Europe · Asie · Amériques',
    regionFf: 'Aduna fof',
    dietFr: 'Carnivore',
    noteFr:
      'Rapace souverain à la vue perçante capable de planer très haut dans le ciel et de repérer un mouvement à plusieurs kilomètres.',
    noteFf:
      'Dutte ko sonndu mawndu ndi gite laaɓtuɗe, diwooru toownde e nder asamaan.',
    wikimediaQuery: 'Aquila chrysaetos golden eagle flight',
    wikimediaFallback: 'African fish eagle wildlife',
  },
  {
    id: 'animal-ostrich',
    category: 'oiseaux',
    nameFr: 'Autruche',
    nameEn: 'Ostrich',
    namePulaar: 'Ndaaw (pl. Daawi)',
    phonetic: '[ndaaw]',
    regionFr: 'Savanes et zones arides d’Afrique',
    regionFf: 'Ladde e jeereende Afrik',
    dietFr: 'Omnivore',
    noteFr:
      'Plus grand oiseau vivant sur Terre ; elle ne vole pas mais court à plus de 70 km/h et pond les plus gros œufs du règne animal.',
    noteFf:
      'Ndaaw ko sonndu ɓurndu mawnude e winndere, dogooru yaawndu sanne e nder ladde.',
    wikimediaQuery: 'Struthio camelus common ostrich Africa',
    wikimediaFallback: 'Ostrich wildlife Africa',
  },
  {
    id: 'animal-chicken',
    category: 'oiseaux',
    nameFr: 'Poule & Coq',
    nameEn: 'Hen & Rooster',
    namePulaar: 'Gertogal / Ndontoori',
    phonetic: '[guèr-to-gal / ndon-too-ri]',
    regionFr: 'Monde entier',
    regionFf: 'Aduna fof',
    dietFr: 'Omnivore',
    noteFr:
      'Présents dans les cours familiales de tous les continents ; le chant du coq (ndontoori) annonce l’aube dans tous les villages.',
    noteFf:
      'Gertogal e ndontoori ina ngoni e galleeji winndere fof ; wullango ndontoori ina habra fajiri.',
    wikimediaQuery: 'Rooster chicken colorful feathers farm',
    wikimediaFallback: 'Rooster hen poultry',
  },
  {
    id: 'animal-dove',
    category: 'oiseaux',
    nameFr: 'Colombe & Pigeon',
    nameEn: 'Dove & Pigeon',
    namePulaar: 'Poondu / Maraaɗu',
    phonetic: '[poon-dou]',
    regionFr: 'Monde entier',
    regionFf: 'Aduna fof',
    dietFr: 'Granivore',
    noteFr:
      'Oiseau messager doté d’un remarquable sens de l’orientation, symbole universel de paix, de douceur et d’harmonie.',
    noteFf:
      'Poondu ko sonndu maande jam e belɗam e nder leƴƴi winndere fof.',
    wikimediaQuery: 'White dove bird flying peace nature',
    wikimediaFallback: 'White dove bird',
  },
  {
    id: 'animal-flamingo',
    category: 'oiseaux',
    nameFr: 'Flamant rose',
    nameEn: 'Greater Flamingo',
    namePulaar: 'Sonndu maayo wodeeru',
    phonetic: '[son-ndou maa-yo]',
    regionFr: 'Lagunes d’Afrique (Djoudj au Sénégal, Kenya), Méditerranée, Amériques',
    regionFf: 'Beeli Afrik (Juuɗi Senegaal), Mediteraane',
    dietFr: 'Omnivore (crustacés et algues)',
    noteFr:
      'Échassier élégant dont la couleur rose provient de son alimentation naturelle ; le parc du Djoudj au Sénégal en accueille des milliers.',
    noteFf:
      'Sonndu ŋarɗundu ndu beeli e maaje, taweteendu no feewi to parc Juuɗi e Senegaal.',
    wikimediaQuery: 'Phoenicopterus roseus greater flamingo flock Africa',
    wikimediaFallback: 'Flamingo bird lake',
  },
  {
    id: 'animal-owl',
    category: 'oiseaux',
    nameFr: 'Hibou / Chouette',
    nameEn: 'Owl',
    namePulaar: 'Dugguru / Ndugu',
    phonetic: '[doug-gou-rou]',
    regionFr: 'Tous les continents sauf l’Antarctique',
    regionFf: 'Aduna fof',
    dietFr: 'Carnivore',
    noteFr:
      'Oiseau nocturne au vol parfaitement silencieux et à l’ouïe ultra-fine, souvent associé à la sagesse et à la vigilance.',
    noteFf:
      'Dugguru ko sonndu jamma diwooru e deƴƴere, anndiraandu hakkille e reentaade.',
    wikimediaQuery: 'Bubo bubo eagle owl portrait wildlife',
    wikimediaFallback: 'Owl bird portrait',
  },
  {
    id: 'animal-penguin',
    category: 'oiseaux',
    nameFr: 'Manchot empereur',
    nameEn: 'Emperor Penguin',
    namePulaar: 'Mansoo (Sonndu jaangol)',
    phonetic: '[man-soo]',
    regionFr: 'Antarctique & Hémisphère Sud',
    regionFf: 'Antarktik (Leydi jaangol)',
    dietFr: 'Piscivore',
    noteFr:
      'Oiseau marin incapable de voler mais nageur prodigieux, célèbre pour la solidarité avec laquelle il protège ses œufs dans le froid polaire.',
    noteFf:
      'Sonndu geec lummbotoondu no feewi, reenoore ɓiɗɗo mum e nder jaangol mawngol.',
    wikimediaQuery: 'Aptenodytes forsteri emperor penguin Antarctica',
    wikimediaFallback: 'Emperor penguin snow',
  },
  {
    id: 'animal-peacock',
    category: 'oiseaux',
    nameFr: 'Paon',
    nameEn: 'Peacock',
    namePulaar: 'Paŋ (Sonndu ŋarɗundu)',
    phonetic: '[pan]',
    regionFr: 'Asie du Sud (Inde, Sri Lanka) & Parcs du monde',
    regionFf: 'Aasi (Inndo) e aduna',
    dietFr: 'Omnivore',
    noteFr:
      'Oiseau spectaculaire dont le plumage bleu-émeraude et or se déploie en éventail lumineux.',
    noteFf:
      'Sonndu ŋarɗundu sanne ndu leeɓi bulaa e kaŋŋe jalbooji.',
    wikimediaQuery: 'Pavo cristatus Indian peacock feathers display',
    wikimediaFallback: 'Peacock plumage',
  },

  // ==================== 4. OCÉANS, FLEUVES & MERS ====================
  {
    id: 'animal-fish',
    category: 'oceans_fleuves',
    nameFr: 'Poisson (Fleuves & Océans)',
    nameEn: 'Fish',
    namePulaar: 'Liingu (pl. Liɗɗi)',
    phonetic: '[liin-gou / liɗ-ɗi]',
    regionFr: 'Fleuves, lacs et océans du monde',
    regionFf: 'Maaje e geece aduna fof',
    dietFr: 'Varié',
    noteFr:
      'Richesse nourricière des pêcheurs (Subalɓe) du fleuve Sénégal, du fleuve Niger et de tous les rivages du monde.',
    noteFf:
      'Liingu ko nguura e jawdi Subalɓe e maaje Senegaal, Niiseer e geece winndere fof.',
    wikimediaQuery: 'Colorful tropical coral reef fish underwater',
    wikimediaFallback: 'Fish swimming ocean',
  },
  {
    id: 'animal-whale',
    category: 'oceans_fleuves',
    nameFr: 'Baleine bleue',
    nameEn: 'Blue Whale',
    namePulaar: 'Baleen (Mawɗo geec)',
    phonetic: '[ba-léen]',
    regionFr: 'Tous les grands océans du globe',
    regionFf: 'Geece mawɗe aduna',
    dietFr: 'Plancton & krill',
    noteFr:
      'Plus grand animal ayant jamais vécu sur Terre (jusqu’à 30 mètres), dont les chants profonds voyagent à travers les océans.',
    noteFf:
      'Daaba ɓurɗo mawnude e winndere fof, guurɗo e geece lugguɗe.',
    wikimediaQuery: 'Balaenoptera musculus blue whale ocean',
    wikimediaFallback: 'Humpback whale ocean breach',
  },
  {
    id: 'animal-dolphin',
    category: 'oceans_fleuves',
    nameFr: 'Dauphin',
    nameEn: 'Dolphin',
    namePulaar: 'Dofeeŋ',
    phonetic: '[do-féen]',
    regionFr: 'Océans et mers tempérées et tropicales',
    regionFf: 'Geece aduna',
    dietFr: 'Piscivore',
    noteFr:
      'Mammifère marin joueur et très intelligent qui vit en groupe, communique par sifflements et s’oriente par écholocalisation.',
    noteFf:
      'Daaba geec hakkilanteejo e belɗo, diwoowo e dow bempeƴƴe geec.',
    wikimediaQuery: 'Tursiops truncatus bottlenose dolphin jumping ocean',
    wikimediaFallback: 'Dolphin ocean swimming',
  },
  {
    id: 'animal-turtle',
    category: 'oceans_fleuves',
    nameFr: 'Tortue marine & terrestre',
    nameEn: 'Sea & Land Turtle',
    namePulaar: 'Huunyaare (pl. Kuunye)',
    phonetic: '[houu-nyaa-ré]',
    regionFr: 'Océans tropicaux & savanes du monde',
    regionFf: 'Geece e leydi aduna',
    dietFr: 'Herbivore / Omnivore',
    noteFr:
      'Symbole universel de longévité et de patience, capable de traverser des milliers de kilomètres d’océan pour revenir pondre sur sa plage natale.',
    noteFf:
      'Huunyaare ko maande muñal e nguurndam juutɗam e nder pinal winndere.',
    wikimediaQuery: 'Chelonia mydas green sea turtle coral reef',
    wikimediaFallback: 'Sea turtle underwater',
  },
  {
    id: 'animal-octopus',
    category: 'oceans_fleuves',
    nameFr: 'Pieuvre / Poulpe',
    nameEn: 'Octopus',
    namePulaar: 'Piyewur (Daaba juuɗe jeetati)',
    phonetic: '[pi-yé-wour]',
    regionFr: 'Océans et côtes rocheuses du monde',
    regionFf: 'Geece aduna fof',
    dietFr: 'Carnivore',
    noteFr:
      'Prodige des profondeurs doté de huit bras, de trois cœurs et d’une capacité stupéfiante à changer de couleur pour se camoufler.',
    noteFf:
      'Daaba geec hakkilanteejo mo juuɗe jeetati e ɓerɗe tati, wayloowo noone mum.',
    wikimediaQuery: 'Octopus vulgaris common octopus underwater',
    wikimediaFallback: 'Octopus marine wildlife',
  },
  {
    id: 'animal-shark',
    category: 'oceans_fleuves',
    nameFr: 'Requin',
    nameEn: 'Shark',
    namePulaar: 'Rekeŋ (Liingu mawngu geec)',
    phonetic: '[ré-ken]',
    regionFr: 'Tous les océans du monde',
    regionFf: 'Geece aduna fof',
    dietFr: 'Carnivore / Planctonivore',
    noteFr:
      'Gardien essentiel de l’équilibre des océans présent depuis plus de 400 millions d’années.',
    noteFf:
      'Liingu mawngu geec balloowu deengol potal nguurndam e nder maaje mawɗe.',
    wikimediaQuery: 'Carcharhinus reef shark ocean blue water',
    wikimediaFallback: 'Shark swimming underwater',
  },

  // ==================== 5. INSECTES & PETITES MERVEILLES ====================
  {
    id: 'animal-bee',
    category: 'insectes_petits',
    nameFr: 'Abeille',
    nameEn: 'Honey Bee',
    namePulaar: 'Ñaaku (pl. Ñaaki)',
    phonetic: '[nyaa-kou]',
    regionFr: 'Tous les continents habités',
    regionFf: 'Aduna fof',
    dietFr: 'Nectar et pollen',
    noteFr:
      'Pollinisatrice indispensable aux fruits, aux légumes et aux fleurs de la planète, productrice du miel (njuumri) précieux pour la santé.',
    noteFf:
      'Ñaaku ko balloowo puɗgol ɓiɓɓe leɗɗe e piindi, baɗoowo njuumri belndi e moƴƴundi.',
    wikimediaQuery: 'Apis mellifera honey bee flower pollen',
    wikimediaFallback: 'Honey bee flower',
  },
  {
    id: 'animal-butterfly',
    category: 'insectes_petits',
    nameFr: 'Papillon',
    nameEn: 'Butterfly',
    namePulaar: 'Bedel-Allah / Mallumel',
    phonetic: '[bé-dèl al-lah]',
    regionFr: 'Monde entier',
    regionFf: 'Aduna fof',
    dietFr: 'Nectar',
    noteFr:
      'Insecte aux ailes délicatement colorées qui accomplit une métamorphose merveilleuse de la chenille au vol léger.',
    noteFf:
      'Bedel-Allah ina jogii bippol ŋarɗungol, diwoowol dow piindi.',
    wikimediaQuery: 'Danaus plexippus monarch butterfly flower',
    wikimediaFallback: 'Colorful butterfly flower',
  },
  {
    id: 'animal-ant',
    category: 'insectes_petits',
    nameFr: 'Fourmi',
    nameEn: 'Ant',
    namePulaar: 'Mettu / Ñuuñu',
    phonetic: '[nyouu-nyou]',
    regionFr: 'Monde entier',
    regionFf: 'Aduna fof',
    dietFr: 'Omnivore',
    noteFr:
      'Modèle universel d’entraide et de persévérance, capable de porter plusieurs dizaines de fois son propre poids en équipe.',
    noteFf:
      'Ñuuñu ko yeru golle dental e tiiɗnaare, jeyaaɗo e tinndi hakkille.',
    wikimediaQuery: 'Formicidae ant closeup leaf nature',
    wikimediaFallback: 'Ant nature macro',
  },
  {
    id: 'animal-chameleon',
    category: 'insectes_petits',
    nameFr: 'Caméléon',
    nameEn: 'Chameleon',
    namePulaar: 'Doonyu / Ñoŋoŋ',
    phonetic: '[doo-nyou]',
    regionFr: 'Afrique · Madagascar · Méditerranée · Inde',
    regionFf: 'Afrik · Madagaskaar',
    dietFr: 'Insectivore',
    noteFr:
      'Petit reptile fascinant de Madagascar et d’Afrique aux yeux mobiles indépendants et à la peau changeant de teinte selon la lumière et l’humeur.',
    noteFf:
      'Doonyu ko daaba kaawniɗo wayloowo noone mum, jeyaaɗo e leɗɗe Afrik e Madagaskaar.',
    wikimediaQuery: 'Furcifer pardalis panther chameleon Madagascar branch',
    wikimediaFallback: 'Chameleon colorful branch',
  },
];
