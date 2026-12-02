export interface CultureItem {
  id: string;
  category: 'proverb' | 'story' | 'tradition';
  titlePulaar: string;
  titleFr: string;
  variantOrigin: string;
  pulaarText: string;
  frenchText: string;
  commentaryFr: string;
  commentaryFf: string;
}

export const CULTURE_LIBRARY: CultureItem[] = [
  {
    id: 'c1',
    category: 'proverb',
    titlePulaar: 'Junngo wooto waawaa fiyde helli',
    titleFr: 'Une seule main ne peut applaudir',
    variantOrigin: 'Pan-Pulaar',
    pulaarText: 'Junngo wooto waawaa fiyde helli.',
    frenchText: 'Une seule main ne peut pas applaudir.',
    commentaryFr: 'Proverbe soulignant la valeur de l’entraide, de la solidarité (ballondiral) et du travail collectif.',
    commentaryFf: 'Ngal malli ina hollita nafoore ballondiral e dental renndo.',
  },
  {
    id: 'c2',
    category: 'proverb',
    titlePulaar: 'Haala ko ndiyam…',
    titleFr: 'La parole est comme l’eau',
    variantOrigin: 'Fuuta Tooro & Maasina',
    pulaarText: 'Haala ko ndiyam, so rufi maɓɓotaako.',
    frenchText: 'La parole est comme l’eau : une fois versée, on ne peut plus la ramasser.',
    commentaryFr: 'Rappelle l’importance de mesurer ses mots avant de parler, principe central du Pulaagu.',
    commentaryFf: 'Ina siftina neɗɗo yo miijo ko adii haalde, sabu konngol yaltungol ruttotaako.',
  },
  {
    id: 'c3',
    category: 'proverb',
    titlePulaar: 'Munyal ko lekki',
    titleFr: 'La patience est un remède',
    variantOrigin: 'Fouta-Djalon & Fuuta Tooro',
    pulaarText: 'Munyal ko lekki ; mo muñi maa jooɗo e jam.',
    frenchText: 'La patience est un remède ; qui sait patienter demeure dans la paix.',
    commentaryFr: 'La maîtrise de soi (« munyal ») figure parmi les piliers moraux de la société peule.',
    commentaryFf: 'Munyal ina jeyaa e ɗaɗi pulaagu.',
  },
  {
    id: 'c4',
    category: 'proverb',
    titlePulaar: 'Neɗɗo ko neɗɗo e neɗɗaaku',
    titleFr: 'L’être humain vaut par son humanité',
    variantOrigin: 'Pan-Fulfulde',
    pulaarText: 'Ko ɓuri moyyude e neɗɗo ko neɗɗaaku.',
    frenchText: 'Ce qu’il y a de plus noble chez l’être humain, c’est son sens de l’humanité.',
    commentaryFr: '« Neɗɗaaku » désigne la dignité, l’intégrité, l’hospitalité et le respect d’autrui.',
    commentaryFf: 'Neɗɗaaku firti ko teddungal, hoolaare e hormaade yimɓe.',
  },
  {
    id: 'c5',
    category: 'story',
    titlePulaar: 'Taalol Cabbi e Dental',
    titleFr: 'Le conte des brindilles et de l’unité',
    variantOrigin: 'Tradition orale sahélienne',
    pulaarText:
      'Gorko gooto ina joginoo ɓiɓɓe ɗiɗo. O rokki gooto fof sawru wooturu, o wi’i : « Taƴee ɗum ! » Ɓe taƴi. Caggal ɗuum, o haɓɓi cabbi keewɗi e nokku gooto, o wi’i : « Taƴee jooni ! » Hay gooto waawaani taƴde. Baaba oo wi’i : « So oɗon kawri, hay gooto waawaa on. »',
    frenchText:
      'Un père avait deux enfants. Il donna à chacun une seule brindille et dit : « Cassez-la ! » Ils la cassèrent aisément. Ensuite, il lia plusieurs brindilles ensemble et dit : « Cassez-les maintenant ! » Aucun n’y parvint. Le père leur dit : « Tant que vous resterez unis, personne ne pourra vous vaincre. »',
    commentaryFr: 'Récit moral classique transmis lors des veillées nocturnes (kiiraaɗe) pour enseigner l’unité fraternelle.',
    commentaryFf: 'Taalol jannginowol dental e ballondiral hakkunde banndiraaɓe.',
  },
  {
    id: 'c6',
    category: 'story',
    titlePulaar: 'Gaynaako e Daaɗol Ndiyam',
    titleFr: 'Le berger et la source d’eau',
    variantOrigin: 'Maasina / Niger',
    pulaarText:
      'Gaynaako gooto yiyi na’i mum ina ɗomɗi to ladde. O ruttii e konngol maamiraaɓe : « Yiylotooɗo ndiyam ina rewa e ɓulli ɓooyɗi. » O rewi e maandeeji tagoore e leɗɗe keccuɗe haa o tawi weendu laaɓndu.',
    frenchText:
      'Un berger vit son troupeau assoiffé dans la brousse. Il se souvint de la parole des anciens : « Celui qui cherche l’eau suit les anciens points d’eau. » En observant les signes de la nature et les arbres verts, il découvrit une mare claire pour abreuver ses bêtes.',
    commentaryFr: 'Illustre la connaissance fine de l’écologie pastorale dans la culture peule.',
    commentaryFf: 'Ina hollita ganndal gaynaako e tagoore ladde.',
  },
  {
    id: 'c7',
    category: 'tradition',
    titlePulaar: 'Pulaaku / Pulaagu — Code d’éthique et de dignité',
    titleFr: 'Le Pulaaku / Pulaagu : éthique, retenue et identité Pullo / Puuloh / Fulɓe / Peulh',
    variantOrigin: 'Monde Pullo / Puuloh / Fulɓe / Peulh (Fouta, Maasina, Adamawa)',
    pulaarText:
      'Pulaaku / Pulaagu ina jeyaa heen : semteende (retenue), munyal (patience), hakkille (discernement), e jaɓɓaade / jaɓɓaago (hospitalité).',
    frenchText:
      'Le Pulaaku / Pulaagu — cœur de l’identité Pullo / Puuloh / Fulɓe / Peulh — repose sur quatre piliers souvent cités : la pudeur/retenue morale (semteende), la patience (munyal), le discernement (hakkille) et l’hospitalité généreuse (jaɓɓaade à l’Ouest / jaɓɓaago à l’Est).',
    commentaryFr: 'Bien plus qu’un mot, le Pulaaku / Pulaagu est un art de vivre partagé dans toute la langue Pulaar / Pular / Fulfulde malgré les distances géographiques entre variantes.',
    commentaryFf: 'Pulaaku / Pulaagu ko laawol nguurndam hawrundude Pullo / Puuloh / Fulɓe fof hay so calɗi ɗemngal Pulaar / Pular / Fulfulde ina ceerti.',
  },
  {
    id: 'c8',
    category: 'tradition',
    titlePulaar: 'Kosam e Jaɓɓungal',
    titleFr: 'Le lait (kosam), symbole d’accueil et de paix',
    variantOrigin: 'Pan-Pulaar',
    pulaarText:
      'E nder galleeji Fulɓe, rokkude koɗo kosam ko maande jam, teddungal e weltaare.',
    frenchText:
      'Dans les foyers peuls, offrir du lait caillé ou frais (kosam) à un hôte symbolise immédiatement la paix, l’honneur fait au visiteur et la bénédiction du foyer.',
    commentaryFr: 'Le lait occupe une place sacrée et conviviale dans les cérémonies, les mariages et l’accueil quotidien.',
    commentaryFf: 'Kosam ina jogii nafoore mawnde e jaɓɓagol hoɓɓe e kewuuji.',
  },
];
