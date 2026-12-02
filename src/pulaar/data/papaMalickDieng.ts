/**
 * Fiche centrale unique (Source de vérité) — Musée Virtuel : Papa Malick Dieng.
 *
 * Règles absolues d'authenticité :
 * - Aucune œuvre générée par IA ne doit jamais être présentée comme une œuvre réelle de l'artiste.
 * - Toutes les photographies intégrées ici sont des photographies réelles fournies par la fondatrice.
 * - Les coordonnées officielles (Facebook, TikTok, téléphone/WhatsApp) proviennent directement de l'affiche
 *   officielle transmise par l'artiste et sa famille.
 * - Les autres œuvres uniques de Papa Malick Dieng sont à découvrir directement dans son atelier à Tambacounda.
 */

export interface ArtistCraftLink {
  craftId: string;
  labelFr: string;
  labelFf: string;
  materialNoteFr: string;
}

export type ArtworkCategoryId = 'sculptures' | 'peintures' | 'atelier' | 'portraits';

export interface AuthenticArtworkEntry {
  id: string;
  title: string;
  category?: ArtworkCategoryId;
  material: string;
  yearOrPeriod: string;
  location: string;
  descriptionFr: string;
  imageUrl?: string;
  /** True only for real photographs supplied by the founder/family */
  isAuthenticPhoto: boolean;
  verifiedByFounder: boolean;
}

export interface MasterHandsChapter {
  id: string;
  titleFr: string;
  materialFr: string;
  gestureFr: string;
  meaningFr: string;
}

export const PAPA_MALICK_DIENG_SLUG = 'papa-malick-dieng';

export const PAPA_MALICK_DIENG_IMAGES = {
  officialPortrait: '/assets/aistudio/file_00000000fbb881f49b1c9ffdfc4a2200_9975e396.png',
  pioneerShowcase: '/assets/aistudio/file_0000000057e88210af2fa8297b42aa5e_68a9eb61.png',
  sculpturesSunlit: '/assets/aistudio/05_sculptures_decoratives_7e3e986c.jpg',
  woodenFigurinesAndBird: '/assets/aistudio/01_figurines_bois-1_b3c02b98.jpg',
  atelierBenchGoree: '/assets/aistudio/02_atelier_et_sculptures_3336c0a0.jpg',
  facePainting: '/assets/aistudio/03_dessin_visage_640aee12.jpg',
  africanMotifMedallion: '/assets/aistudio/04_motif_africain_bd38885b.jpg',
  artistWithPaintings: '/assets/aistudio/07_papa_malick_et_ses_oeuvres_3da7cb9f.jpg',
} as const;

export const PAPA_MALICK_DIENG_PROFILE = {
  id: PAPA_MALICK_DIENG_SLUG,
  fullName: 'Papa Malick Dieng',
  titleFr: 'Artiste Pionnier d’Honneur — L’Âme de la Matière',
  titleFf: 'Naalanke Mawɗo Teddinaaɗo — Ruuhu Kuuje',
  subtitleFr: 'Artiste plasticien · Décorateur · Sculpteur · Peintre pluridisciplinaire',
  birthDateFr: '5 juillet 1955',
  birthPlaceFr: 'Kaolack, Sénégal',
  activeCityFr: 'Tambacounda, Sénégal',
  countryId: 'senegal',
  linkedLocationIds: ['senegal', 'kaolack', 'tambacounda'] as const,
  portraitUrl: PAPA_MALICK_DIENG_IMAGES.officialPortrait,
  atelierPosterUrl: PAPA_MALICK_DIENG_IMAGES.pioneerShowcase,
  officialContact: {
    phoneDisplay: '+221 77 956 45 60',
    phoneHref: 'tel:+221779564560',
    whatsappHref: 'https://wa.me/221779564560',
    facebookLabel: 'Papa Malick Dieng',
    facebookSearchHref: 'https://www.facebook.com/search/top?q=Papa%20Malick%20Dieng',
    tiktokHandle: '@papamalickdieng37',
    tiktokHref: 'https://www.tiktok.com/@papamalickdieng37',
  },
  moreInAtelierNoticeFr:
    'Cet espace présente un premier aperçu clair et authentique de ses sculptures, figurines, poteries et peintures. De nombreuses autres œuvres originales et pièces uniques sont à découvrir directement dans son atelier à Tambacounda (Sénégal).',
  moreInAtelierNoticeFf:
    'Ɗoo ko seeda e golle makko goongaaɗe : sehaaje leɗɗe, poɗɗe e nate. Golle goɗɗe keewɗe ɗe ngalaa nanndo ina njiytee e nder nokku golle makko to Tambacounda (Senegaal).',
  tributeIntroFr:
    '« Dans un monde où tout passe vite, il existe des mains qui transforment la matière en mémoire vivante. Né le 5 juillet 1955 à Kaolack et vivant à Tambacounda, au Sénégal, Papa Malick Dieng est un artiste exceptionnel, discret, profond et pluridisciplinaire. »',
  tributeParagraphsFr: [
    'Dans un monde où tout passe vite, il existe des mains qui transforment la matière en mémoire vivante.',
    'Né le 5 juillet 1955 à Kaolack et vivant à Tambacounda, au Sénégal, Papa Malick Dieng est un artiste exceptionnel, discret, profond et pluridisciplinaire.',
    'Peintre, sculpteur sur bois, sculpteur sur métal, décorateur et créateur de formes en papier, en cuir, en fer, en ciment, en argile, en poterie, en céramique et en matières naturelles, il fait naître la beauté là où d’autres ne voient que des matériaux simples.',
    'À travers cet espace, Pulaar rend hommage à son talent immense, à son génie créatif, à sa patience et à son héritage artistique.',
    'Son œuvre prouve que les plus grands artistes du monde ne se trouvent pas uniquement dans les capitales célèbres, mais aussi au cœur de l’Afrique, à Tambacounda, dans le silence fécond d’un atelier où la matière devient art.',
    'Cet hommage est dédié à un grand artiste, à un créateur hors du commun, à un père admirable dont le talent mérite d’être connu, respecté et admiré partout dans le monde.',
  ],
  tributeClosingFr:
    'Pulaar — Pour que le talent véritable ne reste jamais dans l’ombre.',
  tributeFfSummary:
    'Papa Malick Dieng jibinaa ko ñalnde 5 sulyee 1955 to Kaolack, omo hoɗi to Tambacounda (Senegaal). Ko naalanke mawɗo, sehoowo leɗɗe e njamndi, pentoowo e tagoowo kuuje e nguru, e loopal, e kaayit e kuuje tago. PULAAR ina teddina ganndal makko e ndonu naalankaagal makko.',
  multilingualNoteFr:
    'Cet hommage est rédigé en français et présenté en pulaar vérifié. Les photographies présentées sont des œuvres réelles de Papa Malick Dieng ; de nombreuses autres créations sont à découvrir directement dans son atelier à Tambacounda.',
  linkedCrafts: [
    {
      craftId: 'sculpteur-bois',
      labelFr: 'Sculpteur sur bois',
      labelFf: 'Sehoowo leɗɗe',
      materialNoteFr: 'Travail patient du grain, des essences locales et des volumes vivants.',
    },
    {
      craftId: 'sculpteur-metal',
      labelFr: 'Sculpteur sur métal',
      labelFf: 'Sehoowo njamndi',
      materialNoteFr: 'Mise en forme du métal et du fer pour révéler la ligne et l’équilibre.',
    },
    {
      craftId: 'sculpteur-fer-forgeron',
      labelFr: 'Sculpteur sur fer / Forgeron artistique',
      labelFf: 'Baylo naalanke',
      materialNoteFr: 'Dialogue ancestral entre la forge, le feu et la création plastique.',
    },
    {
      craftId: 'peintre',
      labelFr: 'Peintre',
      labelFf: 'Pentoowo',
      materialNoteFr: 'Composition des pigments, des terres et de la lumière sahélienne.',
    },
    {
      craftId: 'plasticien',
      labelFr: 'Artiste plasticien',
      labelFf: 'Naalanke tagoowo',
      materialNoteFr: 'Rencontre libre de plusieurs matières au service d’une même vision.',
    },
    {
      craftId: 'sculpture-ciment',
      labelFr: 'Sculpture sur ciment',
      labelFf: 'Sehugol simaa',
      materialNoteFr: 'Modelage durable de formes monumentales et d’ornements architecturaux.',
    },
    {
      craftId: 'sculpture-argile',
      labelFr: 'Sculpture sur argile',
      labelFf: 'Mahugol loopal',
      materialNoteFr: 'Empreinte directe de la main sur la terre humide et façonnage organique.',
    },
    {
      craftId: 'ceramiste',
      labelFr: 'Céramiste',
      labelFf: 'Mahoowo poɗɗe e loopal',
      materialNoteFr: 'Transformation de la terre par le séchage, le décor et la maîtrise du feu.',
    },
    {
      craftId: 'art-papier-papier-mache',
      labelFr: 'Art du papier et papier mâché',
      labelFf: 'Naalankaagal kaayit',
      materialNoteFr: 'Sculpture légère et expressive à partir de fibres et de papier façonné.',
    },
    {
      craftId: 'artisan-cuir',
      labelFr: 'Artisan du cuir',
      labelFf: 'Sakke / Golloowo nguru',
      materialNoteFr: 'Découpe, gravure et assemblage du cuir dans la tradition ouest-africaine.',
    },
    {
      craftId: 'sculpture-ecologique-recuperation',
      labelFr: 'Sculpture écologique & création par récupération',
      labelFf: 'Naalankaagal kuuje mooftaaɗe',
      materialNoteFr: 'Donner une seconde vie poétique aux matériaux simples et naturels.',
    },
    {
      craftId: 'artisanat-traditionnel-africain',
      labelFr: 'Artisanat traditionnel africain',
      labelFf: 'Ñeeñal gaadanteewal Afrik',
      materialNoteFr: 'Transmission vivante des gestes, des motifs et du respect des matières.',
    },
    {
      craftId: 'createur-pluridisciplinaire',
      labelFr: 'Créateur pluridisciplinaire',
      labelFf: 'Tagoowo fannuuji keewɗi',
      materialNoteFr: 'Passerelle rare entre peinture, sculpture, modelage et arts de la matière.',
    },
  ] as ArtistCraftLink[],
  masterHandsChapters: [
    {
      id: 'ecoute-matiere',
      titleFr: 'Écouter la matière avant de la transformer',
      materialFr: 'Bois, terre, argile et fibres naturelles',
      gestureFr:
        'Observer le fil du bois, la souplesse de l’argile ou la résistance du métal avant le premier trait d’outil.',
      meaningFr:
        'Dans l’atelier, rien n’est forcé : la main accompagne ce que la matière porte déjà en elle.',
    },
    {
      id: 'feu-et-fer',
      titleFr: 'La force patiente du métal et du ciment',
      materialFr: 'Fer, métal et ciment sculpté',
      gestureFr:
        'Courber, assembler, modeler et polir patiemment jusqu’à trouver l’équilibre entre solidité et grâce.',
      meaningFr:
        'Ce qui semble brut ou lourd devient silhouette, mouvement et présence durable.',
    },
    {
      id: 'memoire-de-tambacounda',
      titleFr: 'De Kaolack à Tambacounda : un rayonnement enraciné',
      materialFr: 'Peinture, cuir, papier et céramique',
      gestureFr:
        'Créer loin du bruit des grandes capitales, dans la fidélité quotidienne au travail bien fait.',
      meaningFr:
        'Le grand art appartient à tous les territoires et honore les régions qui le voient grandir.',
    },
  ] as MasterHandsChapter[],
  tambacoundaVisit: {
    headingFr: 'Découvrir les autres œuvres dans l’atelier de Papa Malick Dieng à Tambacounda',
    regionFr: 'Tambacounda — Sénégal oriental',
    introFr:
      'Capitale du Sénégal oriental, carrefour chaleureux entre le Sénégal, le Mali, la Guinée et la Gambie, Tambacounda abrite l’atelier vivant où Papa Malick Dieng façonne ses sculptures, figurines uniques, poteries, objets d’art et tableaux. Les œuvres présentées ici ne sont qu’un aperçu : toutes les autres créations sont à découvrir sur place dans son atelier.',
    honestyNoticeFr:
      'Les coordonnées ci-dessous (téléphone / WhatsApp, Facebook et TikTok) proviennent directement de l’affiche officielle de Papa Malick Dieng. Merci de le contacter au préalable pour convenir d’une visite d’atelier ou découvrir ses pièces disponibles.',
    respectEtiquetteFr: [
      'Contacter Papa Malick Dieng avant toute visite à l’atelier de Tambacounda.',
      'Demander l’autorisation de l’artiste avant de photographier ou filmer une œuvre ou l’atelier.',
      'Respecter l’intégrité des créations, le droit moral et le temps de travail de l’artiste.',
    ],
  },
  initialAuthenticWorks: [
    {
      id: 'pmd-pioneer-sculptures-poteries',
      title: 'Artiste Pionnier en création — Oiseau sculpté, figurines et poteries',
      category: 'sculptures',
      material: 'Bois sculpté, poteries gravées et figurines uniques',
      yearOrPeriod: 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Papa Malick Dieng façonnant à la main son oiseau en bois, présenté avec une série de cinq figurines sculptées aux visages expressifs ainsi que des poteries, verseuses et coupes gravées.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.pioneerShowcase,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-oiseau-sculptures-decoratives',
      title: 'Oiseau aux ailes déployées & Ensemble de sculptures décoratives',
      category: 'sculptures',
      material: 'Bois sculpté, patines ocre et brun foncé, objets décoratifs',
      yearOrPeriod: 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Ensemble lumineux photographié devant l’atelier : oiseau élancé aux ailes déployées sur socle, sculpture courbe en bois foncé, pot rond à couvercle aux motifs géométriques, pichet sculpté et coupe décorative.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.sculpturesSunlit,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-figurines-bois-et-oiseau',
      title: 'Oiseau sculpté, duo de figurines en bois et boîtes miniatures',
      category: 'sculptures',
      material: 'Bois sculpté et peint à la main',
      yearOrPeriod: 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'L’oiseau en bois déployant ses ailes aux côtés de deux grandes figurines élancées tenant un récipient, accompagnées de deux petites boîtes couvertes finement décorées.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.woodenFigurinesAndBird,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-atelier-figurines-et-goree',
      title: 'L’Atelier en création — Figurines en bois, outils et tableau « Gorée »',
      category: 'atelier',
      material: 'Bois en cours de façonnage, outils d’atelier et peinture sur toile',
      yearOrPeriod: 'Vue authentique d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Sur l’établi de Papa Malick Dieng : quatre figurines en bois sculpté en cours de finition, pinces, couteaux, pinceaux et, en arrière-plan, la toile « Gorée » évoquant la mémoire de l’île.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.atelierBenchGoree,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-motif-africain-medaillon',
      title: 'Médaillon géométrique aux couleurs africaines',
      category: 'peintures',
      material: 'Peinture décorative polychrome sur support circulaire',
      yearOrPeriod: 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Composition circulaire harmonieuse mêlant facettes vert émeraude, jaune doré, rouge profond, crème et bleu autour d’un motif central stylisé au contour lumineux.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.africanMotifMedallion,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-dessin-visage-taaylee',
      title: '« Taaylee saa… » — Visage expressif sur fond sombre',
      category: 'peintures',
      material: 'Peinture et dessin expressif sur fond sombre',
      yearOrPeriod: 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Portrait saisissant au regard intense, tracé en lignes claires sur un fond profond nocturne, portant l’inscription manuscrite « taaylee saa… ».',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.facePainting,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-artiste-entoure-de-ses-oeuvres',
      title: 'Papa Malick Dieng entouré de ses tableaux dans son atelier',
      category: 'atelier',
      material: 'Photographie authentique de l’artiste et de ses œuvres encadrées',
      yearOrPeriod: 'Atelier de Tambacounda',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        'Papa Malick Dieng assis dans son atelier devant la cloison de paille tressée, entouré de ses tableaux encadrés et de ses créations artisanales.',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.artistWithPaintings,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
    {
      id: 'pmd-portrait-officiel',
      title: 'Portrait officiel — Artiste au service de la culture et de l’âme',
      category: 'portraits',
      material: 'Portrait officiel et coordonnées de l’atelier',
      yearOrPeriod: 'Présentation officielle',
      location: 'Tambacounda, Sénégal',
      descriptionFr:
        '« Art, Culture, Héritage — Un talent, une passion, un héritage vivant. » Portrait officiel de Papa Malick Dieng avec ses contacts directs (Facebook, TikTok et téléphone).',
      imageUrl: PAPA_MALICK_DIENG_IMAGES.officialPortrait,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    },
  ] as AuthenticArtworkEntry[],
};

export const PAPA_MALICK_DIENG_CRAFT_IDS = new Set<string>(
  PAPA_MALICK_DIENG_PROFILE.linkedCrafts.map((c) => c.craftId)
);
