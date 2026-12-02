// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type {
  SignLanguageId,
  SignLanguageProfile,
  ValidatedSignEntry,
} from '../types/pulaar';

export const SIGN_LANGUAGES: SignLanguageProfile[] = [
  {
    id: 'lsf',
    code: 'LSF',
    regionGroup: 'francophonie',
    nameFr: 'Langue des Signes Française (LSF)',
    nameFf: 'Ɗemngal Maandeeji Farayse (LSF)',
    countriesFr: 'France, Suisse romande, francophonie',
    countriesFf: 'Farayse e leyɗeele Faraysenkooje',
    communitiesFr: 'Communautés sourdes francophones, écoles et interprètes LSF',
    communitiesFf: 'Renndooji muumɓe Faraysenkooɓe',
    coverage: 'validated_core',
    avatarSupported: true,
    honestyNoteFr:
      'Lexique de base vérifié (salutations, politesse, besoins essentiels). Les phrases complexes et la grammaire spatiale complète ne sont pas encore traduites automatiquement.',
    honestyNoteFf:
      'Kelme tuugnorgal tabitinaaɗe (calminaali, jaaraama, haajuuji). Konnguɗi juutɗi tawo mbaawaaka fireede fof e koye mum.',
  },
  {
    id: 'lss',
    code: 'LSS',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Sénégalaise (LSS)',
    nameFf: 'Ɗemngal Maandeeji Senegaal (LSS)',
    countriesFr: 'Sénégal (Dakar, Saint-Louis, Fuuta Tooro, Mbour)',
    countriesFf: 'Senegaal (Dakaar, Ndar, Fuuta Tooro, Mbuur)',
    communitiesFr:
      'Communautés sourdes du Sénégal, associations nationales et langue des signes locale de Mbour',
    communitiesFf: 'Renndooji muumɓe Senegaal e Mbuur',
    coverage: 'partial_community',
    avatarSupported: true,
    honestyNoteFr:
      'Seuls quelques signes élémentaires documentés sont actifs sur l’avatar. Une validation approfondie par des signeurs sourds sénégalais reste indispensable pour les variantes régionales.',
    honestyNoteFf:
      'Maandeeji seeɗa tan tabitinaa jooni e awataar oo. Ina haani signooɓe muumɓe Senegaal tabitina keddiiɗi ɗii.',
  },
  {
    id: 'lsg',
    code: 'LSG',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Guinéenne (LSG)',
    nameFf: 'Ɗemngal Maandeeji Gine (LSG)',
    countriesFr: 'Guinée (Conakry, Labé, Fuuta Jallon)',
    countriesFf: 'Gine (Konaakiri, Labe, Fuuta Jaloo)',
    communitiesFr: 'Écoles pour sourds et associations guinéennes (usage mêlé LSF/ASL et signes locaux)',
    communitiesFf: 'Duɗe e pelle muumɓe Gine',
    coverage: 'partial_community',
    avatarSupported: true,
    honestyNoteFr:
      'Couverture partielle limitée aux salutations et demandes de base. Les variations propres au Fuuta Jallon et à Conakry nécessitent l’enrichissement par la communauté sourde.',
    honestyNoteFf:
      'Maandeeji seeɗa tan keɓii jooni (calminaali e ballal). Ina haani renndo muumɓe Gine ɓeyda heen.',
  },
  {
    id: 'lsm',
    code: 'LaSiMa',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Malienne (LaSiMa / Bamako)',
    nameFf: 'Ɗemngal Maandeeji Mali (LaSiMa)',
    countriesFr: 'Mali (Bamako, Maasina, Mopti, Dogon)',
    countriesFf: 'Mali (Bamako, Maasina, Moptti)',
    communitiesFr:
      'Communautés sourdes urbaines (ASL/LSF) et langues des signes endogènes (Langue des Signes de Bamako, Tebul)',
    communitiesFf: 'Renndooji muumɓe Mali (Bamako e Maasina)',
    coverage: 'partial_community',
    avatarSupported: true,
    honestyNoteFr:
      'Quelques signes de base documentés seulement. La langue des signes endogène de Bamako possède une grammaire propre qui ne doit pas être confondue avec la LSF.',
    honestyNoteFf:
      'Maandeeji seeɗa tan keɓii. Ɗemngal maandeeji Bamako ina jogii celluka mum keeriika.',
  },
  {
    id: 'lsn',
    code: 'LSN',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Nigérienne',
    nameFf: 'Ɗemngal Maandeeji Niiseer',
    countriesFr: 'Niger (Niamey, Liptako, Dallol)',
    countriesFf: 'Niiseer (Ñaamey, Liptako)',
    communitiesFr: 'Communautés sourdes du Niger et centres spécialisés de Niamey',
    communitiesFf: 'Renndooji muumɓe Niiseer',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue référencée : aucune donnée cinématique validée par des locuteurs sourds nigériens n’est encore intégrée. L’avatar ne simule aucune traduction pour cette langue.',
    honestyNoteFf:
      'Alaa maandeeji tabitinaaɗi tawo ngam Niiseer. Awataar oo waɗataa firo fenaande.',
  },
  {
    id: 'lsc',
    code: 'LSC',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Camerounaise',
    nameFf: 'Ɗemngal Maandeeji Kameruun',
    countriesFr: 'Cameroun (Adamawa, Yaoundé, Douala)',
    countriesFf: 'Kameruun (Adamaawa, Yawunde, Duwaala)',
    communitiesFr: 'Communautés sourdes francophones et anglophones du Cameroun',
    communitiesFf: 'Renndooji muumɓe Kameruun',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue référencée : les usages varient fortement entre zones francophones et anglophones. En attente de corpus validés avant d’activer l’avatar.',
    honestyNoteFf:
      'Alaa maandeeji tabitinaaɗi tawo ngam Kameruun. Nana fadi ballal renndo muumɓe.',
  },
  {
    id: 'nsl',
    code: 'NSL / HSL',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Nigériane & Hausa (Maganar Hannu)',
    nameFf: 'Ɗemngal Maandeeji Niseriyaa (NSL / Hausa)',
    countriesFr: 'Nigeria (Kano, Sokoto, Lagos, Abuja)',
    countriesFf: 'Niseriyaa (Kano, Sokoto, Laagos)',
    communitiesFr: 'Communautés sourdes du Nord (Maganar Hannu) et du Sud (NSL)',
    communitiesFf: 'Renndooji muumɓe Niseriyaa',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue référencée : en attente de vidéos et descriptions validées par des signeurs sourds nigérians avant toute traduction par avatar.',
    honestyNoteFf:
      'Alaa maandeeji tabitinaaɗi tawo ngam Niseriyaa. Awataar oo ñifaama e ndee ɗemngal.',
  },
  {
    id: 'lst',
    code: 'LST',
    regionGroup: 'afrique',
    nameFr: 'Langue des Signes Tchadienne',
    nameFf: 'Ɗemngal Maandeeji Caad',
    countriesFr: 'Tchad (N’Djamena, Baguirmi)',
    countriesFf: 'Caad (Njamena, Bagirmi)',
    communitiesFr: 'Associations et écoles pour personnes sourdes au Tchad',
    communitiesFf: 'Pelle e duɗe muumɓe Caad',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue référencée : aucune traduction automatique n’est affichée tant que des données validées locales ne sont pas disponibles.',
    honestyNoteFf:
      'Alaa maandeeji tabitinaaɗi tawo ngam Caad. Alaa firo fenaande hollittee.',
  },
  {
    id: 'sasl',
    code: 'SASL',
    regionGroup: 'afrique',
    nameFr: 'South African Sign Language (SASL)',
    nameFf: 'Ɗemngal Maandeeji Afrik Worgo (SASL)',
    countriesFr: 'Afrique du Sud (12e langue officielle)',
    countriesFf: 'Afrik Worgo (ɗemngal laawɗungal)',
    communitiesFr: 'Communauté sourde nationale sud-africaine',
    communitiesFf: 'Renndo muumɓe Afrik Worgo',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue officielle reconnue, en attente d’intégration de son corpus validé avant activation sur l’avatar.',
    honestyNoteFf:
      'Ɗemngal anndaangal ; nana fadi deftere maandeeji tabitinaaɗi.',
  },
  {
    id: 'ksl',
    code: 'KSL',
    regionGroup: 'afrique',
    nameFr: 'Kenyan Sign Language (KSL)',
    nameFf: 'Ɗemngal Maandeeji Keñaa (KSL)',
    countriesFr: 'Kenya (reconnue par la Constitution)',
    countriesFf: 'Keñaa (ɗemngal anndaangal e doosgal)',
    communitiesFr: 'Communautés sourdes du Kenya et d’Afrique de l’Est',
    communitiesFf: 'Renndooji muumɓe Keñaa',
    coverage: 'reference_only',
    avatarSupported: false,
    honestyNoteFr:
      'Langue référencée : l’avatar reste désactivé pour KSL jusqu’à l’intégration d’un lexique validé par des locuteurs KSL.',
    honestyNoteFf:
      'Alaa maandeeji tabitinaaɗi tawo ngam KSL.',
  },
];

/**
 * Validated kinematic sign definitions used ONLY for languages with verified starter data.
 * Each entry explicitly documents handshape, location, movement, and facial non-manual cues.
 */
export const VALIDATED_SIGNS: ValidatedSignEntry[] = [
  // === LSF (Langue des Signes Française) ===
  {
    id: 'lsf-bonjour',
    languageId: 'lsf',
    gloss: 'BONJOUR',
    frLabel: 'Bonjour',
    pulaarLabel: 'A jaaraama / Jam waali',
    keywords: ['bonjour', 'salut', 'bonsoir', 'jam waali', 'no mbadda', 'salam'],
    category: 'salutation',
    validationNoteFr: 'Signe standard LSF documenté (main plate partant du menton vers l’avant).',
    validationNoteFf: 'Maande LSF tabitinaande (junngo weertingo ummotoongo e waare yahde yeeso).',
    handshapeDescFr: 'Main droite plate, doigts serrés, paume tournée vers soi.',
    locationDescFr: 'Au niveau du menton / de la bouche.',
    movementDescFr: 'Mouvement fluide vers l’avant et légèrement vers le bas, paume vers le haut.',
    expressionDescFr: 'Sourire ouvert, regard adressé à l’interlocuteur.',
    durationMs: 1800,
    motionArrow: { x1: 132, y1: 120, x2: 162, y2: 146 },
    keyframes: [
      {
        rx: 132,
        ry: 118,
        rShape: 'open_flat',
        lx: 84,
        ly: 215,
        lShape: 'open_flat',
        headTilt: 0,
        expression: 'warm_smile',
        captionFr: '1. Placez la main droite plate près du menton.',
        captionFf: '1. Fowtu junngo ñaamo weertingo sara waare.',
      },
      {
        rx: 168,
        ry: 148,
        rShape: 'open_flat',
        lx: 84,
        ly: 215,
        lShape: 'open_flat',
        headTilt: 3,
        expression: 'warm_smile',
        captionFr: '2. Dépliez doucement la main vers l’interlocuteur avec un sourire.',
        captionFf: '2. Yaajnu junngo ngoo yeeso e moosre.',
      },
    ],
  },
  {
    id: 'lsf-merci',
    languageId: 'lsf',
    gloss: 'MERCI',
    frLabel: 'Merci',
    pulaarLabel: 'A jaaraama sanne',
    keywords: ['merci', 'jaaraama', 'on jaaraama', 'remercie', 'thanks'],
    category: 'politesse',
    validationNoteFr: 'Signe standard LSF (main plate du menton vers l’avant, geste ample et courtois).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « A jaaraama ».',
    handshapeDescFr: 'Main droite plate et détendue, doigts joints.',
    locationDescFr: 'Effleure le menton.',
    movementDescFr: 'Descend en arc doux vers l’avant en direction de la personne remerciée.',
    expressionDescFr: 'Sourire sincère et léger hochement de tête.',
    durationMs: 1800,
    motionArrow: { x1: 130, y1: 118, x2: 158, y2: 162 },
    keyframes: [
      {
        rx: 130,
        ry: 118,
        rShape: 'open_flat',
        lx: 82,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 0,
        expression: 'warm_smile',
        captionFr: '1. Les doigts de la main plate touchent le menton.',
        captionFf: '1. Peɗeeli junngo ñaamo meema waare.',
      },
      {
        rx: 160,
        ry: 165,
        rShape: 'open_flat',
        lx: 82,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 4,
        expression: 'warm_smile',
        captionFr: '2. Avancez la main en arc vers la personne avec un léger hochement de tête.',
        captionFf: '2. Yotto yeeso e junngo ngoo tawa aɗa duyyoo seeɗa.',
      },
    ],
  },
  {
    id: 'lsf-oui',
    languageId: 'lsf',
    gloss: 'OUI',
    frLabel: 'Oui',
    pulaarLabel: 'Eey',
    keywords: ['oui', 'eey', 'daccord', "d'accord", 'yes', 'ok'],
    category: 'reponse',
    validationNoteFr: 'Signe standard LSF (poing fermé mimant le hochement affirmatif).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Eey ».',
    handshapeDescFr: 'Main droite en poing fermé souple.',
    locationDescFr: 'Devant l’épaule droite, à hauteur du visage.',
    movementDescFr: 'Double bascule du poignet vers l’avant, synchronisée avec la tête.',
    expressionDescFr: 'Hochement de tête affirmatif et visage détendu.',
    durationMs: 1600,
    motionArrow: { x1: 178, y1: 132, x2: 178, y2: 154 },
    keyframes: [
      {
        rx: 178,
        ry: 132,
        rShape: 'fist',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: -2,
        expression: 'affirm',
        captionFr: '1. Levez le poing fermé à hauteur de l’épaule.',
        captionFf: '1. Ɓam junngo uddingo to tolno balawal.',
      },
      {
        rx: 178,
        ry: 150,
        rShape: 'fist',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 5,
        expression: 'affirm',
        captionFr: '2. Inclinez le poignet et la tête vers l’avant pour acquiescer.',
        captionFf: '2. Duyyu junngo ngoo e hoore maa yeeso.',
      },
      {
        rx: 178,
        ry: 134,
        rShape: 'fist',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 0,
        expression: 'affirm',
        captionFr: '3. Revenez en position neutre.',
        captionFf: '3. Rutto e darnde fuɗɗoode.',
      },
    ],
  },
  {
    id: 'lsf-non',
    languageId: 'lsf',
    gloss: 'NON',
    frLabel: 'Non',
    pulaarLabel: 'Alaa',
    keywords: ['non', 'alaa', 'pas', 'no'],
    category: 'reponse',
    validationNoteFr: 'Signe standard LSF (pincement index/majeur contre pouce ou balancement négatif).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Alaa ».',
    handshapeDescFr: 'Index et majeur tendus se refermant sur le pouce (pince).',
    locationDescFr: 'Dans l’espace neutre devant le buste droit.',
    movementDescFr: 'Pincement net accompagné d’un léger mouvement de tête gauche-droite.',
    expressionDescFr: 'Sourcils légèrement froncés, secousse négative de la tête.',
    durationMs: 1600,
    motionArrow: { x1: 168, y1: 142, x2: 192, y2: 142 },
    keyframes: [
      {
        rx: 172,
        ry: 142,
        rShape: 'pinch',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftX: -5,
        expression: 'negate',
        captionFr: '1. Main devant l’épaule, index/majeur face au pouce.',
        captionFf: '1. Junngo yeeso balawal, peɗeeli kucciti.',
      },
      {
        rx: 188,
        ry: 142,
        rShape: 'pinch',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftX: 5,
        expression: 'negate',
        captionFr: '2. Fermez la pince avec un mouvement négatif de la tête.',
        captionFf: '2. Uddu peɗeeli ɗii tawa aɗa dimmbina hoore maa.',
      },
    ],
  },
  {
    id: 'lsf-svp',
    languageId: 'lsf',
    gloss: 'S’IL VOUS PLAÎT',
    frLabel: 'S’il vous plaît',
    pulaarLabel: 'Tiiɗno',
    keywords: ['sil vous plait', "s'il vous plait", 'svp', 'tiidno', 'tiiɗno', 'please'],
    category: 'politesse',
    validationNoteFr: 'Signe standard LSF (mains jointes ou main plate au niveau de la poitrine en mouvement doux).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Tiiɗno ».',
    handshapeDescFr: 'Deux mains plates jointes devant la poitrine.',
    locationDescFr: 'Centre du buste.',
    movementDescFr: 'Léger mouvement vers l’avant et inclinaison respectueuse.',
    expressionDescFr: 'Visage doux et attentif.',
    durationMs: 1800,
    motionArrow: { x1: 130, y1: 174, x2: 130, y2: 160 },
    keyframes: [
      {
        rx: 138,
        ry: 176,
        rShape: 'open_flat',
        lx: 122,
        ly: 176,
        lShape: 'open_flat',
        headTilt: 2,
        expression: 'warm_smile',
        captionFr: '1. Rapprochez les deux mains plates devant la poitrine.',
        captionFf: '1. Kawru juuɗe ɗiɗi ɗee yeeso ɓernde.',
      },
      {
        rx: 140,
        ry: 164,
        rShape: 'open_flat',
        lx: 120,
        ly: 164,
        lShape: 'open_flat',
        headTilt: 4,
        expression: 'warm_smile',
        captionFr: '2. Effectuez un geste doux et respectueux vers l’interlocuteur.',
        captionFf: '2. Waɗ dille deeƴɗe e teddungal.',
      },
    ],
  },
  {
    id: 'lsf-aide',
    languageId: 'lsf',
    gloss: 'AIDER / AIDE',
    frLabel: 'Aide / Aider',
    pulaarLabel: 'Wallu am / Ballal',
    keywords: ['aide', 'aider', 'secours', 'wallu', 'ballal', 'help'],
    category: 'besoin',
    validationNoteFr: 'Signe standard LSF (pouce levé soutenu par la paume opposée en montant).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Ballal / Wallude ».',
    handshapeDescFr: 'Main dominante poing fermé pouce levé, posée sur la paume plate de l’autre main.',
    locationDescFr: 'Devant le buste.',
    movementDescFr: 'Les deux mains montent ensemble vers l’interlocuteur.',
    expressionDescFr: 'Regard expressif et sourcils relevés si demande d’aide.',
    durationMs: 1900,
    motionArrow: { x1: 130, y1: 194, x2: 130, y2: 158 },
    keyframes: [
      {
        rx: 134,
        ry: 192,
        rShape: 'thumb_up',
        lx: 126,
        ly: 200,
        lShape: 'open_flat',
        expression: 'urgent',
        captionFr: '1. Posez la main droite (pouce levé) sur la paume gauche.',
        captionFf: '1. Fowtu junngo ñaamo e newre nano.',
      },
      {
        rx: 134,
        ry: 156,
        rShape: 'thumb_up',
        lx: 126,
        ly: 164,
        lShape: 'open_flat',
        expression: 'urgent',
        captionFr: '2. Soulevez les deux mains ensemble vers l’avant.',
        captionFf: '2. Towtu juuɗe ɗiɗi ɗee fof yeeso.',
      },
    ],
  },
  {
    id: 'lsf-eau',
    languageId: 'lsf',
    gloss: 'EAU / BOIRE',
    frLabel: 'Eau / Boire',
    pulaarLabel: 'Ndiyam / Yarde',
    keywords: ['eau', 'boire', 'soif', 'ndiyam', 'ndiyan', 'yarde', 'water'],
    category: 'besoin',
    validationNoteFr: 'Signe standard LSF (main en C portée vers la bouche comme un verre).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Ndiyam / Yarde ».',
    handshapeDescFr: 'Main droite courbée en C (comme tenant un verre).',
    locationDescFr: 'Devant la bouche.',
    movementDescFr: 'Inclinez doucement la main vers la bouche.',
    expressionDescFr: 'Visage naturel, bouche légèrement entrouverte.',
    durationMs: 1800,
    motionArrow: { x1: 162, y1: 154, x2: 136, y2: 118 },
    keyframes: [
      {
        rx: 162,
        ry: 156,
        rShape: 'cupped',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'neutral',
        captionFr: '1. Formez un C avec la main droite devant vous.',
        captionFf: '1. Taggu junngo ñaamo no jogii koppo.',
      },
      {
        rx: 136,
        ry: 118,
        rShape: 'cupped',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headTilt: -4,
        expression: 'neutral',
        captionFr: '2. Portez la main courbée vers la bouche.',
        captionFf: '2. Yaar junngo ngoo to hunuko.',
      },
    ],
  },
  {
    id: 'lsf-comprendre',
    languageId: 'lsf',
    gloss: 'COMPRENDRE',
    frLabel: 'Comprendre',
    pulaarLabel: 'Faamde',
    keywords: ['comprendre', 'compris', 'comprends', 'faam', 'faami', 'faamde', 'understand'],
    category: 'reponse',
    validationNoteFr: 'Signe standard LSF (main portée à la tempe qui se ferme/s’ouvre nettement).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Faamde ».',
    handshapeDescFr: 'Main droite près de la tempe droite (doigts qui se rassemblent).',
    locationDescFr: 'Tempe droite.',
    movementDescFr: 'Mouvement bref au niveau de la tempe accompagné d’un acquiescement.',
    expressionDescFr: 'Regard éclairé, léger hochement affirmatif.',
    durationMs: 1800,
    motionArrow: { x1: 166, y1: 86, x2: 156, y2: 80 },
    keyframes: [
      {
        rx: 166,
        ry: 90,
        rShape: 'open_spread',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'neutral',
        captionFr: '1. Main ouverte près de la tempe droite.',
        captionFf: '1. Junngo udditiingo sara hoore ñaamo.',
      },
      {
        rx: 154,
        ry: 82,
        rShape: 'pinch',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 3,
        expression: 'affirm',
        captionFr: '2. Refermez la main près de la tempe avec un regard affirmatif.',
        captionFf: '2. Uddu junngo ngoo sara hoore tawa aɗa duyyoo.',
      },
    ],
  },
  {
    id: 'lsf-famille',
    languageId: 'lsf',
    gloss: 'FAMILLE',
    frLabel: 'Famille',
    pulaarLabel: 'Galle / Ɓesngu',
    keywords: ['famille', 'galle', 'besngu', 'ɓesngu', 'family'],
    category: 'famille',
    validationNoteFr: 'Signe standard LSF (deux mains formant un cercle rassembleur devant le buste).',
    validationNoteFf: 'Maande LSF tabitinaande ngam « Galle / Ɓesngu ».',
    handshapeDescFr: 'Les deux mains en pince/F formant un cercle.',
    locationDescFr: 'Devant le buste.',
    movementDescFr: 'Les deux mains partent proches devant soi et tracent un cercle qui se rejoint.',
    expressionDescFr: 'Expression chaleureuse et bienveillante.',
    durationMs: 2000,
    motionArrow: { x1: 108, y1: 168, x2: 152, y2: 168 },
    keyframes: [
      {
        rx: 140,
        ry: 164,
        rShape: 'pinch',
        lx: 120,
        ly: 164,
        lShape: 'pinch',
        expression: 'warm_smile',
        captionFr: '1. Mains rapprochées devant soi.',
        captionFf: '1. Juuɗe ɗiɗi ɗee ina ɓadtii yeeso.',
      },
      {
        rx: 174,
        ry: 174,
        rShape: 'pinch',
        lx: 86,
        ly: 174,
        lShape: 'pinch',
        expression: 'warm_smile',
        captionFr: '2. Écartez les mains en arc pour former le cercle familial.',
        captionFf: '2. Yaajnu juuɗe ɗee ngam waɗde taarde galle.',
      },
      {
        rx: 138,
        ry: 188,
        rShape: 'pinch',
        lx: 122,
        ly: 188,
        lShape: 'pinch',
        expression: 'warm_smile',
        captionFr: '3. Rejoignez les mains pour clore le cercle.',
        captionFf: '3. Kawrit juuɗe ɗee ngam timminde taarde ndee.',
      },
    ],
  },

  // === LSS (Langue des Signes Sénégalaise — sous-ensemble communautaire de base) ===
  {
    id: 'lss-bonjour',
    languageId: 'lss',
    gloss: 'SALUTATION (LSS)',
    frLabel: 'Bonjour / Paix (LSS)',
    pulaarLabel: 'Jam waali / No mbadda',
    keywords: ['bonjour', 'salut', 'jam', 'jam waali', 'no mbadda', 'salam'],
    category: 'salutation',
    validationNoteFr:
      'Signe de salutation courant observé au Sénégal (salut ouvert du front vers l’avant) — validation communautaire locale encouragée.',
    validationNoteFf:
      'Maande calminaali huutorteende e Senegaal — tabitingol renndo ngoo ina wasiyaa.',
    handshapeDescFr: 'Main droite ouverte et plate.',
    locationDescFr: 'Part du côté du front.',
    movementDescFr: 'Déploiement franc vers l’avant en signe de salutation.',
    expressionDescFr: 'Sourire chaleureux et contact visuel direct.',
    durationMs: 1800,
    motionArrow: { x1: 152, y1: 88, x2: 186, y2: 118 },
    keyframes: [
      {
        rx: 152,
        ry: 88,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'warm_smile',
        captionFr: '1. Main droite plate près du front.',
        captionFf: '1. Junngo ñaamo weertingo sara tiinde.',
      },
      {
        rx: 186,
        ry: 120,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headTilt: 3,
        expression: 'warm_smile',
        captionFr: '2. Déployez la main vers l’interlocuteur avec un sourire.',
        captionFf: '2. Yaajnu junngo ngoo yeeso e moosre.',
      },
    ],
  },
  {
    id: 'lss-merci',
    languageId: 'lss',
    gloss: 'MERCI (LSS)',
    frLabel: 'Merci (LSS)',
    pulaarLabel: 'A jaaraama',
    keywords: ['merci', 'jaaraama', 'remercie', 'thanks'],
    category: 'politesse',
    validationNoteFr:
      'Signe de remerciement courant au Sénégal (main plate du menton vers l’avant).',
    validationNoteFf: 'Maande « A jaaraama » huutorteende e Senegaal.',
    handshapeDescFr: 'Main droite plate, doigts joints.',
    locationDescFr: 'Menton.',
    movementDescFr: 'Avance doucement vers la personne remerciée.',
    expressionDescFr: 'Sourire reconnaissant.',
    durationMs: 1800,
    motionArrow: { x1: 130, y1: 118, x2: 162, y2: 156 },
    keyframes: [
      {
        rx: 130,
        ry: 118,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'warm_smile',
        captionFr: '1. Main plate posée près du menton.',
        captionFf: '1. Junngo weertingo sara waare.',
      },
      {
        rx: 162,
        ry: 158,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 3,
        expression: 'warm_smile',
        captionFr: '2. Avancez la main vers l’avant en signe de gratitude.',
        captionFf: '2. Yaar junngo ngoo yeeso ngam yettude.',
      },
    ],
  },
  {
    id: 'lss-aide',
    languageId: 'lss',
    gloss: 'AIDER (LSS)',
    frLabel: 'Aide / Aider (LSS)',
    pulaarLabel: 'Wallu am / Ballal',
    keywords: ['aide', 'aider', 'wallu', 'ballal', 'secours', 'help'],
    category: 'besoin',
    validationNoteFr:
      'Signe d’entraide courant en Afrique de l’Ouest francophone (main dominante soutenue par la paume opposée).',
    validationNoteFf: 'Maande ballal huutorteende e Afrik Hirnaange.',
    handshapeDescFr: 'Poing droit (pouce levé) soutenu sur la paume gauche.',
    locationDescFr: 'Devant le buste.',
    movementDescFr: 'Élévation coordonnée des deux mains.',
    expressionDescFr: 'Regard attentif.',
    durationMs: 1850,
    motionArrow: { x1: 130, y1: 194, x2: 130, y2: 158 },
    keyframes: [
      {
        rx: 134,
        ry: 192,
        rShape: 'thumb_up',
        lx: 126,
        ly: 200,
        lShape: 'open_flat',
        expression: 'urgent',
        captionFr: '1. Main droite posée sur la paume gauche.',
        captionFf: '1. Junngo ñaamo dow newre nano.',
      },
      {
        rx: 134,
        ry: 156,
        rShape: 'thumb_up',
        lx: 126,
        ly: 164,
        lShape: 'open_flat',
        expression: 'urgent',
        captionFr: '2. Levez les deux mains ensemble.',
        captionFf: '2. Towtu juuɗe ɗiɗi ɗee fof.',
      },
    ],
  },

  // === LSG (Guinée — sous-ensemble communautaire) ===
  {
    id: 'lsg-bonjour',
    languageId: 'lsg',
    gloss: 'BONJOUR (LSG)',
    frLabel: 'Bonjour (Guinée)',
    pulaarLabel: 'No marsuɗaa / Jam tun',
    keywords: ['bonjour', 'salut', 'marsudaa', 'no marsuɗaa', 'jam tun'],
    category: 'salutation',
    validationNoteFr:
      'Salutation de base utilisée dans les centres sourds de Guinée — à confirmer selon les usages locaux.',
    validationNoteFf: 'Calminaali kuutorteeɗi e duɗe muumɓe Gine.',
    handshapeDescFr: 'Main droite plate au menton se déployant vers l’avant.',
    locationDescFr: 'Menton vers espace neutre.',
    movementDescFr: 'Mouvement ouvert et accueillant vers l’avant.',
    expressionDescFr: 'Sourire chaleureux.',
    durationMs: 1800,
    motionArrow: { x1: 132, y1: 120, x2: 164, y2: 148 },
    keyframes: [
      {
        rx: 132,
        ry: 118,
        rShape: 'open_flat',
        lx: 84,
        ly: 215,
        lShape: 'open_flat',
        expression: 'warm_smile',
        captionFr: '1. Main droite plate au menton.',
        captionFf: '1. Junngo ñaamo sara waare.',
      },
      {
        rx: 166,
        ry: 148,
        rShape: 'open_flat',
        lx: 84,
        ly: 215,
        lShape: 'open_flat',
        headTilt: 3,
        expression: 'warm_smile',
        captionFr: '2. Dépliez la main vers l’interlocuteur.',
        captionFf: '2. Yaajnu junngo ngoo yeeso.',
      },
    ],
  },
  {
    id: 'lsg-merci',
    languageId: 'lsg',
    gloss: 'MERCI (LSG)',
    frLabel: 'Merci (Guinée)',
    pulaarLabel: 'On jaaraama buy',
    keywords: ['merci', 'jaaraama', 'on jaaraama buy'],
    category: 'politesse',
    validationNoteFr: 'Remerciement de base documenté en Guinée.',
    validationNoteFf: 'Maande « On jaaraama buy » e Gine.',
    handshapeDescFr: 'Main droite plate.',
    locationDescFr: 'Menton.',
    movementDescFr: 'Arc doux vers l’avant.',
    expressionDescFr: 'Sourire et léger hochement.',
    durationMs: 1800,
    motionArrow: { x1: 130, y1: 118, x2: 160, y2: 160 },
    keyframes: [
      {
        rx: 130,
        ry: 118,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'warm_smile',
        captionFr: '1. Doigts plats au menton.',
        captionFf: '1. Peɗeeli to waare.',
      },
      {
        rx: 160,
        ry: 162,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headShiftY: 4,
        expression: 'warm_smile',
        captionFr: '2. Mouvement ouvert vers l’avant.',
        captionFf: '2. Yaar junngo yeeso.',
      },
    ],
  },

  // === LSM (Mali — sous-ensemble communautaire) ===
  {
    id: 'lsm-bonjour',
    languageId: 'lsm',
    gloss: 'SALUTATION (LaSiMa)',
    frLabel: 'Bonjour (Mali)',
    pulaarLabel: 'Jam waali / A jaaraama',
    keywords: ['bonjour', 'salut', 'jam waali', 'salam'],
    category: 'salutation',
    validationNoteFr:
      'Salutation de base documentée en milieu scolaire malien — distincte de certaines variantes endogènes de Bamako.',
    validationNoteFf: 'Calminaali kuutorteeɗi e duɗe Mali.',
    handshapeDescFr: 'Main droite ouverte partant près du front.',
    locationDescFr: 'Front vers l’avant.',
    movementDescFr: 'Salutation ouverte vers l’avant.',
    expressionDescFr: 'Sourire franc.',
    durationMs: 1800,
    motionArrow: { x1: 152, y1: 88, x2: 184, y2: 118 },
    keyframes: [
      {
        rx: 152,
        ry: 88,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'warm_smile',
        captionFr: '1. Main ouverte près du front.',
        captionFf: '1. Junngo udditiingo sara tiinde.',
      },
      {
        rx: 184,
        ry: 118,
        rShape: 'open_flat',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headTilt: 3,
        expression: 'warm_smile',
        captionFr: '2. Avancez la main vers la personne saluée.',
        captionFf: '2. Yaar junngo ngoo yeeso.',
      },
    ],
  },
  {
    id: 'lsm-eau',
    languageId: 'lsm',
    gloss: 'EAU / BOIRE (Mali)',
    frLabel: 'Eau / Boire (Mali)',
    pulaarLabel: 'Ndiyam / Yarde',
    keywords: ['eau', 'boire', 'ndiyam', 'yarde', 'soif'],
    category: 'besoin',
    validationNoteFr: 'Geste iconique documenté pour boire / demander de l’eau.',
    validationNoteFf: 'Maande yarde ndiyam.',
    handshapeDescFr: 'Main en C portée vers la bouche.',
    locationDescFr: 'Devant la bouche.',
    movementDescFr: 'Inclinaison douce vers la bouche.',
    expressionDescFr: 'Expression neutre et claire.',
    durationMs: 1800,
    motionArrow: { x1: 162, y1: 154, x2: 136, y2: 118 },
    keyframes: [
      {
        rx: 162,
        ry: 156,
        rShape: 'cupped',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        expression: 'neutral',
        captionFr: '1. Main en forme de tasse devant le buste.',
        captionFf: '1. Junngo no jogii koppo.',
      },
      {
        rx: 136,
        ry: 118,
        rShape: 'cupped',
        lx: 84,
        ly: 216,
        lShape: 'open_flat',
        headTilt: -4,
        expression: 'neutral',
        captionFr: '2. Portez doucement la main vers la bouche.',
        captionFf: '2. Yaar junngo ngoo to hunuko.',
      },
    ],
  },
];

export const QUICK_COMMUNICATION_CARDS: {
  id: string;
  fr: string;
  ff: string;
}[] = [
  { id: 'aac-hello', fr: 'Bonjour, je suis sourd(e) ou malentendant(e).', ff: 'A jaaraama, mi nanataa no feewi walla miɗo huutoroo maale junngo.' },
  { id: 'aac-write', fr: 'Pouvez-vous écrire ou parler lentement face à moi ?', ff: 'Aɗa waawi winndude walla haalde seeɗa-seeɗa yeeso am ?' },
  { id: 'aac-help', fr: 'J’ai besoin d’aide, s’il vous plaît.', ff: 'Miɗo haajii ballal, tiiɗno.' },
  { id: 'aac-understand', fr: 'Je comprends, merci beaucoup.', ff: 'Mi faamii, a jaaraama sanne.' },
  { id: 'aac-repeat', fr: 'Je n’ai pas compris, pouvez-vous répéter ?', ff: 'Mi faamaani, aɗa waawi ruttude ?' },
  { id: 'aac-water', fr: 'Je voudrais de l’eau, s’il vous plaît.', ff: 'Miɗo yiɗi ndiyam, tiiɗno.' },
];

function normalizeToken(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.,!?;:«»"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface HonestSignMatchResult {
  languageSupported: boolean;
  matchedSigns: ValidatedSignEntry[];
  unmatchedWords: string[];
}

/**
 * Matches user text STRICTLY against validated signs for the selected sign language.
 * Never fabricates signs or falls back silently to another country's sign language.
 */
export function matchValidatedSigns(
  rawText: string,
  languageId: SignLanguageId
): HonestSignMatchResult {
  const profile = SIGN_LANGUAGES.find((l) => l.id === languageId);
  if (!profile || !profile.avatarSupported) {
    return {
      languageSupported: false,
      matchedSigns: [],
      unmatchedWords: rawText.trim() ? rawText.trim().split(/\s+/) : [],
    };
  }

  const langSigns = VALIDATED_SIGNS.filter((s) => s.languageId === languageId);
  const normalized = normalizeToken(rawText);
  if (!normalized) {
    return { languageSupported: true, matchedSigns: [], unmatchedWords: [] };
  }

  const words = normalized.split(' ').filter(Boolean);
  const matchedSigns: ValidatedSignEntry[] = [];
  const unmatchedWords: string[] = [];

  let i = 0;
  while (i < words.length) {
    let found: ValidatedSignEntry | undefined;
    let consumed = 1;

    // Try 3-word, 2-word, then 1-word phrases against validated keywords
    for (const span of [3, 2, 1]) {
      if (i + span > words.length) continue;
      const candidate = words.slice(i, i + span).join(' ');
      const hit = langSigns.find((sign) =>
        sign.keywords.some((kw) => normalizeToken(kw) === candidate)
      );
      if (hit) {
        found = hit;
        consumed = span;
        break;
      }
    }

    if (found) {
      matchedSigns.push(found);
      i += consumed;
    } else {
      unmatchedWords.push(words[i]);
      i += 1;
    }
  }

  return {
    languageSupported: true,
    matchedSigns,
    unmatchedWords,
  };
}
