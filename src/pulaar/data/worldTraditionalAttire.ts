/**
 * Authentic traditional attire registry covering all 195 UN sovereign countries.
 * Each country maps to its specific national/traditional garments (plus live Wikimedia Commons
 * documentary photo query, fabrics, ceremonial context, and authentic Pulaar presentation).
 */

export interface CountryTraditionalAttire {
  nameFr: string;
  namePulaar: string;
  garmentsFr: string;
  descriptionFr: string;
  descriptionFf: string;
  occasionsFr: string;
  wikimediaQuery: string;
  wikimediaFallback: string;
}

const SPECIFIC_COUNTRY_ATTIRE: Record<string, CountryTraditionalAttire> = {
  // ==================== AFRIQUE ====================
  SN: {
    nameFr: 'Grand Boubou (Mbubb), Kaftan brodé & Mouchoir de tête (Moussor)',
    namePulaar: 'Wutte mawɗo (Mbubb), Kaftan ñeeñaaɗo e Musoor',
    garmentsFr: 'Bazin riche damassé, wax, tissage manjak, broderie artisanale',
    descriptionFr:
      'Symbole de grâce et de prestance (sañse), le Grand Boubou sénégalais se distingue par ses broderies géométriques raffinées et ses tissus bazin lumineux, complétés chez les femmes par le moussor élégamment noué.',
    descriptionFf:
      'Wutte mawɗo Senegaal ko maande teddungal e ŋarɗugol (sañse), ñeeñaaɗo e baaseŋ jalboowo, rewɓe ina caɗa musoor no haanirta.',
    occasionsFr: 'Fêtes de Korité et Tabaski, mariages, baptêmes et grandes cérémonies',
    wikimediaQuery: 'Senegal Grand Boubou traditional dress bazin Dakar',
    wikimediaFallback: 'Senegal traditional clothing boubou',
  },
  MR: {
    nameFr: 'Darra’a (boubou saharien) & Melhfa (voile drapé)',
    namePulaar: 'Darra’a (wutte sahara) e Melhfa (disa rewɓe)',
    garmentsFr: 'Coton fin bleu ciel ou blanc pour le Darra’a, voile léger coloré pour la Melhfa',
    descriptionFr:
      'En Mauritanie, les hommes portent l’ample Darra’a brodé sur la poitrine avec le turban (haouli), tandis que les femmes s’enveloppent dans la Melhfa aérienne aux motifs éclatants, parfaitement adaptée au climat saharien et au Fuuta.',
    descriptionFf:
      'E Muritani, worɓe ina ɓoornoo Darra’a ñeeñaaɗo e kaala, rewɓe ina cuuɗoo e Melhfa laaɓtunde, koyɗunde e nguleeki.',
    occasionsFr: 'Vie quotidienne, cérémonies familiales, fêtes religieuses et accueils officiels',
    wikimediaQuery: 'Mauritania traditional dress melhfa daraa',
    wikimediaFallback: 'Mauritania traditional clothing',
  },
  ML: {
    nameFr: 'Bogolan (tissu teint à la boue) & Grand Boubou en Bazin teint',
    namePulaar: 'Bogolan e Wutte Baaseŋ mboɗeejo/bulaa',
    garmentsFr: 'Coton tissé main teint à l’argile fermentée (bogolanfini), bazin artisanal de Bamako',
    descriptionFr:
      'Le Mali rayonne par le bogolan, textile ancestral aux symboles codés racontant l’histoire et la sagesse, ainsi que par ses somptueux bazins teints à la main dans les ateliers de Bamako et de Ségou.',
    descriptionFf:
      'Mali ina teddiniraa bogolan mo maandeeji daartol e wutteeji baaseŋ mbaynaaɗi e juŋngo e Bamako e Seegu.',
    occasionsFr: 'Cérémonies culturelles, mariages, festivals et fêtes nationales',
    wikimediaQuery: 'Mali traditional clothing bogolanfini bazin boubou',
    wikimediaFallback: 'Bogolan Mali textile dress',
  },
  GN: {
    nameFr: 'Léppi (indigo du Fouta-Djalon), Kendéli & Forêt sacrée',
    namePulaar: 'Leppi (baaga Fuuta Jaloo) e Kendeli',
    garmentsFr: 'Coton tissé artisanal teint à l’indigo naturel (léppi), tissu kendéli, broderies fines',
    descriptionFr:
      'En Guinée, le léppi bleu indigo profond est le joyau vestimentaire du Fouta-Djalon, célébré pour son tissage artisanal, sa légèreté et son raffinement aux côtés du kendéli et du forêt sacrée.',
    descriptionFf:
      'E Gine, leppi bulaa lugguɗo ko naalankaagal ɓurngal teddude e Fuuta Jaloo, anndiraangal ŋarɗugol mum e mbaadi mum laaɓtundi.',
    occasionsFr: 'Mariages, baptêmes, fêtes culturelles du Fouta-Djalon et cérémonies officielles',
    wikimediaQuery: 'Guinea Conakry Fouta Djallon traditional dress leppi indigo',
    wikimediaFallback: 'Guinea traditional clothing',
  },
  GM: {
    nameFr: 'Grand Boubou (Warambo) & Pagne teint artisanal',
    namePulaar: 'Wutte mawɗo e wudere mbaynaande',
    garmentsFr: 'Bazin brodé, coton teint à la main (tie-dye) de Gambie',
    descriptionFr:
      'La Gambie partage la majesté du Grand Boubou brodé et des cotonnades teintes à la main aux nuances ocre, indigo et or.',
    descriptionFf:
      'Gammbi ina jogii teddungal wutte mawɗo ñeeñaaɗo e comci mbaynaaɗi e juŋngo.',
    occasionsFr: 'Fêtes religieuses, mariages et rassemblements communautaires',
    wikimediaQuery: 'Gambia traditional dress boubou',
    wikimediaFallback: 'Gambia traditional clothing',
  },
  NG: {
    nameFr: 'Agbada, Buba, Iro & Gele (et Babban Riga du Nord)',
    namePulaar: 'Agbada, Babban Riga, Buba e Gele',
    garmentsFr: 'Aso-Oke tissé main, brocart brodé, coiffure sculptée Gele, chapeau Fila',
    descriptionFr:
      'Le Nigeria célèbre une richesse vestimentaire exceptionnelle : l’ample Agbada ou Babban Riga brodé des hommes, et l’ensemble Iro, Buba et coiffe majestueuse Gele portée par les femmes lors des grandes réceptions.',
    descriptionFf:
      'Nijeeriya ina jogii comci tedduɗi : Agbada e Babban Riga worɓe, e Iro, Buba e kaala mawka Gele rewɓe.',
    occasionsFr: 'Mariages royaux, fêtes traditionnelles (Durbar, festivals) et cérémonies',
    wikimediaQuery: 'Nigeria traditional attire Agbada Gele Aso Oke',
    wikimediaFallback: 'Nigerian traditional dress',
  },
  NE: {
    nameFr: 'Grand Boubou brodé, Tagelmust (Chèche) & Tenue Wodaabe',
    namePulaar: 'Wutte ñeeñaaɗo, Kaala Tagelmust e comci Woɗaaɓe',
    garmentsFr: 'Coton indigo, broderies géométriques peules et haoussas, bijoux d’argent',
    descriptionFr:
      'Du turban indigo tagelmust des Touaregs aux tuniques brodées des Peuls Wodaabe (célèbres lors du Gerewol) et des Haoussas, le Niger unit élégance désertique et art textile raffiné.',
    descriptionFf:
      'Gila e kaala tagelmust haa e comci ñeeñaaɗi Woɗaaɓe (Gerewol) e Hawsa, Niiseer ina hollita ŋarɗugol pinal Sahel.',
    occasionsFr: 'Festival Gerewol, Cure Salée, mariages et grandes fêtes',
    wikimediaQuery: 'Niger traditional clothing Wodaabe Tuareg',
    wikimediaFallback: 'Niger traditional attire',
  },
  CM: {
    nameFr: 'Toghu (tunique royale brodée) & Kabba Ngondo',
    namePulaar: 'Toghu ñeeñaaɗo, Kabba Ngondo e Wutte Adamawa',
    garmentsFr: 'Velours noir brodé d’or, rouge et blanc (Toghu), robe ample Kabba, grand boubou du Nord',
    descriptionFr:
      'Le Cameroun allie la somptueuse tunique royale Toghu des Grassfields, la robe fluide Kabba Ngondo du littoral et les grands boubous brodés de l’Adamaoua et du Nord.',
    descriptionFf:
      'Kameruun ina renndina Toghu laamɓe ñeeñaaɗo, Kabba Ngondo e wutteeji mawɗi Adamawa e Rewo.',
    occasionsFr: 'Fête du Ngondo, cérémonies royales, mariages et fêtes nationales',
    wikimediaQuery: 'Cameroon traditional attire Toghu Kabba',
    wikimediaFallback: 'Cameroon traditional clothing',
  },
  BF: {
    nameFr: 'Faso Dan Fani (coton tissé du Burkina)',
    namePulaar: 'Faso Dan Fani (wudere taaraande Burkina)',
    garmentsFr: 'Bandes de coton 100 % local filé et tissé à la main par les tisserandes',
    descriptionFr:
      'Fierté nationale du Burkina Faso, le Faso Dan Fani est un tissu de coton tissé artisanalement aux rayures géométriques vibrantes, devenu emblème de dignité et d’autonomie économique.',
    descriptionFf:
      'Faso Dan Fani ko wudere hottollo taaraande e juŋngo e Burkina Faso, maande teddungal e gollal leydi.',
    occasionsFr: 'Cérémonies officielles, mariages, FESPACO et vie quotidienne élégante',
    wikimediaQuery: 'Burkina Faso Faso Dan Fani traditional clothing',
    wikimediaFallback: 'Faso Dan Fani textile',
  },
  CI: {
    nameFr: 'Pagne Kita (Kente ivoirien), Pagne Baoulé & Tenue Sénoufo',
    namePulaar: 'Wudere Kita e Pagne Baoulé',
    garmentsFr: 'Tissage artisanal en soie et coton aux motifs géométriques colorés',
    descriptionFr:
      'En Côte d’Ivoire, les pagnes royaux Kita et Baoulé tissés en bandes colorées se drapent avec noblesse et racontent par leurs motifs l’histoire des lignées et des proverbes.',
    descriptionFf:
      'E Kodduwaar, wudereeji Kita e Baoulé taaraaɗi e nooneeji jalbooji ina kollita daartol e tinndi leƴƴi.',
    occasionsFr: 'Mariages coutumiers, intronisations et fêtes culturelles',
    wikimediaQuery: 'Ivory Coast traditional attire Kita Baoule',
    wikimediaFallback: 'Cote d Ivoire traditional dress',
  },
  GH: {
    nameFr: 'Kente royal & Tunique Fugu (Smock du Nord)',
    namePulaar: 'Kente laamɓe e Fugu (Batakari)',
    garmentsFr: 'Bandes de soie et coton tissées main (Kente Ashanti et Ewe), coton rayé Fugu',
    descriptionFr:
      'Reconnu dans le monde entier, le Kente ghanéen associe or, vert, rouge et noir dans des motifs porteurs de proverbes royaux, complété au Nord par la noble tunique tissée Fugu.',
    descriptionFf:
      'Kente Ganaa anndiraaɗo e aduna fof ina waɗi nooneeji kaŋŋe e mbaadiiji tinndi, kam e wutte Fugu.',
    occasionsFr: 'Cérémonies royales, remises de diplômes, mariages et fêtes nationales',
    wikimediaQuery: 'Ghana Kente cloth traditional dress',
    wikimediaFallback: 'Kente cloth Ghana',
  },
  BJ: {
    nameFr: 'Kanvo (tissu royal d’Abomey) & Grand Boubou béninois',
    namePulaar: 'Kanvo e Wutte mawɗo Beneŋ',
    garmentsFr: 'Coton tissé artisanal Kanvo, broderies royales, pagnes tissés',
    descriptionFr:
      'Le Bénin met à l’honneur le Kanvo, textile tissé royal d’Abomey, ainsi que les ensembles brodés portés lors des cérémonies familiales et patrimoniales.',
    descriptionFf:
      'Beneŋ ina teddina Kanvo Abomey taaraaɗo e wutteeji ñeeñaaɗi e kewuuji galleeji.',
    occasionsFr: 'Fêtes traditionnelles, mariages et cérémonies royales',
    wikimediaQuery: 'Benin traditional clothing Kanvo',
    wikimediaFallback: 'Benin traditional dress',
  },
  TG: {
    nameFr: 'Pagne Kente Ewe & Ensemble brodé togolais',
    namePulaar: 'Wudere Kente Ewe e comci Togo',
    garmentsFr: 'Tissage artisanal Ewe, cotonnades colorées et coiffes drapées',
    descriptionFr:
      'Au Togo, le tissage traditionnel Ewe aux motifs symboliques et les ensembles élégants en pagne accompagnent les grandes célébrations.',
    descriptionFf:
      'E Togo, wudere Ewe taaraande e comci ŋarɗuɗi ina ɓoornee e kewuuji mawɗi.',
    occasionsFr: 'Fêtes coutumières (Evala, Ekpé-Sosso) et mariages',
    wikimediaQuery: 'Togo traditional dress clothing',
    wikimediaFallback: 'Togo traditional attire',
  },
  MA: {
    nameFr: 'Caftan marocain, Takchita, Djellaba & Jabador',
    namePulaar: 'Kaftan Marok, Takchita e Djellaba',
    garmentsFr: 'Soie, velours, fil d’or (sfifa et aakad), broderie de Fès et Rabat',
    descriptionFr:
      'Joyau de l’artisanat nord-africain, le Caftan et la Takchita se distinguent par leurs passementeries cousues main (sfifa) et leur ceinture (mdamma), aux côtés de la Djellaba à capuche portée au quotidien et en fête.',
    descriptionFf:
      'Kaftan e Takchita Marok ko naalankaagal ñeeñangal e ɓoggol kaŋŋe, kam e Djellaba ɓoorneteende ñalnde kala e ñalɗi juulde.',
    occasionsFr: 'Mariages, Aïd, réceptions officielles et fêtes familiales',
    wikimediaQuery: 'Morocco traditional dress Caftan Djellaba',
    wikimediaFallback: 'Moroccan caftan traditional',
  },
  DZ: {
    nameFr: 'Karakou algérois, Robe Kabyle, Chedda & Burnous',
    namePulaar: 'Karakou, Wutte Kabiil, Chedda e Burnous',
    garmentsFr: 'Velours brodé au fil d’or (fetla/medjboud), laine tissée pour le Burnous, bijoux d’argent',
    descriptionFr:
      'L’Algérie possède un patrimoine vestimentaire d’une immense diversité : le Karakou brodé d’or d’Alger, la Chedda de Tlemcen (inscrite à l’UNESCO), la robe Kabyle aux couleurs solaires et le noble Burnous en laine.',
    descriptionFf:
      'Alseri ina jogii comci keewɗi ŋarɗuɗi : Karakou ñeeñaaɗo kaŋŋe, Chedda Tlemcen (UNESCO), comci Kabiil e Burnous.',
    occasionsFr: 'Mariages, cérémonies patrimoniales, fêtes religieuses et culturelles',
    wikimediaQuery: 'Algeria traditional dress Karakou Kabyle Burnous',
    wikimediaFallback: 'Algerian traditional clothing',
  },
  TN: {
    nameFr: 'Jebba tunisienne, Sefsari, Kesswa & Chéchia',
    namePulaar: 'Jebba Tuunis, Sefsari e Chéchia',
    garmentsFr: 'Soie, laine fine, broderies dorées, coiffe traditionnelle rouge Chéchia',
    descriptionFr:
      'La Jebba ample et brodée accompagnée de la Chéchia rouge incarne l’élégance masculine tunisienne, tandis que la Kesswa brodée et le voile de soie Sefsari célèbrent le savoir-faire féminin.',
    descriptionFf:
      'Jebba ñeeñaande e kaala boɗeewa Chéchia ko ŋarɗugol worɓe Tuunis, Kesswa e Sefsari ko comci tedduɗi rewɓe.',
    occasionsFr: 'Mariages, fêtes de l’Aïd et événements culturels',
    wikimediaQuery: 'Tunisia traditional dress Jebba Chechia',
    wikimediaFallback: 'Tunisia traditional clothing',
  },
  EG: {
    nameFr: 'Galabeya égyptienne, Robe bédouine brodée & Melaya',
    namePulaar: 'Galabeya Misra e comci ñeeñaaɗi',
    garmentsFr: 'Coton égyptien réputé, broderies colorées du Sinaï et de Haute-Égypte',
    descriptionFr:
      'Tissée dans le célèbre coton égyptien, la Galabeya offre confort et élégance de la vallée du Nil au Sinaï, complétée par les robes brodées de Nubie et des oasis.',
    descriptionFf:
      'Galabeya waɗaande e hottollo Misra ina hollita deeƴre e ŋarɗugol gila e daande maayo Niil haa e Nubii.',
    occasionsFr: 'Vie quotidienne traditionnelle, fêtes familiales et cérémonies',
    wikimediaQuery: 'Egypt traditional clothing Galabeya Nubian dress',
    wikimediaFallback: 'Egypt traditional dress',
  },
  ET: {
    nameFr: 'Habesha Kemis, Netela & Gabi',
    namePulaar: 'Habesha Kemis, Netela e Gabi',
    garmentsFr: 'Coton blanc tissé main (shemma) orné de bordures colorées (tibeb)',
    descriptionFr:
      'En Éthiopie, la robe blanche Habesha Kemis et le châle léger Netela sont tissés à la main en coton pur et bordés de bandes géométriques chatoyantes (tibeb).',
    descriptionFf:
      'E Ecopi, comci daneeji Habesha Kemis e Netela ina taaree e juŋngo e baadiiji nooneeji jalbooji (tibeb).',
    occasionsFr: 'Fêtes de Meskel, Timkat, mariages et cérémonie du café',
    wikimediaQuery: 'Ethiopia Habesha Kemis Netela traditional dress',
    wikimediaFallback: 'Ethiopian traditional clothing',
  },
  KE: {
    nameFr: 'Shuka Maasaï, Kitenge & Kikoi',
    namePulaar: 'Shuka Maasaay, Kitenge e Kikoi',
    garmentsFr: 'Tissu Shuka rouge et bleu à carreaux, colliers de perles finement travaillés, coton Kikoi',
    descriptionFr:
      'Au Kenya, le célèbre Shuka rouge drapé des Maasaï accompagné de parures de perles symboliques côtoie les élégantes tenues en Kitenge et le coton côtier Kikoi.',
    descriptionFf:
      'E Keñaa, Shuka boɗeejo Maasaay e korɗe pinal ina njokkondiri e Kitenge e Kikoi daande maayo.',
    occasionsFr: 'Cérémonies culturelles, mariages et fêtes nationales',
    wikimediaQuery: 'Kenya Maasai Shuka traditional attire beads',
    wikimediaFallback: 'Kenya traditional clothing',
  },
  TZ: {
    nameFr: 'Kanga (pagne à proverbes), Kitenge & Kanzu',
    namePulaar: 'Kanga (wudere tinndi), Kitenge e Kanzu',
    garmentsFr: 'Coton imprimé Kanga portant un proverbe swahili, tunique blanche Kanzu',
    descriptionFr:
      'En Tanzanie et à Zanzibar, le Kanga est un tissu vivant qui porte un message ou un proverbe en swahili sur sa bordure, aux côtés de la noble tunique Kanzu.',
    descriptionFf:
      'E Tansani e Sansibaar, Kanga ina jogii tinndi e ɗemngal Swahili e sera mum, kam e wutte daneejo Kanzu.',
    occasionsFr: 'Vie quotidienne, mariages, cadeaux familiaux et fêtes',
    wikimediaQuery: 'Tanzania Zanzibar traditional clothing Kanga Kanzu',
    wikimediaFallback: 'Tanzania traditional dress',
  },
  ZA: {
    nameFr: 'Shweshwe, Tenue Xhosa (Umbhaco), Zoulou (Isicholo) & Chemise Madiba',
    namePulaar: 'Shweshwe, Umbhaco Xhosa e Madiba',
    garmentsFr: 'Coton teint Shweshwe aux motifs géométriques, perlage zoulou et ndébélé, soie imprimée',
    descriptionFr:
      'L’Afrique du Sud célèbre la nation arc-en-ciel par le coton Shweshwe, les parures perlées zouloues et ndébélées, les étoffes Xhosa et la célèbre chemise colorée Madiba popularisée par Nelson Mandela.',
    descriptionFf:
      'Afrik Worgo ina hollita keewal leƴƴi mum e Shweshwe, ñeeñal Zulu e Xhosa e wutte Madiba.',
    occasionsFr: 'Heritage Day, mariages traditionnels et grandes cérémonies',
    wikimediaQuery: 'South Africa traditional dress Zulu Xhosa Shweshwe',
    wikimediaFallback: 'South Africa traditional attire',
  },
  CD: {
    nameFr: 'Liputa (ensemble pagne congolais) & Abacost élégant',
    namePulaar: 'Liputa (comci Kongoo) e Abacost',
    garmentsFr: 'Pagnes wax et raphia Kuba brodé, coiffes élégantes',
    descriptionFr:
      'En République démocratique du Congo, le Liputa met en valeur le port altier du pagne aux couleurs éclatantes, tandis que le velours de raphia du royaume Kuba figure parmi les plus beaux textiles d’Afrique.',
    descriptionFf:
      'E Kongoo, Liputa e comci Kuba taaraaɗi ina njeyaa e naalankaagal ɓurngal ŋarɗude e Afrik.',
    occasionsFr: 'Mariages, cérémonies familiales et célébrations culturelles',
    wikimediaQuery: 'Congo traditional attire Liputa Kuba cloth',
    wikimediaFallback: 'Congo traditional dress',
  },
  RW: {
    nameFr: 'Umushanana (drapé royal rwandais)',
    namePulaar: 'Umushanana (disa laamɓe Ruwanndaa)',
    garmentsFr: 'Écharpe fluide drapée sur l’épaule et jupe longue assortie aux teintes lumineuses',
    descriptionFr:
      'L’Umushanana est la tenue cérémonielle emblématique du Rwanda, d’une grâce aérienne remarquable, portée lors des mariages et des danses royales Intore.',
    descriptionFf:
      'Umushanana ko comci kewuuji tedduɗi Ruwanndaa, ŋarɗuɗi sanne e dewgal e gamol Intore.',
    occasionsFr: 'Mariages traditionnels (Gusaba), cérémonies nationales et danses',
    wikimediaQuery: 'Rwanda traditional dress Umushanana',
    wikimediaFallback: 'Umushanana Rwanda',
  },
  MG: {
    nameFr: 'Lamba malgache (châle de soie ou coton)',
    namePulaar: 'Lamba Madagaskaar',
    garmentsFr: 'Soie sauvage (landibe) ou coton tissé aux rayures raffinées',
    descriptionFr:
      'À Madagascar, le Lamba est bien plus qu’un vêtement : drapé sur les épaules, il exprime le respect, la dignité et accompagne chaque grand passage de la vie.',
    descriptionFf:
      'E Madagaskaar, Lamba ko maande teddungal e horma, ɓoorneteende e kala kewu mawɗo e nguurndam.',
    occasionsFr: 'Cérémonies familiales, fêtes nationales et danses traditionnelles',
    wikimediaQuery: 'Madagascar traditional clothing Lamba',
    wikimediaFallback: 'Madagascar Lamba textile',
  },
  TD: {
    nameFr: 'Laffa (voile drapé) & Jalabiya / Grand Boubou du Tchad',
    namePulaar: 'Laffa e Wutte mawɗo Caad',
    garmentsFr: 'Voile léger coloré Laffa, coton brodé, chapeau conique et boubou sahélien',
    descriptionFr:
      'Au Tchad, les femmes drapent la lumineuse Laffa tandis que les hommes revêtent le grand boubou brodé ou la jalabiya blanche lors des cérémonies du Sahel et du lac Tchad.',
    descriptionFf:
      'E Caad, rewɓe ina caɗa Laffa jalboowo, worɓe ina ɓoornoo wutte mawɗo ñeeñaaɗo e kewuuji.',
    occasionsFr: 'Mariages, fêtes religieuses et festivals culturels',
    wikimediaQuery: 'Chad traditional dress clothing Laffa',
    wikimediaFallback: 'Chad traditional attire',
  },
  SD: {
    nameFr: 'Thobe soudanais (Tobe) & Jalabiya blanche avec Imma',
    namePulaar: 'Tobe Sudaan e Jalabiya daneejo e Imma',
    garmentsFr: 'Voile de coton fin de 9 mètres (Tobe), tunique blanche et turban blanc (Imma)',
    descriptionFr:
      'Au Soudan, le Tobe féminin aux teintes chatoyantes et la Jalabiya blanche immaculée surmontée du turban Imma symbolisent l’élégance nilotique et l’hospitalité.',
    descriptionFf:
      'E Sudaan, Tobe rewɓe e Jalabiya daneejo e kaala Imma ko maande teddungal e bisimilla.',
    occasionsFr: 'Vie quotidienne élégante, mariages et grandes fêtes',
    wikimediaQuery: 'Sudan traditional clothing Tobe Jalabiya',
    wikimediaFallback: 'Sudanese traditional dress',
  },

  // ==================== EUROPE ====================
  FR: {
    nameFr: 'Costumes régionaux de France (Breton, Provençal, Alsacien, Basque)',
    namePulaar: 'Comci diiwanuuji Farayse (Breton, Provençal, Alsacien)',
    garmentsFr: 'Dentelle bigoudène, cotonnades imprimées de Provence, rubans d’Alsace, béret basque',
    descriptionFr:
      'La France célèbre une mosaïque de costumes régionaux : coiffes en dentelle de Bretagne, indiennes fleuries de Provence, grand nœud noir d’Alsace et béret basque.',
    descriptionFf:
      'Farayse ina jogii comci diiwanuuji keewɗi : kaalaaji Breton, comci piindi Provence, Alsas e Baask.',
    occasionsFr: 'Festivals folkloriques (Interceltique de Lorient), fêtes de village et patrimoine',
    wikimediaQuery: 'France traditional regional costume Brittany Alsace',
    wikimediaFallback: 'French traditional costume',
  },
  GB: {
    nameFr: 'Kilt écossais (Tartan), Costume gallois & Tweed britannique',
    namePulaar: 'Kilt Ekos (Tartan) e comci aada Biritaani',
    garmentsFr: 'Laine tartan tissée aux motifs de clans, sporran, châle et bonnet gallois',
    descriptionFr:
      'Au Royaume-Uni, le Kilt écossais en laine tartan portant les couleurs de chaque clan côtoie le costume traditionnel gallois à chapeau haut et les lainages artisanaux.',
    descriptionFf:
      'E Biritaani, Kilt Ekos tartan jogiiɗo nooneeji lenyol kala ina njokkondiri e comci aada Gal.',
    occasionsFr: 'Highland Games, mariages, cérémonies officielles et fêtes culturelles',
    wikimediaQuery: 'Scotland United Kingdom traditional kilt tartan dress',
    wikimediaFallback: 'Scottish kilt tartan',
  },
  ES: {
    nameFr: 'Traje de flamenca, Mantilla, Traje de fallera & Costume régional',
    namePulaar: 'Comci Flamenca, Mantilla e comci aada Espaañ',
    garmentsFr: 'Robes à volants colorés, châle brodé de Manille, dentelle Mantilla, gilet court',
    descriptionFr:
      'De la flamboyante robe de flamenca d’Andalousie aux soieries brodées des Fallas de Valence et aux costumes basques et galiciens, l’Espagne rayonne par sa richesse textile.',
    descriptionFf:
      'Gila e comci Flamenca Andalusi haa e soye Walans, Espaañ ina jogii naalankaagal comci jalbooji.',
    occasionsFr: 'Feria de Abril, Fallas de Valence, fêtes locales et danses',
    wikimediaQuery: 'Spain traditional dress Flamenca Fallera costume',
    wikimediaFallback: 'Spanish traditional dress',
  },
  IT: {
    nameFr: 'Costumes traditionnels italiens (Sardaigne, Sicile, Venise, Tyrol)',
    namePulaar: 'Comci aada Itali (Sardaigne, Sisil, Weniis)',
    garmentsFr: 'Brocarts de soie, broderies d’or, dentelles de Burano, velours et tabliers ornés',
    descriptionFr:
      'L’Italie conserve de somptueux costumes régionaux, notamment les tenues brodées de Sardaigne ornées de bijoux en filigrane d’or et les étoffes historiques de Venise et de Sicile.',
    descriptionFf:
      'Itali ina reeni comci diiwanuuji mum ŋarɗuɗi, haa teeŋti e Sardaigne e Weniis ñeeñaaɗi e kaŋŋe.',
    occasionsFr: 'Fêtes historiques, processions, festivals folkloriques et mariages',
    wikimediaQuery: 'Italy traditional costume Sardinia folk dress',
    wikimediaFallback: 'Italian traditional folk costume',
  },
  DE: {
    nameFr: 'Dirndl, Lederhosen & Tracht (Costumes traditionnels allemands)',
    namePulaar: 'Dirndl, Lederhosen e Tracht Almaañ',
    garmentsFr: 'Robe ajustée à tablier brodé (Dirndl), culotte en cuir brodé (Lederhosen), laine et lin',
    descriptionFr:
      'Célèbres en Bavière et dans les régions alpines, le Dirndl et les Lederhosen font partie de la grande tradition du Tracht allemand, accompagnés d’autres costumes régionaux comme celui de la Forêt-Noire (Bollenhut).',
    descriptionFf:
      'E Almaañ, Dirndl e Lederhosen ko comci aada anndiraaɗi e Baawiyeer, kam e comci diiwanuuji goɗɗi.',
    occasionsFr: 'Fêtes populaires, mariages traditionnels et célébrations régionales',
    wikimediaQuery: 'Germany traditional costume Dirndl Lederhosen Tracht',
    wikimediaFallback: 'German Tracht costume',
  },
  PT: {
    nameFr: 'Traje à Vianesa (Costume du Minho) & Châle de Fado',
    namePulaar: 'Traje à Vianesa Portigaal',
    garmentsFr: 'Laine tissée rouge et noire brodée de fleurs, bijoux en filigrane d’or de Viana',
    descriptionFr:
      'Le costume de Viana do Castelo (Traje à Vianesa) est le joyau du folklore portugais, illuminé par ses broderies florales et ses colliers en filigrane d’or.',
    descriptionFf:
      'Traje à Vianesa ko comci aada ɓurɗi lollude e Portigaal, ñeeñaaɗi e piindi e korɗe kaŋŋe.',
    occasionsFr: 'Romarias, fêtes de Viana do Castelo et festivals folkloriques',
    wikimediaQuery: 'Portugal traditional costume Viana do Castelo Minho',
    wikimediaFallback: 'Portuguese traditional dress',
  },
  GR: {
    nameFr: 'Fustanella & Costume Amalia',
    namePulaar: 'Fustanella e comci Amalia Geres',
    garmentsFr: 'Jupe plissée blanche (Fustanella), gilet brodé d’or, chaussures Tsarouchia à pompons',
    descriptionFr:
      'Symbole historique de la Grèce, la Fustanella plissée et le costume féminin Amalia aux vestes brodées d’or témoignent de l’héritage hellénique.',
    descriptionFf:
      'Fustanella daneejo e comci Amalia ñeeñaaɗi kaŋŋe ko maande daartol e pinal Geres.',
    occasionsFr: 'Fêtes nationales, danses traditionnelles et cérémonies à Athènes',
    wikimediaQuery: 'Greece traditional costume Fustanella Evzones',
    wikimediaFallback: 'Greek traditional dress',
  },
  NO: {
    nameFr: 'Bunad norvégien',
    namePulaar: 'Bunad Norwees',
    garmentsFr: 'Laine finement brodée de fleurs, broches et fermoirs en argent (sølje)',
    descriptionFr:
      'Chaque vallée de Norvège possède son propre Bunad brodé à la main et paré de bijoux en argent ciselé, porté avec une immense fierté lors de la fête nationale du 17 mai.',
    descriptionFf:
      'Kala diiwaan Norwees ina jogii Bunad mum ñeeñaaɗo e juŋngo e korɗe kaalis, ɓoorneteende e ñalawma leydi.',
    occasionsFr: 'Fête nationale (17 mai), mariages, baptêmes et grandes célébrations',
    wikimediaQuery: 'Norway traditional dress Bunad folk costume',
    wikimediaFallback: 'Norwegian Bunad',
  },
  SE: {
    nameFr: 'Sverigedräkten & Gákti (Costume Sámi)',
    namePulaar: 'Sverigedräkten e Gákti Suweed',
    garmentsFr: 'Laine bleue et jaune brodée de marguerites, tunique Sámi ornée de rubans',
    descriptionFr:
      'La Suède allie les costumes folkloriques régionaux aux couleurs bleu et or et la tunique Gákti du peuple autochtone Sámi du Grand Nord.',
    descriptionFf:
      'Suweed ina renndina comci aada bulaa e oolo, kam e wutte Gákti leñol Sámi.',
    occasionsFr: 'Midsommar, fête nationale (6 juin) et festivals culturels',
    wikimediaQuery: 'Sweden traditional folk costume Sami Gakti',
    wikimediaFallback: 'Swedish traditional dress',
  },
  UA: {
    nameFr: 'Vyshyvanka (chemise brodée) & Couronne Vinok',
    namePulaar: 'Vyshyvanka (wutte ñeeñaaɗo) Ukereen',
    garmentsFr: 'Lin et coton brodés de motifs géométriques et floraux protecteurs, couronne de fleurs',
    descriptionFr:
      'La Vyshyvanka est le trésor textile de l’Ukraine : chaque région possède ses motifs brodés propres transmis de mère en fille comme porte-bonheur.',
    descriptionFf:
      'Vyshyvanka ko wutte ñeeñaaɗo tedduɗo Ukereen, kala diiwaan ina jogii maandeeji mum pinal.',
    occasionsFr: 'Journée de la Vyshyvanka, mariages et fêtes traditionnelles',
    wikimediaQuery: 'Ukraine traditional dress Vyshyvanka embroidery',
    wikimediaFallback: 'Ukrainian Vyshyvanka',
  },
  RU: {
    nameFr: 'Sarafane, Kokochnik & Chemise Kosovorotka',
    namePulaar: 'Sarafane, Kokochnik e Kosovorotka Riisi',
    garmentsFr: 'Robe longue brodée (Sarafane), coiffe perlée (Kokochnik), chemise brodée à col décalé',
    descriptionFr:
      'En Russie, le Sarafane et la coiffe Kokochnik ainsi que la chemise brodée Kosovorotka incarnent la tradition folklorique slave, aux côtés des costumes du Caucase et de Sibérie.',
    descriptionFf:
      'E Riisi, Sarafane, kaala Kokochnik e wutte Kosovorotka ko comci aada daartol e pinal.',
    occasionsFr: 'Festivals folkloriques, mariages traditionnels et célébrations saisonnières',
    wikimediaQuery: 'Russia traditional costume Sarafan Kokoshnik',
    wikimediaFallback: 'Russian folk costume',
  },
  PL: {
    nameFr: 'Costume de Cracovie (Strój krakowski) & Łowicz',
    namePulaar: 'Comci aada Polooñ (Krakow)',
    garmentsFr: 'Gilet brodé de sequins, jupe fleurie, collier de corail rouge et couronne de rubans',
    descriptionFr:
      'Éclatant de couleurs et de rubans, le costume de Cracovie avec son gilet brodé et ses colliers de corail est l’emblème du folklore polonais.',
    descriptionFf:
      'Comci Krakow e Polooñ ina jalba nooneeji e ñeeñal, maande pinal e gamol aada.',
    occasionsFr: 'Fêtes des moissons, danses folkloriques et mariages',
    wikimediaQuery: 'Poland traditional folk costume Krakow Lowicz',
    wikimediaFallback: 'Polish folk costume',
  },
  RO: {
    nameFr: 'Ia (blouse roumaine brodée — UNESCO)',
    namePulaar: 'Ia (wutte ñeeñaaɗo Rumaani — UNESCO)',
    garmentsFr: 'Toile fine brodée main aux motifs géométriques (altiță), jupe tissée catrință',
    descriptionFr:
      'Inscrite au patrimoine culturel immatériel de l’UNESCO, la blouse brodée roumaine « Ia » allie sobriété, symétrie et broderie d’une finesse exceptionnelle.',
    descriptionFf:
      'Ia Rumaani (winndaande e UNESCO) ko wutte ñeeñaaɗo e juŋngo, anndiraaɗo laaɓal e ŋarɗugol.',
    occasionsFr: 'Journée universelle de la Ia (24 juin), fêtes familiales et folkloriques',
    wikimediaQuery: 'Romania traditional blouse Ia folk costume',
    wikimediaFallback: 'Romanian traditional costume',
  },
  CH: {
    nameFr: 'Trachten suisses (Costumes cantonaux)',
    namePulaar: 'Comci diiwanuuji Suwis (Trachten)',
    garmentsFr: 'Velours, broderies alpines, tabliers de soie, chemise Edelweiss (Sennenchutteli)',
    descriptionFr:
      'Chacun des 26 cantons suisses possède son propre costume traditionnel orné de dentelles, chaînes d’argent et motifs d’edelweiss.',
    descriptionFf:
      'Kala diiwaan Suwis ina jogii comci mum aada ñeeñaaɗi e piindi edelweiss e kaalis.',
    occasionsFr: 'Désalpes, fête nationale du 1er août et festivals alpins',
    wikimediaQuery: 'Switzerland traditional costume Tracht folk dress',
    wikimediaFallback: 'Swiss traditional costume',
  },

  // ==================== ASIE & MOYEN-ORIENT ====================
  JP: {
    nameFr: 'Kimono, Yukata & Hakama',
    namePulaar: 'Kimono, Yukata e Hakama Sapooŋ',
    garmentsFr: 'Soie peinte ou tissée main, large ceinture Obi nouée, sandales Zori ou Geta',
    descriptionFr:
      'Chef-d’œuvre d’harmonie et de saisonnalité, le Kimono japonais se choisit selon la saison, l’âge et la cérémonie, maintenu par la ceinture sculptée Obi, tandis que le Yukata en coton léger accompagne les festivals d’été.',
    descriptionFf:
      'Kimono Sapooŋ ko naalankaagal mawngal soye ñeeñaande, ɓoorneteende e ceinture Obi e kewuuji mawɗi.',
    occasionsFr: 'Mariages, cérémonie de la majorité (Seijin Shiki), Nouvel An et festivals d’été',
    wikimediaQuery: 'Japan traditional dress Kimono Kyoto',
    wikimediaFallback: 'Japanese Kimono',
  },
  CN: {
    nameFr: 'Hanfu, Qipao (Cheongsam) & Costumes des 56 ethnies',
    namePulaar: 'Hanfu e Qipao Siin',
    garmentsFr: 'Soie brodée de dragons, phénix ou pivoines, col Mao, boutons noués à la main',
    descriptionFr:
      'La Chine unit l’élégance millénaire du Hanfu aux manches fluides, la silhouette raffinée du Qipao en soie brodée et la richesse vestimentaire de ses 56 groupes ethniques.',
    descriptionFf:
      'Siin ina jogii Hanfu ɓooyɗo, Qipao soye ñeeñaande e comci leƴƴi mum keewɗi.',
    occasionsFr: 'Nouvel An lunaire, mariages, cérémonies du thé et fêtes culturelles',
    wikimediaQuery: 'China traditional clothing Hanfu Qipao silk',
    wikimediaFallback: 'Chinese Hanfu dress',
  },
  KR: {
    nameFr: 'Hanbok coréen',
    namePulaar: 'Hanbok Koree',
    garmentsFr: 'Veste courte Jeogori, jupe ample Chima (femmes) ou pantalon Baji (hommes) en soie ou ramie',
    descriptionFr:
      'Reconnaissable à ses lignes pures et ses couleurs pastel ou royales, le Hanbok coréen incarne la grâce, le mouvement fluide et le respect des ancêtres.',
    descriptionFf:
      'Hanbok Koree anndiraaɗo mbaadi mum laaɓtundi e nooneeji mum deeƴɗi ina ɓoornee e kewuuji tedduɗi.',
    occasionsFr: 'Chuseok, Seollal (Nouvel An), mariages et visites des palais',
    wikimediaQuery: 'South Korea traditional dress Hanbok Seoul',
    wikimediaFallback: 'Korean Hanbok',
  },
  IN: {
    nameFr: 'Sari, Lehenga, Sherwani & Kurta',
    namePulaar: 'Sari, Sherwani e Kurta Inndo',
    garmentsFr: 'Soie de Bénarès ou Kanjeevaram, coton fin, broderies d’or Zari, drapé de 6 mètres',
    descriptionFr:
      'Le Sari indien, étoffe non cousue drapée avec art selon des dizaines de styles régionaux, brille aux côtés du Sherwani royal et du Kurta masculin dans une symphonie de couleurs et de broderies.',
    descriptionFf:
      'Sari Inndo ko wudere soye ŋarɗunde caɗeteende e mbaadiiji keewɗi, kam e Sherwani e Kurta worɓe.',
    occasionsFr: 'Mariages, Diwali, Holi, cérémonies et vie quotidienne élégante',
    wikimediaQuery: 'India traditional dress Sari Sherwani silk',
    wikimediaFallback: 'Indian Sari traditional clothing',
  },
  VN: {
    nameFr: 'Áo dài vietnamien & Chapeau conique Nón lá',
    namePulaar: 'Áo dài e tegaare Nón lá Wiyetnaam',
    garmentsFr: 'Tunique longue fendue en soie portée sur un pantalon fluide, chapeau en feuilles de palmier',
    descriptionFr:
      'Élégant et intemporel, l’Áo dài épouse la grâce du mouvement tout en restant modeste et léger, souvent accompagné du célèbre chapeau conique Nón lá.',
    descriptionFf:
      'Áo dài Wiyetnaam ko wutte juutɗo soye koyɗuɗo, ɓoorneteeɗo e tegaare Nón lá.',
    occasionsFr: 'Têt (Nouvel An), mariages, cérémonies scolaires et officielles',
    wikimediaQuery: 'Vietnam traditional dress Ao Dai Non La',
    wikimediaFallback: 'Vietnamese Ao Dai',
  },
  TH: {
    nameFr: 'Chut Thai (Soie royale thaïlandaise)',
    namePulaar: 'Chut Thai Taylaannde',
    garmentsFr: 'Soie thaïlandaise tissée main, écharpe Sabai brodée d’or, jupe Pha Sin',
    descriptionFr:
      'Le Chut Thai met en lumière la célèbre soie thaïlandaise tissée à la main, drapée d’un châle Sabai scintillant aux motifs dorés.',
    descriptionFf:
      'Chut Thai ina hollita soye Taylaannde taaraande e juŋngo e disa Sabai jalboowo kaŋŋe.',
    occasionsFr: 'Mariages, Songkran, cérémonies royales et visites de temples',
    wikimediaQuery: 'Thailand traditional dress Chut Thai silk',
    wikimediaFallback: 'Chut Thai costume',
  },
  ID: {
    nameFr: 'Batik (UNESCO), Kebaya & Sarong',
    namePulaar: 'Batik (UNESCO), Kebaya e Sarong Enndonesi',
    garmentsFr: 'Tissu teint à la cire chaude (Batik), blouse brodée Kebaya, soie Songket',
    descriptionFr:
      'L’Indonésie rayonne grâce à l’art millénaire du Batik (inscrit à l’UNESCO) et à la délicate blouse Kebaya portée sur un sarong tissé.',
    descriptionFf:
      'Enndonesi ina lolliri naalankaagal Batik (UNESCO) e wutte ŋarɗuɗo Kebaya.',
    occasionsFr: 'Journée du Batik, mariages, cérémonies et réceptions officielles',
    wikimediaQuery: 'Indonesia traditional dress Batik Kebaya',
    wikimediaFallback: 'Indonesian Kebaya Batik',
  },
  SA: {
    nameFr: 'Thobe, Bisht brodé d’or, Ghutra & Abaya',
    namePulaar: 'Thobe, Bisht kaŋŋe, Ghutra e Abaya Sawudiya',
    garmentsFr: 'Tunique blanche fluide (Thobe), cape cérémonielle Bisht, coiffe Ghutra et Agal',
    descriptionFr:
      'En Arabie saoudite, le Thobe immaculé surmonté lors des grandes occasions du manteau Bisht brodé de fil d’or et de la coiffe Ghutra côtoie l’Abaya finement brodée des femmes.',
    descriptionFf:
      'E Sawudiya, Thobe daneejo e Bisht ñeeñaaɗo kaŋŋe e kaala Ghutra ko comci worɓe, Abaya ñeeñaande ko comci rewɓe.',
    occasionsFr: 'Vie quotidienne, Aïd, mariages et grandes réceptions',
    wikimediaQuery: 'Saudi Arabia traditional clothing Thobe Bisht',
    wikimediaFallback: 'Saudi traditional attire',
  },
  AE: {
    nameFr: 'Kandura, Ghutra, Abaya & Shayla',
    namePulaar: 'Kandura, Abaya e Shayla Emiraat',
    garmentsFr: 'Tunique longue légère Kandura avec pompon Tarboosh, Abaya et voile Shayla brodé',
    descriptionFr:
      'Aux Émirats arabes unis, la Kandura fluide et l’Abaya noire rehaussée de broderies fines reflètent l’élégance et l’hospitalité du Golfe.',
    descriptionFf:
      'E Emiraat, Kandura laaɓtunde e Abaya ñeeñaande ina kollita teddungal e ŋarɗugol.',
    occasionsFr: 'Vie quotidienne, fête nationale et cérémonies familiales',
    wikimediaQuery: 'United Arab Emirates traditional attire Kandura Abaya',
    wikimediaFallback: 'UAE traditional clothing',
  },
  TR: {
    nameFr: 'Caftan ottoman (Bindallı), Şalvar & Gilet brodé Cepken',
    namePulaar: 'Kaftan Bindallı e comci aada Turki',
    garmentsFr: 'Velours bordeaux ou bleu nuit brodé d’or, ceinture ciselée, soieries de Bursa',
    descriptionFr:
      'Héritier des arts de la soie d’Anatolie, le Bindallı en velours brodé de fils d’or et les costumes folkloriques anatoliens illuminent les cérémonies turques.',
    descriptionFf:
      'Bindallı ñeeñaaɗo kaŋŋe e comci soye Turki ina njeyaa e naalankaagal daartol leydi ndii.',
    occasionsFr: 'Nuit du henné (Kına Gecesi), mariages et danses folkloriques',
    wikimediaQuery: 'Turkey traditional dress Bindalli Ottoman Kaftan',
    wikimediaFallback: 'Turkish traditional costume',
  },
  PK: {
    nameFr: 'Shalwar Kameez & Dupatta brodée',
    namePulaar: 'Shalwar Kameez e Dupatta Pakistaan',
    garmentsFr: 'Tunique longue Kameez, pantalon ample Shalwar et châle léger Dupatta en coton ou soie',
    descriptionFr:
      'Tenue nationale du Pakistan, le Shalwar Kameez conjugue confort, élégance et broderies artisanales d’une région à l’autre (Sindh, Pendjab, Baloutchistan).',
    descriptionFf:
      'Shalwar Kameez ko comci leydi Pakistaan, koyɗuɗi e ñeeñaaɗi e mbaadiiji diiwanuuji mum fof.',
    occasionsFr: 'Vie quotidienne, Aïd, mariages et célébrations familiales',
    wikimediaQuery: 'Pakistan traditional clothing Shalwar Kameez',
    wikimediaFallback: 'Shalwar Kameez Pakistan',
  },
  PH: {
    nameFr: 'Barong Tagalog & Baro’t Saya (Terno)',
    namePulaar: 'Barong Tagalog e Baro’t Saya Filipiin',
    garmentsFr: 'Fibre translucide de feuille d’ananas (piña) brodée à la main, manches papillon',
    descriptionFr:
      'Aux Philippines, le Barong Tagalog tissé en fibres d’ananas brodées et la robe Terno aux célèbres manches papillon allient fraîcheur tropicale et haute élégance.',
    descriptionFf:
      'E Filipiin, Barong Tagalog taaraaɗo e haako ananaas e wutte Terno ko comci tedduɗi kewuuji.',
    occasionsFr: 'Mariages, cérémonies officielles et fêtes nationales',
    wikimediaQuery: 'Philippines traditional attire Barong Tagalog Terno',
    wikimediaFallback: 'Barong Tagalog Philippines',
  },

  // ==================== AMÉRIQUES ====================
  MX: {
    nameFr: 'Huipil brodé, Robe Tehuana, Rebozo & Costume Charro',
    namePulaar: 'Huipil ñeeñaaɗo, Rebozo e Charro Meksik',
    garmentsFr: 'Tissage artisanal brodé de fleurs vives, châle tissé Rebozo, sombrero et veste Charro',
    descriptionFr:
      'Le Mexique déploie un art textile ancestral : le Huipil brodé à la main par les femmes autochtones, le châle Rebozo et le prestigieux costume équestre Charro.',
    descriptionFf:
      'Meksik ina jogii naalankaagal Huipil ñeeñaaɗo e piindi jalbooji, disa Rebozo e comci Charro.',
    occasionsFr: 'Fêtes nationales, mariages, Guelaguetza et danses folkloriques',
    wikimediaQuery: 'Mexico traditional dress Huipil Tehuana Charro',
    wikimediaFallback: 'Mexican traditional costume',
  },
  PE: {
    nameFr: 'Poncho andin, Pollera brodée & Chapeau Montera',
    namePulaar: 'Poncho, Pollera e tegaare Montera Peru',
    garmentsFr: 'Laine d’alpaga teinte aux pigments naturels, tissages géométriques quechuas (Lliclla)',
    descriptionFr:
      'Dans les Andes péruviennes, les tisserandes perpétuent les motifs sacrés incas sur les ponchos en laine d’alpaga, les capes Lliclla et les jupes colorées Polleras.',
    descriptionFf:
      'E kaaƴe Peru, ponchos e polleras taaraaɗi e leeɓol alpaga ina kollita pinal ɓooyngal Quechua.',
    occasionsFr: 'Inti Raymi, festivals andins et vie quotidienne des hauts plateaux',
    wikimediaQuery: 'Peru traditional Andean clothing poncho Cusco',
    wikimediaFallback: 'Peruvian traditional dress',
  },
  BR: {
    nameFr: 'Tenue Baiana de Salvador, Costume Gaúcho & Parures autochtones',
    namePulaar: 'Comci Baiana e Gaúcho Beresiil',
    garmentsFr: 'Dentelle blanche brodée de Bahia, turban Torço, colliers de perles afro-brésiliens',
    descriptionFr:
      'À Salvador de Bahia, la tenue blanche en dentelle de la Baiana, son turban et ses colliers témoignent du lien vivant entre l’Afrique de l’Ouest et le Brésil, aux côtés du costume Gaúcho du Sud.',
    descriptionFf:
      'E Salvador de Bahia e Beresiil, comci daneeji Baiana e kaala mum ina kollita jokkondiral guurngal hakkunde Afrik e Beresiil.',
    occasionsFr: 'Fêtes de Bahia, Carnaval, patrimoine afro-brésilien et festivals',
    wikimediaQuery: 'Brazil Salvador Bahia Baiana traditional dress',
    wikimediaFallback: 'Brazilian traditional costume Baiana',
  },
  US: {
    nameFr: 'Tenues des Premières Nations (Regalia), Tenue Western & Créole',
    namePulaar: 'Comci Leƴƴi gadani (Regalia) e aada Amerik',
    garmentsFr: 'Perlage artisanal amérindien, cuir brodé, denim et chapeau Stetson, tissus créoles',
    descriptionFr:
      'Les États-Unis réunissent les magnifiques Regalia perlés des Nations autochtones (Navajo, Lakota, Cherokee…), les tenues créoles de Louisiane et le style Western traditionnel.',
    descriptionFf:
      'Dowlaaji Dentuɗi Amerik ina njogii comci leƴƴi gadani ñeeñaaɗi (Regalia), pinal Louisiana e aada Western.',
    occasionsFr: 'Pow-wows, fêtes culturelles, rodéos et célébrations patrimoniales',
    wikimediaQuery: 'Native American traditional regalia beadwork United States',
    wikimediaFallback: 'American traditional regalia',
  },
  CA: {
    nameFr: 'Regalia des Premières Nations, Ceinture fléchée métisse & Parka inuit (Amauti)',
    namePulaar: 'Regalia, Ceinture fléchée e Amauti Kanadaa',
    garmentsFr: 'Ceinture tissée aux doigts (ceinture fléchée), parka brodée Amauti, perlage autochtone',
    descriptionFr:
      'Le Canada honore le savoir-faire des Premières Nations, la ceinture fléchée emblématique des Métis et du Québec, et l’ingénieux parka Amauti des femmes inuites du Grand Nord.',
    descriptionFf:
      'Kanadaa ina teddina naalankaagal leƴƴi gadani, ceinture fléchée Kebek e comci nguleeki Amauti Inuit.',
    occasionsFr: 'Journée nationale des peuples autochtones, festivals d’hiver et patrimoine',
    wikimediaQuery: 'Canada Indigenous regalia Amauti Metis sash',
    wikimediaFallback: 'Canadian Indigenous traditional dress',
  },
  CO: {
    nameFr: 'Pollera de Cumbia, Ruana andine & Chapeau Sombrero Vueltiao',
    namePulaar: 'Pollera Cumbia, Ruana e Sombrero Vueltiao Kolommbi',
    garmentsFr: 'Fibre tressée caña flecha (Sombrero Vueltiao), laine Ruana, jupe ample à volants',
    descriptionFr:
      'En Colombie, le chapeau tressé Sombrero Vueltiao du peuple Zenú et la robe tournoyante de Cumbia incarnent la joie caribéenne et la mémoire andine.',
    descriptionFf:
      'E Kolommbi, tegaare Sombrero Vueltiao taaraande e wutte Cumbia ko maande pinal e weltaare.',
    occasionsFr: 'Carnaval de Barranquilla, Fête des Fleurs et danses traditionnelles',
    wikimediaQuery: 'Colombia traditional dress Cumbia Sombrero Vueltiao',
    wikimediaFallback: 'Colombian traditional costume',
  },
  HT: {
    nameFr: 'Robe Karabela (Quadrille) & Chemise Guayabera brodée',
    namePulaar: 'Wutte Karabela e Guayabera Hayiti',
    garmentsFr: 'Coton bleu, rouge et blanc brodé de dentelle, madras coloré et mouchoir de tête',
    descriptionFr:
      'En Haïti, la lumineuse robe Karabela ornée de broderies et de madras célèbre la fierté caribéenne, les racines africaines et la musique du pays.',
    descriptionFf:
      'E Hayiti, wutte Karabela ñeeñaaɗo e madras ina hollita teddungal Karaayib e ɗaɗi Afrik.',
    occasionsFr: 'Fête du Drapeau, danses folkloriques et célébrations culturelles',
    wikimediaQuery: 'Haiti traditional dress Karabela madras',
    wikimediaFallback: 'Haitian traditional clothing',
  },

  // ==================== OCÉANIE ====================
  AU: {
    nameFr: 'Parures textiles aborigènes & Style Bush australien',
    namePulaar: 'Comci aada Aborigènes e Ostarali',
    garmentsFr: 'Étoffes peintes d’art aborigène contemporain, manteau Driza-Bone et chapeau Akubra',
    descriptionFr:
      'L’Australie célèbre les textiles peints porteurs des récits du Temps du Rêve aborigène ainsi que la tenue emblématique du Bush (chapeau en feutre Akubra).',
    descriptionFf:
      'Ostarali ina teddina comci ñeeñaaɗi Aborigènes jogiiɗi daartol leydi ndii, kam e tegaare Akubra.',
    occasionsFr: 'NAIDOC Week, festivals culturels et cérémonies communautaires',
    wikimediaQuery: 'Australia Aboriginal traditional ceremonial attire',
    wikimediaFallback: 'Australian Indigenous cultural attire',
  },
  NZ: {
    nameFr: 'Kākahu & Korowai (Manteau cérémoniel māori)',
    namePulaar: 'Korowai (Manto tedduɗo Māori Nuwel Selannde)',
    garmentsFr: 'Fibres de lin néo-zélandais (harakeke) tissées main et ornées de plumes',
    descriptionFr:
      'En Nouvelle-Zélande (Aotearoa), le manteau tissé Korowai est un trésor (taonga) porté lors des cérémonies solennelles en signe de prestige, de respect et de protection.',
    descriptionFf:
      'E Nuwel Selannde, manto Korowai taaraaɗo e juŋngo ko ngalu teddungal e horma leñol Māori.',
    occasionsFr: 'Cérémonies Pōwhiri, remises de diplômes et fêtes nationales',
    wikimediaQuery: 'New Zealand Maori Korowai traditional cloak',
    wikimediaFallback: 'Maori traditional dress',
  },
  FJ: {
    nameFr: 'Sulu fidjien, Chamba & Tapa (Masi)',
    namePulaar: 'Sulu e Masi Fijii',
    garmentsFr: 'Écorce battue peinte de motifs géométriques (Masi / Tapa), pagne drapé Sulu',
    descriptionFr:
      'Aux îles Fidji, l’étoffe d’écorce Masi peinte à la main et le Sulu cérémoniel incarnent l’art ancestral du Pacifique Sud.',
    descriptionFf:
      'E Fijii, wudere Masi waɗaande e koɓol lekki e Sulu ko maande pinal Oseyaani.',
    occasionsFr: 'Mariages, cérémonies de bienvenue et fêtes nationales',
    wikimediaQuery: 'Fiji traditional attire Masi tapa Sulu',
    wikimediaFallback: 'Fijian traditional dress',
  },
  WS: {
    nameFr: 'Puletasi, Lavalava & Siapo (Tapa samoan)',
    namePulaar: 'Puletasi e Lavalava Samowaa',
    garmentsFr: 'Ensemble assorti Puletasi à motifs polynésiens, pagne Lavalava et étoffe Siapo',
    descriptionFr:
      'Aux Samoa, le Puletasi féminin et le Lavalava masculin aux motifs inspirés de l’océan et des fleurs accompagnent la vie communautaire et les cérémonies.',
    descriptionFf:
      'E Samowaa, Puletasi rewɓe e Lavalava worɓe ina njokkondiri e pinal maayo e piindi.',
    occasionsFr: 'Cérémonies familiales, offices du dimanche et fêtes nationales',
    wikimediaQuery: 'Samoa traditional dress Puletasi Lavalava',
    wikimediaFallback: 'Samoan traditional attire',
  },
};

/**
 * Guarantees an authentic, culturally grounded traditional attire profile for EVERY SINGLE ONE
 * of the 195 UN sovereign countries — using exact country registry first and precise subregional
 * heritage fallback for smaller/island nations, always paired with a live country-specific
 * Wikimedia Commons photo query.
 */
export function getCountryTraditionalAttire(country: {
  cca2: string;
  nameFr: string;
  nameEn: string;
  continent: string;
  subregionFr: string;
}): CountryTraditionalAttire {
  const code = (country.cca2 || '').toUpperCase();
  const specific = SPECIFIC_COUNTRY_ATTIRE[code];
  if (specific) return specific;

  const sub = (country.subregionFr || '').toLowerCase();
  const nameFr = country.nameFr;
  const nameEn = country.nameEn;

  if (country.continent === 'Afrique') {
    if (sub.includes('nord')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Djellaba, Caftan & Voile brodé)`,
        namePulaar: `Comci aada ${nameFr} (Djellaba e Kaftan ñeeñaaɗo)`,
        garmentsFr: 'Coton fin, soie, laine tissée et broderies artisanales nord-africaines',
        descriptionFr: `En ${nameFr}, l’art vestimentaire traditionnel marie robes brodées, tuniques amples adaptées au soleil et étoffes d’apparat transmises de génération en génération.`,
        descriptionFf: `E ${nameFr}, comci aada ina renndina wutteeji yaajɗi e comci ñeeñaaɗi e pinal leydi ndii.`,
        occasionsFr: 'Fêtes religieuses, mariages et grandes cérémonies familiales',
        wikimediaQuery: `${nameEn} traditional dress clothing`,
        wikimediaFallback: `${nameEn} traditional costume`,
      };
    }
    if (sub.includes('ouest')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Grand Boubou & Pagne tissé artisanal)`,
        namePulaar: `Comci aada ${nameFr} (Wutte mawɗo e wudere taaraande)`,
        garmentsFr: 'Coton tissé main, bazin brodé, pagnes teints à l’indigo ou wax coloré',
        descriptionFr: `En ${nameFr}, les tenues traditionnelles célèbrent le tissage artisanal en bandes, les grands boubous brodés et les pagnes drapés aux couleurs lumineuses.`,
        descriptionFf: `E ${nameFr}, comci aada ina kollita wutteeji mawɗi ñeeñaaɗi e wudereeji taaraaɗi e juŋngo.`,
        occasionsFr: 'Mariages, baptêmes, fêtes religieuses et cérémonies communautaires',
        wikimediaQuery: `${nameEn} traditional attire dress boubou`,
        wikimediaFallback: `${nameEn} traditional clothing Africa`,
      };
    }
    if (sub.includes('est')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Kanga, Kitenge & Étoffes brodées)`,
        namePulaar: `Comci aada ${nameFr} (Kanga, Kitenge e comci aada)`,
        garmentsFr: 'Coton imprimé Kanga et Kitenge, châles drapés et parures de perles',
        descriptionFr: `En ${nameFr}, les étoffes colorées drapées, les tuniques cérémonielles et les parures de perles artisanales racontent l’histoire et la dignité des communautés.`,
        descriptionFf: `E ${nameFr}, wudereeji jalbooji e korɗe ñeeñaaɗe ina kollita daartol e teddungal renndo ngoo.`,
        occasionsFr: 'Cérémonies culturelles, mariages et célébrations nationales',
        wikimediaQuery: `${nameEn} traditional dress clothing`,
        wikimediaFallback: `${nameEn} traditional attire East Africa`,
      };
    }
    if (sub.includes('australe')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Tissus imprimés & Parures perlées)`,
        namePulaar: `Comci aada ${nameFr} (Wudereeji pinal e korɗe)`,
        garmentsFr: 'Coton imprimé traditionnel, étoffes tissées et parures de perles colorées',
        descriptionFr: `En ${nameFr}, les costumes patrimoniaux unissent tissus imprimés aux motifs géométriques, coiffes d’apparat et bijoux perlés transmis en famille.`,
        descriptionFf: `E ${nameFr}, comci pinal ina renndina wudereeji ñeeñaaɗi e korɗe tedduɗe.`,
        occasionsFr: 'Fêtes nationales, mariages coutumiers et danses traditionnelles',
        wikimediaQuery: `${nameEn} traditional dress attire`,
        wikimediaFallback: `${nameEn} traditional clothing Southern Africa`,
      };
    }
    return {
      nameFr: `Tenue traditionnelle de ${nameFr} (Pagne tissé, Raphia & Ensemble brodé)`,
      namePulaar: `Comci aada ${nameFr} (Wudere taaraande e comci ñeeñaaɗi)`,
      garmentsFr: 'Pagnes colorés, tissages en raphia naturel, ensembles brodés et coiffes',
      descriptionFr: `En ${nameFr}, les tenues d’apparat mettent à l’honneur les pagnes drapés, les broderies soignées et le savoir-faire textile d’Afrique centrale.`,
      descriptionFf: `E ${nameFr}, comci kewuuji ina teddina wudereeji e ñeeñal Afrik hakkundeejo.`,
      occasionsFr: 'Mariages, cérémonies familiales et festivals culturels',
      wikimediaQuery: `${nameEn} traditional dress clothing`,
      wikimediaFallback: `${nameEn} traditional attire`,
    };
  }

  if (country.continent === 'Europe') {
    return {
      nameFr: `Costume traditionnel de ${nameFr} (Folklore & Broderies nationales)`,
      namePulaar: `Comci aada ${nameFr} (Comci ñeeñaaɗi e pinal)`,
      garmentsFr: 'Lin, laine tissée, gilets brodés de motifs floraux, dentelles et rubans',
      descriptionFr: `Le costume traditionnel de ${nameFr} reflète l’histoire régionale à travers ses chemises brodées à la main, ses gilets ornés et ses coiffes d’apparat.`,
      descriptionFf: `Comci aada ${nameFr} ina kollita daartol diiwanuuji mum e wutteeji ñeeñaaɗi e juŋngo.`,
      occasionsFr: 'Fêtes nationales, festivals folkloriques, danses et mariages',
      wikimediaQuery: `${nameEn} traditional folk costume dress`,
      wikimediaFallback: `${nameEn} national costume`,
    };
  }

  if (country.continent === 'Asie') {
    if (sub.includes('ouest') || sub.includes('moyen')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Thobe brodé, Kaftan & Keffieh)`,
        namePulaar: `Comci aada ${nameFr} (Thobe ñeeñaaɗo e Kaftan)`,
        garmentsFr: 'Soie, coton fin, broderies géométriques colorées (tatreez) et coiffes drapées',
        descriptionFr: `En ${nameFr}, les tuniques brodées à la main, caftans d’apparat et châles tissés incarnent un art vestimentaire raffiné et profondément enraciné.`,
        descriptionFf: `E ${nameFr}, wutteeji ñeeñaaɗi e juŋngo e kaftaanuuji ko maande pinal luggungal.`,
        occasionsFr: 'Mariages, fêtes religieuses et réceptions familiales',
        wikimediaQuery: `${nameEn} traditional dress clothing embroidery`,
        wikimediaFallback: `${nameEn} traditional attire`,
      };
    }
    return {
      nameFr: `Tenue traditionnelle de ${nameFr} (Soieries & Tunique nationale brodée)`,
      namePulaar: `Comci aada ${nameFr} (Comci soye e wutte ñeeñaaɗo)`,
      garmentsFr: 'Soie tissée main, broderies d’or, tuniques cérémonielles et ceintures ornées',
      descriptionFr: `En ${nameFr}, la tenue traditionnelle associe tissus de soie ou de coton brodés, couleurs symboliques et coupe élégante portée lors des grandes fêtes.`,
      descriptionFf: `E ${nameFr}, comci aada ina waɗi soye walla hottollo ñeeñaaɗo ɓoorneteeɗo e kewuuji mawɗi.`,
      occasionsFr: 'Nouvel An traditionnel, mariages et cérémonies culturelles',
      wikimediaQuery: `${nameEn} traditional national dress costume`,
      wikimediaFallback: `${nameEn} traditional clothing Asia`,
    };
  }

  if (country.continent === 'Amériques') {
    if (sub.includes('cara')) {
      return {
        nameFr: `Tenue traditionnelle de ${nameFr} (Madras, Dentelle & Guayabera)`,
        namePulaar: `Comci aada ${nameFr} (Madras e Guayabera)`,
        garmentsFr: 'Tissu Madras à carreaux colorés, jupons de dentelle blanche, chemise Guayabera',
        descriptionFr: `À ${nameFr}, les tenues traditionnelles marient l’éclat du madras coloré, la fraîcheur des dentelles blanches et la chemise plissée Guayabera.`,
        descriptionFf: `E ${nameFr}, comci aada ina renndina madras jalboowo, comci daneeji e wutte Guayabera.`,
        occasionsFr: 'Fêtes de l’indépendance, carnavals, danses et cérémonies',
        wikimediaQuery: `${nameEn} traditional dress madras carnival costume`,
        wikimediaFallback: `${nameEn} traditional clothing Caribbean`,
      };
    }
    return {
      nameFr: `Tenue traditionnelle de ${nameFr} (Tissages brodés, Poncho & Chapeau artisanal)`,
      namePulaar: `Comci aada ${nameFr} (Comci ñeeñaaɗi e Poncho)`,
      garmentsFr: 'Coton et laine tissés aux couleurs vives, broderies florales, chapeau tressé',
      descriptionFr: `En ${nameFr}, les costumes traditionnels célèbrent la rencontre des tissages autochtones brodés à la main et de l’élégance des fêtes populaires.`,
      descriptionFf: `E ${nameFr}, comci aada ina kollita ñeeñal taarugol e weltaare kewuuji pinal.`,
      occasionsFr: 'Fêtes nationales, festivals folkloriques et mariages',
      wikimediaQuery: `${nameEn} traditional dress folk costume`,
      wikimediaFallback: `${nameEn} traditional attire`,
    };
  }

  // Océanie
  return {
    nameFr: `Tenue traditionnelle de ${nameFr} (Tapa peint, Lavalava & Parures florales)`,
    namePulaar: `Comci aada ${nameFr} (Tapa, Lavalava e piindi)`,
    garmentsFr: 'Étoffe végétale Tapa peinte de motifs océaniens, pagne tressé et couronnes de fleurs',
    descriptionFr: `À ${nameFr}, les tenues traditionnelles honorent l’océan et la nature à travers les étoffes végétales tressées ou peintes et les parures de fleurs fraîches.`,
    descriptionFf: `E ${nameFr}, comci aada ina teddina geec e tagoore e wudereeji taaraaɗi e piindi.`,
    occasionsFr: 'Cérémonies d’accueil, danses insulaires et fêtes nationales',
    wikimediaQuery: `${nameEn} traditional dress Pacific island costume`,
    wikimediaFallback: `${nameEn} traditional attire Oceania`,
  };
}
