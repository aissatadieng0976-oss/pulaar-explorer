// PULAAR — Handicap, communication, autonomie et éveil sensoriel
// 100% local, offline-capable, zero AI quota consumption, zero medical/cure claims.

export interface AacQuickReply {
  id: string;
  symbol: string;
  labelFr: string;
  labelFf: string;
  labelEn: string;
  spokenFr: string;
  tone: 'emerald' | 'gold' | 'neutral' | 'amber';
}

export interface AacPictogram {
  id: string;
  category:
    | 'besoins'
    | 'envies'
    | 'emotions'
    | 'douleurs'
    | 'sensations'
    | 'personnes'
    | 'lieux'
    | 'objets'
    | 'aliments'
    | 'activites'
    | 'social'
    | 'evenements'
    | 'protection';
  symbol: string;
  labelFr: string;
  labelFf: string;
  spokenFr: string;
}

export interface EmotionOption {
  id: string;
  symbol: string;
  labelFr: string;
  labelFf: string;
  starterFr: string;
  group: 'ressenti' | 'besoin' | 'choix';
}

export interface DailyAutonomyScenario {
  id: string;
  titleFr: string;
  titleFf: string;
  symbol: string;
  contextFr: string;
  phrasesFr: string[];
  prepStepsFr: string[];
}

export interface RealWorldSensoryActivity {
  id: string;
  sense: 'odorat' | 'gout' | 'toucher_reel' | 'autres';
  titleFr: string;
  summaryFr: string;
  stepsFr: string[];
  cautionFr: string;
}

export interface CognitiveLogicItem {
  id: string;
  level: 'doux' | 'intermediaire' | 'approfondi';
  promptFr: string;
  options: string[];
  correctIndex: number;
  explanationFr: string;
}

export interface CommunicationPassportData {
  quiJeSuis: string;
  commentJeCommunique: string;
  ceQueJeRessens: string;
  ceQueJAime: string;
  ceQuiMeDerange: string;
  mesCapacites: string;
  mesPassions: string;
  mesBesoins: string;
  mesSensibilites: string;
  mesDifficultes: string;
  mesReves: string;
  commentMAccompagner: string;
  commentRespecterMonAutonomie: string;
  updatedAt?: string;
}

export const EMPTY_COMMUNICATION_PASSPORT: CommunicationPassportData = {
  quiJeSuis: '',
  commentJeCommunique: '',
  ceQueJeRessens: '',
  ceQueJAime: '',
  ceQuiMeDerange: '',
  mesCapacites: '',
  mesPassions: '',
  mesBesoins: '',
  mesSensibilites: '',
  mesDifficultes: '',
  mesReves: '',
  commentMAccompagner: '',
  commentRespecterMonAutonomie: '',
};

export const PASSPORT_FIELDS: Array<{
  key: keyof Omit<CommunicationPassportData, 'updatedAt'>;
  labelFr: string;
  placeholderFr: string;
}> = [
  {
    key: 'quiJeSuis',
    labelFr: 'Qui je suis',
    placeholderFr: 'Mon prénom, mes langues, ce que je souhaite présenter de moi…',
  },
  {
    key: 'commentJeCommunique',
    labelFr: 'Comment je communique',
    placeholderFr: 'Par la parole, l’écrit, les pictogrammes, les gestes, un clavier, la synthèse vocale…',
  },
  {
    key: 'ceQueJeRessens',
    labelFr: 'Ce que je ressens souvent ou comment repérer mon état',
    placeholderFr: 'Ce que j’exprime quand je suis à l’aise, fatigué ou stressé…',
  },
  {
    key: 'ceQueJAime',
    labelFr: 'Ce que j’aime',
    placeholderFr: 'Mes sujets favoris, ambiances apaisantes, activités, personnes…',
  },
  {
    key: 'ceQuiMeDerange',
    labelFr: 'Ce qui me dérange ou me met en difficulté',
    placeholderFr: 'Bruits forts, lumières vives, précipitation, interruptions, contact soudain…',
  },
  {
    key: 'mesCapacites',
    labelFr: 'Mes capacités et mes forces',
    placeholderFr: 'Ce que je sais faire seul, mes talents, mon sens de l’observation…',
  },
  {
    key: 'mesPassions',
    labelFr: 'Mes passions et centres d’intérêt',
    placeholderFr: 'Musique, langues, nature, histoire, artisanat, lecture, cuisine…',
  },
  {
    key: 'mesBesoins',
    labelFr: 'Mes besoins essentiels au quotidien',
    placeholderFr: 'Temps de réponse, pauses régulières, phrases courtes, grand texte…',
  },
  {
    key: 'mesSensibilites',
    labelFr: 'Mes sensibilités sensorielles',
    placeholderFr: 'Vue, ouïe, toucher, odeurs, textures alimentaires, température…',
  },
  {
    key: 'mesDifficultes',
    labelFr: 'Mes difficultés éventuelles (sans obligation de diagnostic)',
    placeholderFr: 'Ce qui demande plus d’effort ou d’adaptation selon les moments…',
  },
  {
    key: 'mesReves',
    labelFr: 'Mes rêves et projets',
    placeholderFr: 'Ce que j’ai envie d’apprendre, de créer, de vivre ou de partager…',
  },
  {
    key: 'commentMAccompagner',
    labelFr: 'Comment bien m’accompagner',
    placeholderFr: 'Parler calmement, me prévenir avant un changement, me laisser le temps de répondre…',
  },
  {
    key: 'commentRespecterMonAutonomie',
    labelFr: 'Comment respecter mon autonomie et mes choix',
    placeholderFr: 'Toujours me demander mon accord avant d’agir à ma place, m’adresser la parole directement…',
  },
];

export const AAC_QUICK_REPLIES: AacQuickReply[] = [
  {
    id: 'yes',
    symbol: '✓',
    labelFr: 'Oui',
    labelFf: 'Eey',
    labelEn: 'Yes',
    spokenFr: 'Oui.',
    tone: 'emerald',
  },
  {
    id: 'no',
    symbol: '✕',
    labelFr: 'Non',
    labelFf: 'Alaa',
    labelEn: 'No',
    spokenFr: 'Non.',
    tone: 'amber',
  },
  {
    id: 'maybe',
    symbol: '?',
    labelFr: 'Peut-être',
    labelFf: 'Ina gasa',
    labelEn: 'Maybe',
    spokenFr: 'Peut-être.',
    tone: 'gold',
  },
  {
    id: 'dont_know',
    symbol: '…',
    labelFr: 'Je ne sais pas',
    labelFf: 'Mi anndaa',
    labelEn: 'I don’t know',
    spokenFr: 'Je ne sais pas.',
    tone: 'neutral',
  },
  {
    id: 'let_me_think',
    symbol: '⏳',
    labelFr: 'Laissez-moi réfléchir',
    labelFf: 'Woppu mi miijo',
    labelEn: 'Let me think',
    spokenFr: 'Laissez-moi un moment pour réfléchir, s’il vous plaît.',
    tone: 'neutral',
  },
];

export const AAC_CATEGORIES: Array<{
  id: AacPictogram['category'];
  labelFr: string;
  labelFf: string;
  symbol: string;
}> = [
  { id: 'besoins', labelFr: 'Besoins', labelFf: 'Haajuuji', symbol: '💧' },
  { id: 'envies', labelFr: 'Envies', labelFf: 'Yiddeeji', symbol: '✨' },
  { id: 'emotions', labelFr: 'Émotions', labelFf: 'Ɓernde', symbol: '💛' },
  { id: 'douleurs', labelFr: 'Douleurs', labelFf: 'Muuseeki', symbol: '🩹' },
  { id: 'sensations', labelFr: 'Sensations corporelles', labelFf: 'Ɓanndu', symbol: '🌬️' },
  { id: 'personnes', labelFr: 'Personnes', labelFf: 'Yimɓe', symbol: '🤝' },
  { id: 'lieux', labelFr: 'Lieux', labelFf: 'Nokkuuji', symbol: '🏠' },
  { id: 'objets', labelFr: 'Objets', labelFf: 'Geɗe', symbol: '🎒' },
  { id: 'aliments', labelFr: 'Aliments', labelFf: 'Ñaamduuji', symbol: '🍽️' },
  { id: 'activites', labelFr: 'Activités', labelFf: 'Golle', symbol: '🎨' },
  { id: 'social', labelFr: 'Situations sociales', labelFf: 'Yeewtere', symbol: '👋' },
  { id: 'evenements', labelFr: 'Événements quotidiens', labelFf: 'Waktu', symbol: '🗓️' },
  { id: 'protection', labelFr: 'Protection & Aide', labelFf: 'Kisal & Ballal', symbol: '🛡️' },
];

export const AAC_PICTOGRAMS: AacPictogram[] = [
  // 1. Besoins
  { id: 'eau', category: 'besoins', symbol: '💧', labelFr: 'Boire de l’eau', labelFf: 'Yarde ndiyam', spokenFr: 'J’ai besoin de boire de l’eau.' },
  { id: 'manger', category: 'besoins', symbol: '🍽️', labelFr: 'Manger', labelFf: 'Ñaamde', spokenFr: 'J’ai faim, je souhaite manger.' },
  { id: 'toilettes', category: 'besoins', symbol: '🚻', labelFr: 'Toilettes', labelFf: 'Suudu ndiyam', spokenFr: 'J’ai besoin d’aller aux toilettes.' },
  { id: 'repos', category: 'besoins', symbol: '🛋️', labelFr: 'Me reposer', labelFf: 'Fooftaade', spokenFr: 'J’ai besoin de me reposer.' },
  { id: 'calme', category: 'besoins', symbol: '🌿', labelFr: 'Besoin de calme', labelFf: 'Haaɗe deeƴre', spokenFr: 'J’ai besoin de calme.' },
  { id: 'aide', category: 'besoins', symbol: '🤝', labelFr: 'J’ai besoin d’aide', labelFf: 'Miɗo haani ballal', spokenFr: 'J’ai besoin d’aide, s’il vous plaît.' },
  { id: 'medicament', category: 'besoins', symbol: '💊', labelFr: 'Mon médicament', labelFf: 'Lekki am', spokenFr: 'J’ai besoin de prendre mon médicament.' },
  { id: 'asseoir', category: 'besoins', symbol: '🪑', labelFr: 'M’asseoir', labelFf: 'Jooɗaade', spokenFr: 'J’ai besoin de m’asseoir.' },

  // 2. Envies
  { id: 'sortir_air', category: 'envies', symbol: '🌳', labelFr: 'Prendre l’air', labelFf: 'Yaltude seeɗa', spokenFr: 'J’ai envie de sortir prendre l’air.' },
  { id: 'ecouter_musique', category: 'envies', symbol: '🎶', labelFr: 'Écouter de la musique', labelFf: 'Heɗaade gaaci', spokenFr: 'J’ai envie d’écouter de la musique douce.' },
  { id: 'lire_envie', category: 'envies', symbol: '📖', labelFr: 'Lire ou regarder', labelFf: 'Janngude', spokenFr: 'J’ai envie de lire ou de regarder des images.' },
  { id: 'discuter', category: 'envies', symbol: '💬', labelFr: 'Échanger tranquillement', labelFf: 'Yeewtude', spokenFr: 'J’ai envie d’échanger tranquillement avec toi.' },
  { id: 'seul_envie', category: 'envies', symbol: '🕊️', labelFr: 'Rester seul', labelFf: 'Heɗɗaade mi gooto', spokenFr: 'J’ai envie de rester seul un moment.' },
  { id: 'rentrer_envie', category: 'envies', symbol: '🏠', labelFr: 'Rentrer chez moi', labelFf: 'Hootde galle', spokenFr: 'J’ai envie de rentrer chez moi.' },
  { id: 'choisir_autre', category: 'envies', symbol: '🔄', labelFr: 'Faire autre chose', labelFf: 'Waɗde goɗɗum', spokenFr: 'J’ai envie de faire autre chose.' },
  { id: 'partager_temps', category: 'envies', symbol: '☕', labelFr: 'Partager un moment', labelFf: 'Renndude waktu', spokenFr: 'J’ai envie de partager un moment calme ensemble.' },

  // 3. Émotions
  { id: 'emo_joie', category: 'emotions', symbol: '😊', labelFr: 'Je suis content', labelFf: 'Miɗo weltii', spokenFr: 'Je me sens content et apaisé.' },
  { id: 'emo_triste', category: 'emotions', symbol: '😢', labelFr: 'Je suis triste', labelFf: 'Miɗo sunii', spokenFr: 'Je me sens triste.' },
  { id: 'emo_peur', category: 'emotions', symbol: '😨', labelFr: 'J’ai peur', labelFf: 'Miɗo hula', spokenFr: 'J’ai peur et j’ai besoin d’être rassuré.' },
  { id: 'emo_colere', category: 'emotions', symbol: '😠', labelFr: 'Je suis en colère', labelFf: 'Miɗo tikkii', spokenFr: 'Je suis en colère.' },
  { id: 'emo_anxiete', category: 'emotions', symbol: '🌧️', labelFr: 'Je suis anxieux', labelFf: 'Hakkille ina diwa', spokenFr: 'Je ressens de l’anxiété en ce moment.' },
  { id: 'emo_frustre', category: 'emotions', symbol: '😣', labelFr: 'Je suis frustré', labelFf: 'Miɗo tampii', spokenFr: 'Je ressens de la frustration.' },
  { id: 'emo_seul', category: 'emotions', symbol: '🌙', labelFr: 'Je me sens seul', labelFf: 'Miɗo gooto', spokenFr: 'Je me sens seul.' },
  { id: 'emo_bien', category: 'emotions', symbol: '💚', labelFr: 'Je me sens bien', labelFf: 'Miɗo e jam', spokenFr: 'Je me sens bien maintenant.' },

  // 4. Douleurs
  { id: 'mal_partout', category: 'douleurs', symbol: '🩹', labelFr: 'J’ai mal', labelFf: 'Miɗo muusaa', spokenFr: 'J’ai mal quelque part.' },
  { id: 'mal_tete', category: 'douleurs', symbol: '🧠', labelFr: 'Mal à la tête', labelFf: 'Hoore ina muusa', spokenFr: 'J’ai mal à la tête.' },
  { id: 'mal_ventre', category: 'douleurs', symbol: '🫧', labelFr: 'Mal au ventre', labelFf: 'Reedu ina muusa', spokenFr: 'J’ai mal au ventre.' },
  { id: 'mal_dos', category: 'douleurs', symbol: '🦴', labelFr: 'Mal au dos', labelFf: 'Ɓaawo ina muusa', spokenFr: 'J’ai mal au dos.' },
  { id: 'mal_poitrine', category: 'douleurs', symbol: '❤️‍🩹', labelFr: 'Gêne à la poitrine', labelFf: 'Ɓeccal ina muusa', spokenFr: 'J’ai une douleur ou une gêne à la poitrine.' },
  { id: 'mal_gorge', category: 'douleurs', symbol: '🧣', labelFr: 'Mal à la gorge', labelFf: 'Daande ina muusa', spokenFr: 'J’ai mal à la gorge.' },
  { id: 'mal_dent', category: 'douleurs', symbol: '🦷', labelFr: 'Mal aux dents', labelFf: 'Ñiire ina muusa', spokenFr: 'J’ai mal aux dents.' },
  { id: 'voir_medecin', category: 'douleurs', symbol: '🩺', labelFr: 'Voir un médecin', labelFf: 'Yiyde cafroowo', spokenFr: 'Je souhaite consulter un médecin.' },

  // 5. Sensations corporelles
  { id: 'sens_bruit', category: 'sensations', symbol: '🔇', labelFr: 'Trop de bruit', labelFf: 'Dille ina keewi', spokenFr: 'Il y a trop de bruit pour moi.' },
  { id: 'sens_lumiere', category: 'sensations', symbol: '🕶️', labelFr: 'Trop de lumière', labelFf: 'Annoore ina tiiɗi', spokenFr: 'Il y a trop de lumière pour moi.' },
  { id: 'sens_froid', category: 'sensations', symbol: '❄️', labelFr: 'J’ai froid', labelFf: 'Miɗo jaangaa', spokenFr: 'J’ai froid.' },
  { id: 'sens_chaud', category: 'sensations', symbol: '☀️', labelFr: 'J’ai chaud', labelFf: 'Miɗo wulaa', spokenFr: 'J’ai chaud.' },
  { id: 'sens_fatigue', category: 'sensations', symbol: '😴', labelFr: 'Très fatigué', labelFf: 'Miɗo tampii sanne', spokenFr: 'Je suis très fatigué.' },
  { id: 'sens_vertige', category: 'sensations', symbol: '💫', labelFr: 'Tête qui tourne', labelFf: 'Hoore ina yirloo', spokenFr: 'J’ai la tête qui tourne, j’ai besoin de m’asseoir.' },
  { id: 'sens_respirer', category: 'sensations', symbol: '🌬️', labelFr: 'Difficulté à respirer', labelFf: 'Foofaango tiiɗngo', spokenFr: 'J’ai du mal à respirer, aidez-moi.' },
  { id: 'sens_surcharge', category: 'sensations', symbol: '🌊', labelFr: 'Surcharge sensorielle', labelFf: 'Hakkille ina heewi', spokenFr: 'Je suis en surcharge sensorielle, j’ai besoin de calme tout de suite.' },

  // 6. Personnes
  { id: 'famille', category: 'personnes', symbol: '👨‍👩‍👧', labelFr: 'Ma famille', labelFf: 'Galle am', spokenFr: 'Je souhaite contacter ma famille.' },
  { id: 'proche', category: 'personnes', symbol: '💛', labelFr: 'Personne de confiance', labelFf: 'Neɗɗo hoolaaɗo', spokenFr: 'Je souhaite parler à ma personne de confiance.' },
  { id: 'ami', category: 'personnes', symbol: '🤗', labelFr: 'Un ami / proche', labelFf: 'Sehil am', spokenFr: 'Je souhaite voir ou appeler un ami.' },
  { id: 'soignant', category: 'personnes', symbol: '🩺', labelFr: 'Médecin / soignant', labelFf: 'Cafroowo', spokenFr: 'J’ai besoin de parler à un professionnel de santé.' },
  { id: 'accompagnant', category: 'personnes', symbol: '🧭', labelFr: 'Mon accompagnant', labelFf: 'Balloowo am', spokenFr: 'J’ai besoin de mon accompagnant.' },
  { id: 'ensemble', category: 'personnes', symbol: '🤲', labelFr: 'Restez avec moi', labelFf: 'Heɗɗo e am', spokenFr: 'Restez avec moi, s’il vous plaît.' },
  { id: 'moi_seul', category: 'personnes', symbol: '🙋', labelFr: 'Je veux essayer seul', labelFf: 'Miɗo yiɗi waɗde gooto', spokenFr: 'Je veux essayer de le faire moi-même d’abord.' },
  { id: 'interprete', category: 'personnes', symbol: '🤟', labelFr: 'Interprète / aide visuelle', labelFf: 'Firoowo', spokenFr: 'J’ai besoin d’un interprète ou d’un support écrit.' },

  // 7. Lieux
  { id: 'maison', category: 'lieux', symbol: '🏠', labelFr: 'La maison', labelFf: 'Galle', spokenFr: 'Je souhaite aller à la maison.' },
  { id: 'chambre', category: 'lieux', symbol: '🛏️', labelFr: 'Ma chambre', labelFf: 'Suudu am', spokenFr: 'Je souhaite aller dans ma chambre au calme.' },
  { id: 'exterieur', category: 'lieux', symbol: '🌿', labelFr: 'Jardin / Dehors', labelFf: 'Boowal', spokenFr: 'Je souhaite aller dehors dans un endroit calme.' },
  { id: 'hopital', category: 'lieux', symbol: '🏥', labelFr: 'Hôpital / Clinique', labelFf: 'Opitaal', spokenFr: 'Nous devons aller à l’hôpital ou à la clinique.' },
  { id: 'pharmacie', category: 'lieux', symbol: '💊', labelFr: 'Pharmacie', labelFf: 'Farmasi', spokenFr: 'Je dois passer à la pharmacie.' },
  { id: 'magasin', category: 'lieux', symbol: '🛍️', labelFr: 'Commerce / Marché', labelFf: 'Luumo', spokenFr: 'Je vais au commerce ou au marché.' },
  { id: 'transport', category: 'lieux', symbol: '🚌', labelFr: 'Transports', labelFf: 'Yah-ngartaa', spokenFr: 'Je dois prendre les transports.' },
  { id: 'travail_lieu', category: 'lieux', symbol: '💼', labelFr: 'Travail / Atelier', labelFf: 'Nokku golle', spokenFr: 'Je suis au travail ou à mon atelier.' },

  // 8. Objets
  { id: 'telephone', category: 'objets', symbol: '📱', labelFr: 'Mon téléphone', labelFf: 'Noddirgel am', spokenFr: 'J’ai besoin de mon téléphone.' },
  { id: 'lunettes', category: 'objets', symbol: '👓', labelFr: 'Mes lunettes', labelFf: 'Basarde am', spokenFr: 'J’ai besoin de mes lunettes.' },
  { id: 'casque', category: 'objets', symbol: '🎧', labelFr: 'Casque anti-bruit', labelFf: 'Heɗorɗe', spokenFr: 'J’ai besoin de mon casque anti-bruit.' },
  { id: 'appareil_auditif', category: 'objets', symbol: '🦻', labelFr: 'Appareil auditif', labelFf: 'Ballal noppi', spokenFr: 'J’ai besoin de vérifier mon appareil auditif.' },
  { id: 'canne_fauteuil', category: 'objets', symbol: '♿', labelFr: 'Aide à la mobilité', labelFf: 'Ballal yahdu', spokenFr: 'J’ai besoin de ma canne ou de mon fauteuil.' },
  { id: 'carnet', category: 'objets', symbol: '📓', labelFr: 'Carnet / Stylo', labelFf: 'Deftere winndude', spokenFr: 'J’ai besoin d’un carnet et d’un stylo.' },
  { id: 'cles', category: 'objets', symbol: '🔑', labelFr: 'Mes clés / Papiers', labelFf: 'Coktirɗe', spokenFr: 'Je cherche mes clés ou mes papiers.' },
  { id: 'couverture', category: 'objets', symbol: '🧣', labelFr: 'Vêtement / Couverture', labelFf: 'Comci', spokenFr: 'J’ai besoin d’une veste ou d’une couverture.' },

  // 9. Aliments
  { id: 'eau_fraiche', category: 'aliments', symbol: '🥤', labelFr: 'Eau fraîche', labelFf: 'Ndiyam ɓuuɓɗam', spokenFr: 'Je voudrais un verre d’eau.' },
  { id: 'the_infusion', category: 'aliments', symbol: '🍵', labelFr: 'Thé / Tisane', labelFf: 'Ataaya / Caay', spokenFr: 'Je voudrais un thé ou une tisane chaude.' },
  { id: 'fruit', category: 'aliments', symbol: '🍊', labelFr: 'Un fruit', labelFf: 'Ɓiɓɓe leɗɗe', spokenFr: 'Je voudrais un fruit.' },
  { id: 'riz_repas', category: 'aliments', symbol: '🍚', labelFr: 'Plat chaud / Riz', labelFf: 'Maaro / Ñaamdu', spokenFr: 'Je voudrais un plat chaud.' },
  { id: 'pain', category: 'aliments', symbol: '🥖', labelFr: 'Pain / Collation', labelFf: 'Mburu', spokenFr: 'Je voudrais du pain ou une collation.' },
  { id: 'soupe', category: 'aliments', symbol: '🥣', labelFr: 'Repas doux / Soupe', labelFf: 'Mbaccu / Ñiiri', spokenFr: 'Je préfère un aliment doux ou facile à avaler.' },
  { id: 'allergie', category: 'aliments', symbol: '🚫', labelFr: 'Allergie / Je ne peux pas', labelFf: 'Mi waawaa ñaamde ɗum', spokenFr: 'Attention, je ne peux pas manger cet aliment.' },
  { id: 'plus_faim', category: 'aliments', symbol: '✋', labelFr: 'J’ai assez mangé', labelFf: 'Mi haarii', spokenFr: 'Merci, j’ai assez mangé.' },

  // 10. Activités
  { id: 'marcher_calme', category: 'activites', symbol: '🚶', labelFr: 'Marcher doucement', labelFf: 'Yahde e deeƴre', spokenFr: 'Allons marcher doucement.' },
  { id: 'lire_act', category: 'activites', symbol: '📚', labelFr: 'Lire / Étudier', labelFf: 'Janngude', spokenFr: 'Je souhaite lire ou apprendre.' },
  { id: 'dessiner', category: 'activites', symbol: '🎨', labelFr: 'Créer / Dessiner', labelFf: 'Natal', spokenFr: 'Je souhaite dessiner ou créer.' },
  { id: 'cuisiner', category: 'activites', symbol: '🍲', labelFr: 'Préparer un repas', labelFf: 'Defde', spokenFr: 'Je souhaite préparer le repas.' },
  { id: 'ecouter_histoire', category: 'activites', symbol: '🎧', labelFr: 'Écouter une histoire', labelFf: 'Heɗaade tinndi', spokenFr: 'Je souhaite écouter une histoire.' },
  { id: 'jeux_calmes', category: 'activites', symbol: '🧩', labelFr: 'Jeux calmes', labelFf: 'Pijirlooji deeƴɗi', spokenFr: 'Je souhaite faire un jeu calme.' },
  { id: 'prier_mediter', category: 'activites', symbol: '🕊️', labelFr: 'Moment de recueillement', labelFf: 'Deeƴre ɓernde', spokenFr: 'Je souhaite prendre un moment de recueillement.' },
  { id: 'travailler_act', category: 'activites', symbol: '🛠️', labelFr: 'Faire mon activité', labelFf: 'Gollaade', spokenFr: 'Je suis prêt à commencer mon activité.' },

  // 11. Situations sociales
  { id: 'bonjour', category: 'social', symbol: '👋', labelFr: 'Bonjour', labelFf: 'A jaaraama', spokenFr: 'Bonjour.' },
  { id: 'merci', category: 'social', symbol: '🙏', labelFr: 'Merci', labelFf: 'Jaaraama', spokenFr: 'Merci beaucoup.' },
  { id: 'svp', category: 'social', symbol: '✨', labelFr: 'S’il vous plaît', labelFf: 'Tiiɗno', spokenFr: 'S’il vous plaît.' },
  { id: 'repeter', category: 'social', symbol: '🔁', labelFr: 'Pouvez-vous répéter ?', labelFf: 'Aɗa waawi artirde ?', spokenFr: 'Pouvez-vous répéter plus lentement, s’il vous plaît ?' },
  { id: 'ecrire', category: 'social', symbol: '✍️', labelFr: 'Pouvez-vous écrire ?', labelFf: 'Aɗa waawi winndude ?', spokenFr: 'Pouvez-vous me l’écrire, s’il vous plaît ?' },
  { id: 'compris', category: 'social', symbol: '💡', labelFr: 'J’ai compris', labelFf: 'Mi faamii', spokenFr: 'J’ai bien compris.' },
  { id: 'pas_compris', category: 'social', symbol: '❓', labelFr: 'Je n’ai pas compris', labelFf: 'Mi faamaani', spokenFr: 'Je n’ai pas compris, pouvez-vous expliquer autrement ?' },
  { id: 'accord', category: 'social', symbol: '✅', labelFr: 'Je suis d’accord', labelFf: 'Mi jaɓii', spokenFr: 'Je suis d’accord.' },

  // 12. Événements quotidiens
  { id: 'maintenant', category: 'evenements', symbol: '⏱️', labelFr: 'Maintenant', labelFf: 'Jooni', spokenFr: 'Maintenant.' },
  { id: 'plus_tard', category: 'evenements', symbol: '🕒', labelFr: 'Plus tard', labelFf: 'Yeeso', spokenFr: 'Plus tard.' },
  { id: 'pause', category: 'evenements', symbol: '⏸️', labelFr: 'Faisons une pause', labelFf: 'Mbiɗen foofto', spokenFr: 'J’ai besoin d’une pause.' },
  { id: 'arreter', category: 'evenements', symbol: '🛑', labelFr: 'Stop / Arrêtons', labelFf: 'Dartin', spokenFr: 'Arrêtons ici, s’il vous plaît.' },
  { id: 'rdv_ev', category: 'evenements', symbol: '📅', labelFr: 'Rendez-vous', labelFf: 'Fodde', spokenFr: 'J’ai un rendez-vous prévu.' },
  { id: 'changement_ev', category: 'evenements', symbol: '🔔', labelFr: 'Prévenez-moi avant', labelFf: 'Tintin am ko adii', spokenFr: 'Merci de me prévenir avant tout changement.' },
  { id: 'matin_ev', category: 'evenements', symbol: '🌅', labelFr: 'Ce matin', labelFf: 'Subaka hannde', spokenFr: 'Ce matin.' },
  { id: 'soir_ev', category: 'evenements', symbol: '🌙', labelFr: 'Ce soir', labelFf: 'Kikiiɗe hannde', spokenFr: 'Ce soir.' },

  // 13. Protection & Demande d'aide (langage neutre et protecteur pour personnes vulnérables)
  { id: 'aide_urgente', category: 'protection', symbol: '🆘', labelFr: 'J’ai besoin d’aide immédiatement', labelFf: 'Miɗo haani ballal jooni', spokenFr: 'J’ai besoin d’aide immédiatement.' },
  { id: 'pas_en_securite', category: 'protection', symbol: '🛡️', labelFr: 'Je ne me sens pas en sécurité', labelFf: 'Mi wonaa e kisal', spokenFr: 'Je ne me sens pas en sécurité. Merci de rester près de moi ou d’appeler de l’aide.' },
  { id: 'ne_me_touchez_pas', category: 'protection', symbol: '✋', labelFr: 'Ne me touchez pas', labelFf: 'Hoto meem am', spokenFr: 'Ne me touchez pas, s’il vous plaît.' },
  { id: 'agression', category: 'protection', symbol: '⚠️', labelFr: 'Signaler une agression ou violence', labelFf: 'Haalde tooñannge', spokenFr: 'Quelqu’un m’a fait mal ou m’a agressé. J’ai besoin de protection.' },
  { id: 'attouchement', category: 'protection', symbol: '🚫', labelFr: 'Contact sans mon accord', labelFf: 'Meemgol tawa mi jaɓaani', spokenFr: 'Quelqu’un m’a touché sans mon accord. J’ai besoin d’en parler à une personne de confiance.' },
  { id: 'refus_ferme', category: 'protection', symbol: '🛑', labelFr: 'Je refuse, arrêtez', labelFf: 'Mi salii, dartin', spokenFr: 'Non, je refuse. Arrêtez immédiatement.' },
  { id: 'appeler_secours', category: 'protection', symbol: '📞', labelFr: 'Appeler un proche ou les secours', labelFf: 'Noddu ballal walla galle', spokenFr: 'Merci d’appeler ma personne de confiance ou les services de secours.' },
  { id: 'communiquer_autrement', category: 'protection', symbol: '💬', labelFr: 'Communiquer autrement', labelFf: 'Jokkondirde no goɗɗo', spokenFr: 'Je souhaite communiquer autrement, par écrit ou avec ces images.' },
];

export const EMOTION_OPTIONS: EmotionOption[] = [
  { id: 'joie', symbol: '😊', labelFr: 'Joie', labelFf: 'Weluya', starterFr: 'En ce moment, je ressens de la joie.', group: 'ressenti' },
  { id: 'tristesse', symbol: '😢', labelFr: 'Tristesse', labelFf: 'Sunu', starterFr: 'En ce moment, je me sens triste.', group: 'ressenti' },
  { id: 'peur', symbol: '😨', labelFr: 'Peur', labelFf: 'Hulol', starterFr: 'Je ressens de la peur et j’ai besoin d’être rassuré.', group: 'ressenti' },
  { id: 'colere', symbol: '😠', labelFr: 'Colère', labelFf: 'Tikkere', starterFr: 'Je ressens de la colère.', group: 'ressenti' },
  { id: 'solitude', symbol: '🌙', labelFr: 'Solitude', labelFf: 'Gooteende', starterFr: 'Je me sens seul en ce moment.', group: 'ressenti' },
  { id: 'frustration', symbol: '😣', labelFr: 'Frustration', labelFf: 'Tampere hakkille', starterFr: 'Je ressens de la frustration.', group: 'ressenti' },
  { id: 'fatigue', symbol: '😴', labelFr: 'Fatigue', labelFf: 'Tampere', starterFr: 'Je suis fatigué et j’ai besoin de ménager mon énergie.', group: 'ressenti' },
  { id: 'douleur', symbol: '🩹', labelFr: 'Douleur', labelFf: 'Muuseeki', starterFr: 'Je ressens une douleur physique.', group: 'ressenti' },
  { id: 'incomprehension', symbol: '🤔', labelFr: 'Incompréhension', labelFf: 'Waasde faamde', starterFr: 'Je ne comprends pas bien la situation et j’ai besoin d’explications claires.', group: 'ressenti' },
  { id: 'inquietudes', symbol: '🌧️', labelFr: 'Inquiétudes', labelFf: 'Kuli', starterFr: 'J’ai une inquiétude que je souhaite partager.', group: 'ressenti' },
  { id: 'besoin_calme', symbol: '🌿', labelFr: 'Besoin de calme', labelFf: 'Haaju deeƴre', starterFr: 'J’ai besoin de calme et de silence pendant un moment.', group: 'besoin' },
  { id: 'besoin_aide', symbol: '🤝', labelFr: 'Besoin d’aide', labelFf: 'Haaju ballal', starterFr: 'J’ai besoin d’aide en ce moment.', group: 'besoin' },
  { id: 'besoin_affection', symbol: '💛', labelFr: 'Besoin d’affection', labelFf: 'Haaju yiɗde', starterFr: 'J’ai besoin de présence bienveillante et d’affection.', group: 'besoin' },
  { id: 'refus', symbol: '✋', labelFr: 'Refus', labelFf: 'Saltaade', starterFr: 'Je ne souhaite pas faire cela, merci de respecter mon refus.', group: 'choix' },
  { id: 'consentement', symbol: '✅', labelFr: 'Consentement', labelFf: 'Jaɓugol', starterFr: 'Je donne mon accord libre et clair.', group: 'choix' },
  { id: 'envies', symbol: '✨', labelFr: 'Envies', labelFf: 'Yiddeeji', starterFr: 'J’ai envie de partager ce qui me ferait plaisir.', group: 'choix' },
  { id: 'reves', symbol: '🌟', labelFr: 'Rêves', labelFf: 'Koyɗi', starterFr: 'Je souhaite parler d’un rêve ou d’un projet qui compte pour moi.', group: 'choix' },
];

export const DAILY_AUTONOMY_SCENARIOS: DailyAutonomyScenario[] = [
  {
    id: 'maison',
    titleFr: 'À la maison',
    titleFf: 'To galle',
    symbol: '🏠',
    contextFr: 'Exprimer son rythme, ses besoins de repos, de repas ou d’intimité au quotidien.',
    phrasesFr: [
      'J’ai besoin d’un moment de calme dans ma pièce.',
      'Peux-tu me prévenir avant de changer le programme de la journée ?',
      'Je préfère essayer de le faire moi-même d’abord, je te demanderai si j’ai besoin d’aide.',
      'J’ai besoin d’aide pour préparer ce repas ou ranger cet objet.',
    ],
    prepStepsFr: [
      'Choisir à l’avance les repères importants de la journée.',
      'Garder les objets essentiels toujours au même endroit accessible.',
      'Prévoir un signal simple lorsqu’on a besoin de pause ou d’intimité.',
    ],
  },
  {
    id: 'transports',
    titleFr: 'Dans les transports',
    titleFf: 'E yah-ngartaa',
    symbol: '🚌',
    contextFr: 'Demander une place assise, vérifier son arrêt ou solliciter un accompagnement clair.',
    phrasesFr: [
      'Bonjour, pouvez-vous me confirmer si ce véhicule va bien vers ma destination ?',
      'Pourriez-vous me laisser une place assise, s’il vous plaît ?',
      'Pouvez-vous me prévenir juste avant mon arrêt ?',
      'J’ai besoin d’un peu plus de temps pour monter ou descendre en sécurité.',
    ],
    prepStepsFr: [
      'Noter le nom exact de l’arrêt de départ et d’arrivée sur son téléphone ou un papier.',
      'Prévoir un casque anti-bruit ou des écouteurs si le trajet est bruyant.',
      'Garder le numéro d’une personne de confiance facilement accessible.',
    ],
  },
  {
    id: 'travail',
    titleFr: 'Au travail',
    titleFf: 'To golle',
    symbol: '💼',
    contextFr: 'Demander des consignes écrites, un aménagement raisonnable ou un temps de concentration.',
    phrasesFr: [
      'Pouvez-vous m’envoyer ces consignes par écrit pour que je les suive avec précision ?',
      'J’ai besoin d’un espace calme pour accomplir cette tâche efficacement.',
      'Pouvez-vous préciser l’ordre de priorité entre ces deux demandes ?',
      'J’ai besoin d’une courte pause pour préserver ma concentration.',
    ],
    prepStepsFr: [
      'Lister ses 3 tâches prioritaires du jour sans surcharge.',
      'Préparer une phrase claire sur ses besoins d’aménagement si nécessaire.',
    ],
  },
  {
    id: 'commerces',
    titleFr: 'Dans les commerces',
    titleFf: 'To jeereende',
    symbol: '🛍️',
    contextFr: 'Demander un prix, le temps de payer ou de l’aide pour trouver un article.',
    phrasesFr: [
      'Bonjour, pouvez-vous m’aider à trouver cet article ?',
      'Quel est le prix exact, s’il vous plaît ? Pouvez-vous me le montrer ou l’écrire ?',
      'Laissez-moi quelques secondes pour préparer ma monnaie, s’il vous plaît.',
      'Je préfère payer sans précipitation, merci de votre patience.',
    ],
    prepStepsFr: [
      'Préparer sa liste d’achats avant d’entrer.',
      'Utiliser la calculatrice commerciale gratuite de Pulaar pour vérifier le total et la monnaie à rendre.',
    ],
  },
  {
    id: 'medecin',
    titleFr: 'Chez le médecin',
    titleFf: 'To cafroowo',
    symbol: '🩺',
    contextFr: 'Décrire calmement un symptôme, demander des explications simples et vérifier son traitement.',
    phrasesFr: [
      'J’utilise cet outil pour communiquer plus clairement avec vous.',
      'Voici où j’ai mal et depuis quand cela a commencé.',
      'Pouvez-vous m’expliquer avec des mots simples et me l’écrire sur papier ?',
      'Quels sont les effets possibles de ce traitement et à quels moments le prendre ?',
    ],
    prepStepsFr: [
      'Noter ses questions et la liste de ses traitements actuels avant le rendez-vous.',
      'Préparer son Passeport de communication Pulaar si l’on souhaite le montrer au praticien.',
    ],
  },
  {
    id: 'hopital',
    titleFr: 'À l’hôpital',
    titleFf: 'To opitaal',
    symbol: '🏥',
    contextFr: 'Faire respecter son mode de communication, signaler une douleur ou demander la présence d’un proche.',
    phrasesFr: [
      'Merci de vous adresser directement à moi et de me laisser le temps de répondre.',
      'J’ai besoin qu’on m’explique chaque geste avant de le faire.',
      'Je ressens une douleur maintenant et j’ai besoin qu’on l’évalue.',
      'Je souhaite que ma personne de confiance soit prévenue.',
    ],
    prepStepsFr: [
      'Avoir sur soi son Passeport de communication, sa liste d’allergies et un contact de confiance.',
      'Demander une réduction de lumière ou de bruit si la chambre le permet.',
    ],
  },
  {
    id: 'pharmacie',
    titleFr: 'À la pharmacie',
    titleFf: 'To farmasi',
    symbol: '💊',
    contextFr: 'Demander la posologie écrite en gros caractères et signaler toute allergie ou difficulté à avaler.',
    phrasesFr: [
      'Pouvez-vous écrire clairement sur la boîte le moment de prise (matin, midi, soir) ?',
      'J’ai des difficultés à avaler de gros comprimés : existe-t-il une autre forme ?',
      'Voici mes allergies connues, pouvez-vous vérifier la compatibilité ?',
      'Pouvez-vous me rappeler comment conserver ce médicament ?',
    ],
    prepStepsFr: [
      'Apporter son ordonnance et la liste de ses allergies.',
      'Demander au pharmacien un schéma simple de prise si besoin.',
    ],
  },
  {
    id: 'administrations',
    titleFr: 'Dans les administrations',
    titleFf: 'To laamu e birooji',
    symbol: '🏛️',
    contextFr: 'Demander un guichet accessible, une explication claire des démarches et un récapitulatif écrit.',
    phrasesFr: [
      'Bonjour, j’ai besoin d’un peu de temps et de calme pour cette démarche.',
      'Pouvez-vous m’indiquer précisément les documents manquants par écrit ?',
      'Puis-je être accompagné par ma personne de confiance pendant cet entretien ?',
      'Pouvez-vous me donner un récépissé ou une preuve de dépôt ?',
    ],
    prepStepsFr: [
      'Rassembler les pièces dans une pochette ordonnée avant le déplacement.',
      'Préparer l’objet exact de la visite en une phrase courte.',
    ],
  },
  {
    id: 'lieux_publics',
    titleFr: 'Dans les lieux publics',
    titleFf: 'E nokkuuji renndo',
    symbol: '🌳',
    contextFr: 'Demander un accès sans marche, des toilettes accessibles ou un coin tranquille.',
    phrasesFr: [
      'Où se trouve l’accès sans marche ou l’ascenseur, s’il vous plaît ?',
      'Y a-t-il un endroit calme où je peux me reposer quelques minutes ?',
      'Pouvez-vous m’indiquer la direction avec des repères simples (droite, gauche, tout droit) ?',
      'Merci de respecter mon espace personnel.',
    ],
    prepStepsFr: [
      'Repérer les zones calmes et les points d’assise dès l’arrivée.',
    ],
  },
  {
    id: 'voyages',
    titleFr: 'Lors des voyages',
    titleFf: 'E jahangal',
    symbol: '✈️',
    contextFr: 'Demander une assistance d’embarquement, signaler un équipement médical ou confirmer une porte.',
    phrasesFr: [
      'J’ai besoin d’une assistance pour me déplacer jusqu’à mon siège.',
      'Ce bagage contient un matériel médical ou d’accessibilité indispensable.',
      'Pouvez-vous m’indiquer par écrit le numéro de porte et l’heure d’embarquement ?',
      'J’ai besoin d’un moment pour m’installer calmement.',
    ],
    prepStepsFr: [
      'Vérifier les documents de voyage et la batterie de ses aides techniques.',
      'Garder les phrases essentielles accessibles hors connexion.',
    ],
  },
  {
    id: 'relations',
    titleFr: 'Relations familiales et sociales',
    titleFf: 'Ɓesngu e sehilaaɓe',
    symbol: '💛',
    contextFr: 'Partager son ressenti, poser une limite respectueuse ou proposer une activité agréable.',
    phrasesFr: [
      'Je suis content d’être avec vous, même si je parle peu aujourd’hui.',
      'J’ai besoin d’une pause au calme, ce n’est pas contre vous.',
      'Merci de me laisser finir ma phrase à mon rythme.',
      'J’aimerais qu’on choisisse ensemble une activité qui nous convient à tous.',
    ],
    prepStepsFr: [
      'Rappeler calmement à ses proches ce qui facilite les échanges.',
    ],
  },
];

export const REAL_WORLD_SENSORY_ACTIVITIES: RealWorldSensoryActivity[] = [
  {
    id: 'odorat-epices',
    sense: 'odorat',
    titleFr: 'Atelier réel : plantes, fleurs et épices du quotidien',
    summaryFr:
      'Activité à réaliser dans la vie réelle (un téléphone ne produit pas d’odeur). Choisissez 2 ou 3 senteurs familières et douces : menthe fraîche, citron, café moulu, vanille ou bissap.',
    stepsFr: [
      'Placez-vous dans un lieu aéré et sans parfum artificiel fort.',
      'Sentez une seule plante ou épice à distance confortable, sans jamais approcher de poudre irritante près du nez.',
      'Associez librement un souvenir, un lieu ou une saison à cette odeur, et notez-le dans votre journal sensoriel.',
    ],
    cautionFr:
      'Respectez toute hypersensibilité olfactive et arrêtez immédiatement si une odeur incommode. En cas de perte d’odorat (anosmie), cette découverte reste douce et sans pression ; consultez un professionnel de santé pour un suivi médical.',
  },
  {
    id: 'odorat-memoire',
    sense: 'odorat',
    titleFr: 'Mémoire olfactive & repères de saison',
    summaryFr:
      'Observer les odeurs naturelles qui accompagnent la journée : terre après la pluie, pain chaud, savon doux, feuilles d’arbres.',
    stepsFr: [
      'Prenez un instant calme lors d’un repas ou d’une sortie.',
      'Nommez (ou écrivez) une odeur agréable et ce qu’elle évoque pour vous.',
      'Si vous ne percevez pas l’odeur, observez plutôt la couleur, la température ou la texture associée.',
    ],
    cautionFr:
      'Ne jamais tester de produits ménagers, solvants ou substances inconnues.',
  },
  {
    id: 'gout-saveurs',
    sense: 'gout',
    titleFr: 'Découverte progressive des saveurs (vie réelle)',
    summaryFr:
      'Explorer en douceur les saveurs connues (sucré, salé, acide, amer, doux) à partir d’aliments déjà appréciés et sûrs pour vous.',
    stepsFr: [
      'Choisissez un seul aliment habituel et sûr (par exemple un quartier d’orange, une datte, un peu de riz nature ou de tisane tiède).',
      'Prenez le temps de remarquer sa température, sa texture (croquant, fondant, lisse) et sa saveur, sans aucune obligation de tout goûter.',
      'Notez dans votre carnet ce que vous aimez et ce qui vous gêne, afin de mieux faire respecter vos préférences.',
    ],
    cautionFr:
      'Respectez strictement vos allergies, intolérances, régimes médicaux et éventuels troubles de la déglutition (fausse route). Ne forcez jamais un aliment qui provoque un inconfort sensoriel.',
  },
  {
    id: 'toucher-matieres',
    sense: 'toucher_reel',
    titleFr: 'Découverte réelle des textures et matières',
    summaryFr:
      'Un écran est toujours lisse : complétez le jeu tactile avec de vraies matières sûres autour de vous (coton, bois lisse, pierre polie, tissu tissé, papier épais).',
    stepsFr: [
      'Rassemblez 3 objets du quotidien aux surfaces différentes et non coupantes.',
      'Touchez-les du bout des doigts ou de la paume selon votre confort, yeux ouverts ou fermés.',
      'Décrivez la sensation : doux, rugueux, frais, tiède, souple ou ferme.',
    ],
    cautionFr:
      'Respectez les hypersensibilités tactiles : ne forcez jamais le contact avec une texture désagréable.',
  },
  {
    id: 'autres-interoception',
    sense: 'autres',
    titleFr: 'Signaux corporels (intéroception) & température',
    summaryFr:
      'Prendre 30 secondes pour écouter calmement les signaux de son corps : soif, faim, fatigue, tension musculaire, sensation de chaud ou de froid.',
    stepsFr: [
      'Installez-vous confortablement (assis ou allongé).',
      'Posez-vous simplement 3 questions : Ai-je soif ou faim ? Ai-je chaud ou froid ? Mes épaules sont-elles tendues ?',
      'Répondez à un seul besoin simple (boire une gorgée, ajuster un vêtement, relâcher les épaules).',
    ],
    cautionFr:
      'Activité douce d’observation personnelle ; ne remplace jamais un avis médical en cas de malaise ou de douleur.',
  },
  {
    id: 'autres-proprioception',
    sense: 'autres',
    titleFr: 'Proprioception, équilibre doux et repérage dans l’espace',
    summaryFr:
      'Sentir la position de ses mains, de ses pieds et de sa posture en toute sécurité, sans aucun mouvement brusque.',
    stepsFr: [
      'Restez assis bien appuyé sur une chaise stable ou un fauteuil.',
      'Sentez le contact de vos pieds au sol (ou sur le repose-pieds) et de votre dos contre le dossier.',
      'Si c’est confortable pour vous, pressez doucement vos paumes l’une contre l’autre pendant 3 secondes puis relâchez.',
    ],
    cautionFr:
      'N’effectuez aucun exercice debout sans appui sûr ou accompagnement adapté. Arrêtez immédiatement en cas de vertige, douleur ou fatigue.',
  },
];

export const COGNITIVE_LOGIC_ITEMS: CognitiveLogicItem[] = [
  {
    id: 'log-1',
    level: 'doux',
    promptFr: 'Quel élément complète naturellement la suite : Matin, Midi, Après-midi, … ?',
    options: ['Soir', 'Semaine', 'Janvier', 'Nord'],
    correctIndex: 0,
    explanationFr: '« Soir » suit naturellement l’après-midi dans le déroulement d’une journée.',
  },
  {
    id: 'log-2',
    level: 'doux',
    promptFr: 'Lequel de ces quatre éléments appartient à la famille des plantes et arbres ?',
    options: ['Baobab', 'Marteau', 'Pirogue', 'Horloge'],
    correctIndex: 0,
    explanationFr: 'Le baobab est un arbre emblématique d’Afrique.',
  },
  {
    id: 'log-3',
    level: 'doux',
    promptFr: 'Pour préparer un thé chaud, quelle étape vient logiquement en premier ?',
    options: ['Faire chauffer l’eau', 'Servir dans les verres', 'Ranger la théière', 'Boire immédiatement'],
    correctIndex: 0,
    explanationFr: 'On chauffe l’eau avant d’infuser et de servir.',
  },
  {
    id: 'log-4',
    level: 'intermediaire',
    promptFr: 'Complétez la suite logique de nombres : 5 — 10 — 15 — 20 — …',
    options: ['25', '22', '30', '24'],
    correctIndex: 0,
    explanationFr: 'On ajoute 5 à chaque étape : 20 + 5 = 25.',
  },
  {
    id: 'log-5',
    level: 'intermediaire',
    promptFr: 'Un rendez-vous est prévu à 14 h 30. Si vous souhaitez arriver 15 minutes en avance, à quelle heure arrivez-vous ?',
    options: ['14 h 15', '14 h 45', '14 h 00', '13 h 45'],
    correctIndex: 0,
    explanationFr: '14 h 30 moins 15 minutes donne 14 h 15.',
  },
  {
    id: 'log-6',
    level: 'intermediaire',
    promptFr: 'Si vous faites face au Nord et tournez d’un quart de tour vers votre droite, quelle direction regardez-vous ?',
    options: ['Est', 'Ouest', 'Sud', 'Nord'],
    correctIndex: 0,
    explanationFr: 'En regardant le Nord, l’Est se trouve à droite et l’Ouest à gauche.',
  },
  {
    id: 'log-7',
    level: 'approfondi',
    promptFr: 'Complétez la suite : 2 — 4 — 8 — 16 — …',
    options: ['32', '24', '20', '30'],
    correctIndex: 0,
    explanationFr: 'Chaque nombre est le double du précédent : 16 × 2 = 32.',
  },
  {
    id: 'log-8',
    level: 'approfondi',
    promptFr: 'Un bus passe toutes les 20 minutes à partir de 8 h 00. Lequel de ces horaires correspond à un passage ?',
    options: ['9 h 20', '9 h 10', '9 h 30', '8 h 50'],
    correctIndex: 0,
    explanationFr: '8 h 00, 8 h 20, 8 h 40, 9 h 00, puis 9 h 20.',
  },
  {
    id: 'log-9',
    level: 'approfondi',
    promptFr: 'Aminata a trois tâches : poster une lettre (la poste ferme à 12 h), lire un livre et ranger son bureau. Par quoi est-il le plus prudent de commencer à 11 h 15 ?',
    options: [
      'Poster la lettre avant la fermeture de 12 h',
      'Ranger son bureau pendant une heure',
      'Commencer le livre et oublier l’heure',
      'Attendre le soir pour aller à la poste',
    ],
    correctIndex: 0,
    explanationFr: 'Prioriser la démarche soumise à un horaire de fermeture évite le stress et les déplacements inutiles.',
  },
];

export const MEMORY_WORD_POOLS: Record<'doux' | 'intermediaire' | 'approfondi', string[]> = {
  doux: ['Soleil', 'Eau', 'Pain', 'Arbre', 'Maison', 'Fleur', 'Étoile', 'Livre'],
  intermediaire: ['Tambacounda', 'Baobab', 'Sagesse', 'Rivière', 'Voyage', 'Musique', 'Jardin', 'Lanternes', 'Sculpture', 'Partage'],
  approfondi: ['Hospitalité', 'Transmission', 'Harmonie', 'Équilibre', 'Patrimoine', 'Bienveillance', 'Découverte', 'Autonomie', 'Mémoire', 'Sérénité'],
};

export const COMFORT_ENCOURAGEMENTS_FR: string[] = [
  'Prenez tout le temps dont vous avez besoin. Votre rythme est le bon.',
  'Ne jamais confondre une difficulté d’expression avec une absence de pensée.',
  'Chaque petit pas compte, sans comparaison et sans pression.',
  'Votre voix, votre manière de ressentir et votre présence sont précieuses.',
  'Pulaagu — Tous différents, tous humains, tous essentiels.',
];

// ============================================================================
// COMMUNIQUER AUTREMENT, RESSENTIR ET S'EXPRIMER (VISUAL, ACOUSTIC & TACTILE)
// ============================================================================

export interface ImmediateNonVerbalCard {
  id: string;
  visualKey: string;
  labelFr: string;
  labelFf: string;
  spokenFr: string;
  tone: 'alert' | 'sensory' | 'emotion' | 'boundary' | 'calm';
  hapticPattern: number[];
}

export const IMMEDIATE_NONVERBAL_CARDS: ImmediateNonVerbalCard[] = [
  {
    id: 'jai_mal',
    visualKey: 'pain',
    labelFr: 'J’ai mal',
    labelFf: 'Miɗo muusaa',
    spokenFr: 'J’ai mal. Merci de m’aider ou de regarder où j’ai mal.',
    tone: 'alert',
    hapticPattern: [30, 60, 30],
  },
  {
    id: 'jai_peur',
    visualKey: 'fear',
    labelFr: 'J’ai peur',
    labelFf: 'Miɗo hula',
    spokenFr: 'J’ai peur. J’ai besoin d’être rassuré calmement.',
    tone: 'emotion',
    hapticPattern: [25, 45, 25],
  },
  {
    id: 'je_suis_triste',
    visualKey: 'sad',
    labelFr: 'Je suis triste',
    labelFf: 'Miɗo sunii',
    spokenFr: 'Je suis triste en ce moment.',
    tone: 'emotion',
    hapticPattern: [20],
  },
  {
    id: 'je_suis_en_colere',
    visualKey: 'anger',
    labelFr: 'Je suis en colère',
    labelFf: 'Miɗo tikkii',
    spokenFr: 'Je suis en colère. Merci de me laisser un instant pour souffler.',
    tone: 'emotion',
    hapticPattern: [35, 35],
  },
  {
    id: 'je_ne_comprends_pas',
    visualKey: 'confused',
    labelFr: 'Je ne comprends pas',
    labelFf: 'Mi faamaani',
    spokenFr: 'Je ne comprends pas. Pouvez-vous expliquer plus lentement ou avec des images ?',
    tone: 'calm',
    hapticPattern: [18],
  },
  {
    id: 'je_suis_fatigue',
    visualKey: 'tired',
    labelFr: 'Je suis fatigué',
    labelFf: 'Miɗo tampii',
    spokenFr: 'Je suis fatigué et j’ai besoin de me reposer.',
    tone: 'calm',
    hapticPattern: [18],
  },
  {
    id: 'besoin_daide',
    visualKey: 'help',
    labelFr: 'J’ai besoin d’aide',
    labelFf: 'Miɗo haani ballal',
    spokenFr: 'J’ai besoin d’aide, s’il vous plaît.',
    tone: 'alert',
    hapticPattern: [30, 50, 30],
  },
  {
    id: 'besoin_de_calme',
    visualKey: 'calm',
    labelFr: 'J’ai besoin de calme',
    labelFf: 'Miɗo haani deeƴre',
    spokenFr: 'J’ai besoin de calme et de silence pendant quelques minutes.',
    tone: 'calm',
    hapticPattern: [16],
  },
  {
    id: 'trop_de_bruit',
    visualKey: 'noise',
    labelFr: 'Il y a trop de bruit',
    labelFf: 'Dille ina keewi',
    spokenFr: 'Il y a trop de bruit pour moi. Pouvons-nous baisser le son ou changer de pièce ?',
    tone: 'sensory',
    hapticPattern: [24, 40, 24],
  },
  {
    id: 'trop_de_lumiere',
    visualKey: 'light',
    labelFr: 'Il y a trop de lumière',
    labelFf: 'Annoore ina tiiɗi',
    spokenFr: 'Il y a trop de lumière pour moi. Pouvons-nous tamiser l’éclairage ?',
    tone: 'sensory',
    hapticPattern: [20, 35, 20],
  },
  {
    id: 'ne_me_touchez_pas',
    visualKey: 'no_touch',
    labelFr: 'Ne me touchez pas',
    labelFf: 'Hoto meem am',
    spokenFr: 'Ne me touchez pas, s’il vous plaît. Respectez mon espace personnel.',
    tone: 'boundary',
    hapticPattern: [40, 40],
  },
  {
    id: 'pas_daccord',
    visualKey: 'disagree',
    labelFr: 'Je ne suis pas d’accord',
    labelFf: 'Mi jaɓaani',
    spokenFr: 'Je ne suis pas d’accord. Merci de respecter mon choix.',
    tone: 'boundary',
    hapticPattern: [28],
  },
  {
    id: 'veux_etre_seul',
    visualKey: 'alone',
    labelFr: 'Je veux être seul',
    labelFf: 'Miɗo yiɗi wonde gooto',
    spokenFr: 'Je souhaite rester seul quelques minutes pour me ressourcer.',
    tone: 'boundary',
    hapticPattern: [18],
  },
  {
    id: 'laissez_moi_du_temps',
    visualKey: 'time',
    labelFr: 'Laissez-moi du temps',
    labelFf: 'Woppu mi heɓa waktu',
    spokenFr: 'Laissez-moi un peu de temps pour réfléchir et répondre à mon rythme.',
    tone: 'calm',
    hapticPattern: [15],
  },
  {
    id: 'pas_en_securite',
    visualKey: 'unsafe',
    labelFr: 'Je ne me sens pas en sécurité',
    labelFf: 'Mi wonaa e kisal',
    spokenFr: 'Je ne me sens pas en sécurité. Merci de rester à mes côtés ou d’appeler une personne de confiance.',
    tone: 'alert',
    hapticPattern: [45, 50, 45],
  },
  {
    id: 'communiquer_autrement',
    visualKey: 'alt_comm',
    labelFr: 'Je souhaite communiquer autrement',
    labelFf: 'Miɗo yiɗi jokkondirde no goɗɗo',
    spokenFr: 'Je souhaite communiquer autrement : par écrit, par images ou avec cet écran.',
    tone: 'calm',
    hapticPattern: [20],
  },
];

export interface BodySilhouetteZone {
  id: string;
  labelFr: string;
  labelFf: string;
  spokenZoneFr: string;
}

export const BODY_SILHOUETTE_ZONES: BodySilhouetteZone[] = [
  { id: 'tete', labelFr: 'Tête', labelFf: 'Hoore', spokenZoneFr: 'à la tête' },
  { id: 'yeux_oreilles', labelFr: 'Yeux / Oreilles', labelFf: 'Gite / Noppi', spokenZoneFr: 'aux yeux ou aux oreilles' },
  { id: 'gorge_cou', labelFr: 'Gorge / Cou', labelFf: 'Daande', spokenZoneFr: 'à la gorge ou au cou' },
  { id: 'poitrine', labelFr: 'Poitrine / Cœur', labelFf: 'Ɓeccal', spokenZoneFr: 'à la poitrine' },
  { id: 'dos', labelFr: 'Dos', labelFf: 'Ɓaawo', spokenZoneFr: 'au dos' },
  { id: 'ventre', labelFr: 'Ventre', labelFf: 'Reedu', spokenZoneFr: 'au ventre' },
  { id: 'bras_gauche', labelFr: 'Bras / Main gauche', labelFf: 'Junngo nano', spokenZoneFr: 'au bras ou à la main gauche' },
  { id: 'bras_droit', labelFr: 'Bras / Main droite', labelFf: 'Junngo ñaamo', spokenZoneFr: 'au bras ou à la main droite' },
  { id: 'jambe_gauche', labelFr: 'Jambe / Pied gauche', labelFf: 'Koyngal nano', spokenZoneFr: 'à la jambe ou au pied gauche' },
  { id: 'jambe_droite', labelFr: 'Jambe / Pied droit', labelFf: 'Koyngal ñaamo', spokenZoneFr: 'à la jambe ou au pied droit' },
];

export const BODY_SENSATIONS: Array<{ id: string; labelFr: string; symbol: string }> = [
  { id: 'douleur', labelFr: 'Douleur', symbol: '🩹' },
  { id: 'brulure', labelFr: 'Brûlure / Chaleur', symbol: '🔥' },
  { id: 'picotement', labelFr: 'Picotement / Fourmillement', symbol: '⚡' },
  { id: 'pression', labelFr: 'Pression / Oppression', symbol: '🫧' },
  { id: 'gene', labelFr: 'Gêne / Tension', symbol: '🌀' },
  { id: 'fatigue_zone', labelFr: 'Faiblesse / Fatigue', symbol: '🪫' },
];

export interface EnrichedEmotionItem {
  id: string;
  visualKey: string;
  labelFr: string;
  labelFf: string;
  group: 'ressenti' | 'surcharge' | 'besoin' | 'apaisement';
  starterFr: string;
  situationsFr: string;
}

export const ENRICHED_EMOTIONS: EnrichedEmotionItem[] = [
  {
    id: 'joie',
    visualKey: 'emo_joy',
    labelFr: 'Joie',
    labelFf: 'Weluya',
    group: 'apaisement',
    starterFr: 'Je ressens de la joie.',
    situationsFr: 'Un moment agréable, une bonne nouvelle, retrouver un proche.',
  },
  {
    id: 'bien_etre',
    visualKey: 'emo_wellbeing',
    labelFr: 'Bien-être',
    labelFf: 'Jam e deeƴre',
    group: 'apaisement',
    starterFr: 'Je ressens du bien-être et je me sens à l’aise.',
    situationsFr: 'Atmosphère douce, rythme respecté, sentiment de sécurité.',
  },
  {
    id: 'tristesse',
    visualKey: 'emo_sad',
    labelFr: 'Tristesse',
    labelFf: 'Sunu',
    group: 'ressenti',
    starterFr: 'Je me sens triste.',
    situationsFr: 'Une séparation, une déception, un souvenir émouvant ou de la peine.',
  },
  {
    id: 'colere',
    visualKey: 'emo_anger',
    labelFr: 'Colère',
    labelFf: 'Tikkere',
    group: 'ressenti',
    starterFr: 'Je ressens de la colère.',
    situationsFr: 'Une injustice, une limite non respectée, ne pas être écouté.',
  },
  {
    id: 'peur',
    visualKey: 'emo_fear',
    labelFr: 'Peur',
    labelFf: 'Hulol',
    group: 'ressenti',
    starterFr: 'Je ressens de la peur.',
    situationsFr: 'Un danger perçu, un bruit soudain, un lieu inconnu.',
  },
  {
    id: 'anxiete',
    visualKey: 'emo_anxiety',
    labelFr: 'Anxiété',
    labelFf: 'Kuli hakkille',
    group: 'ressenti',
    starterFr: 'Je ressens de l’anxiété et mon esprit est très tendu.',
    situationsFr: 'Attente incertaine, imprévu, pression ou inquiétude persistante.',
  },
  {
    id: 'frustration',
    visualKey: 'emo_frustration',
    labelFr: 'Frustration',
    labelFf: 'Tampere hakkille',
    group: 'ressenti',
    starterFr: 'Je ressens de la frustration.',
    situationsFr: 'Ne pas réussir à se faire comprendre ou être interrompu.',
  },
  {
    id: 'fatigue',
    visualKey: 'emo_fatigue',
    labelFr: 'Fatigue',
    labelFf: 'Tampere',
    group: 'surcharge',
    starterFr: 'Je suis fatigué et mon énergie est basse.',
    situationsFr: 'Journée chargée, effort de concentration, manque de repos.',
  },
  {
    id: 'douleur',
    visualKey: 'emo_pain',
    labelFr: 'Douleur',
    labelFf: 'Muuseeki',
    group: 'surcharge',
    starterFr: 'Je ressens une douleur physique.',
    situationsFr: 'Mal de tête, douleur musculaire, malaise corporel.',
  },
  {
    id: 'solitude',
    visualKey: 'emo_loneliness',
    labelFr: 'Solitude',
    labelFf: 'Gooteende',
    group: 'ressenti',
    starterFr: 'Je me sens seul en ce moment.',
    situationsFr: 'Manque de lien, isolement, envie d’une présence bienveillante.',
  },
  {
    id: 'confusion',
    visualKey: 'emo_confusion',
    labelFr: 'Confusion',
    labelFf: 'Jiiɓru',
    group: 'surcharge',
    starterFr: 'Je ressens de la confusion, trop d’informations arrivent en même temps.',
    situationsFr: 'Consignes multiples, changement rapide, repères brouillés.',
  },
  {
    id: 'incomprehension',
    visualKey: 'emo_misunderstood',
    labelFr: 'Incompréhension',
    labelFf: 'Waasde faamde',
    group: 'surcharge',
    starterFr: 'Je ne comprends pas bien ce qui est attendu ou je me sens incompris.',
    situationsFr: 'Parole trop rapide, sous-entendu, explication floue.',
  },
  {
    id: 'surcharge_sensorielle',
    visualKey: 'emo_overload',
    labelFr: 'Surcharge sensorielle',
    labelFf: 'Keewal dille',
    group: 'surcharge',
    starterFr: 'Je suis en surcharge sensorielle.',
    situationsFr: 'Bruits multiples, lumière agressive, foule, odeurs fortes ou contact.',
  },
  {
    id: 'besoin_calme',
    visualKey: 'emo_need_calm',
    labelFr: 'Besoin de calme',
    labelFf: 'Haaju deeƴre',
    group: 'besoin',
    starterFr: 'J’ai besoin de calme et de silence.',
    situationsFr: 'Pause dans un lieu tranquille, diminuer les stimulations.',
  },
  {
    id: 'besoin_affection',
    visualKey: 'emo_need_affection',
    labelFr: 'Besoin d’affection',
    labelFf: 'Haaju yiɗde',
    group: 'besoin',
    starterFr: 'J’ai besoin de présence chaleureuse et d’affection.',
    situationsFr: 'Paroles douces, soutien d’un proche, écoute bienveillante.',
  },
  {
    id: 'besoin_seul',
    visualKey: 'emo_need_alone',
    labelFr: 'Besoin d’être seul',
    labelFf: 'Haaju wonde gooto',
    group: 'besoin',
    starterFr: 'J’ai besoin d’être seul quelques instants pour retrouver mon équilibre.',
    situationsFr: 'Retrait volontaire, temps de récupération sans pression sociale.',
  },
  {
    id: 'besoin_aide',
    visualKey: 'emo_need_help',
    labelFr: 'Besoin d’aide',
    labelFf: 'Haaju ballal',
    group: 'besoin',
    starterFr: 'J’ai besoin d’aide maintenant.',
    situationsFr: 'Accompagnement pratique, explication étape par étape, soutien.',
  },
];

export const EMOTION_TRIGGERS_FR: Array<{ id: string; symbol: string; labelFr: string }> = [
  { id: 'bruit', symbol: '🔊', labelFr: 'Trop de bruit' },
  { id: 'lumiere', symbol: '💡', labelFr: 'Lumière trop vive' },
  { id: 'foule', symbol: '👥', labelFr: 'Trop de monde' },
  { id: 'imprevu', symbol: '🔀', labelFr: 'Un changement imprévu' },
  { id: 'vitesse', symbol: '⏩', labelFr: 'Tout va trop vite' },
  { id: 'douleur_trig', symbol: '🩹', labelFr: 'Une douleur physique' },
  { id: 'incompris', symbol: '💬', labelFr: 'Difficulté à me faire comprendre' },
  { id: 'fatigue_trig', symbol: '🪫', labelFr: 'Manque de repos' },
  { id: 'contact', symbol: '✋', labelFr: 'Contact physique non souhaité' },
];

export const EMOTION_NEEDS_FR: Array<{ id: string; symbol: string; labelFr: string }> = [
  { id: 'silence', symbol: '🌿', labelFr: 'Du calme et du silence' },
  { id: 'temps', symbol: '⏳', labelFr: 'Plus de temps pour répondre' },
  { id: 'ecrit', symbol: '✍️', labelFr: 'Des explications simples ou écrites' },
  { id: 'pause_n', symbol: '🛋️', labelFr: 'Une pause maintenant' },
  { id: 'seul_n', symbol: '🕊️', labelFr: 'Rester seul quelques minutes' },
  { id: 'presence', symbol: '🤝', labelFr: 'Une présence calme à mes côtés' },
  { id: 'eau_n', symbol: '💧', labelFr: 'Boire de l’eau ou manger' },
  { id: 'sortir_n', symbol: '🌳', labelFr: 'Sortir prendre l’air' },
  { id: 'aide_n', symbol: '📞', labelFr: 'Appeler une personne de confiance' },
];

export interface IllustratedAutonomyStep {
  symbol: string;
  titleFr: string;
  cueFr: string;
  spokenFr: string;
}

export interface IllustratedAutonomySequence {
  id: string;
  symbol: string;
  titleFr: string;
  titleFf: string;
  summaryFr: string;
  steps: IllustratedAutonomyStep[];
}

export const ILLUSTRATED_AUTONOMY_SEQUENCES: IllustratedAutonomySequence[] = [
  {
    id: 'se_preparer',
    symbol: '🌅',
    titleFr: 'Se préparer',
    titleFf: 'Heblaade',
    summaryFr: 'Débuter sa journée ou sa sortie étape par étape, sans précipitation.',
    steps: [
      { symbol: '💧', titleFr: 'Se rafraîchir', cueFr: 'Visage, mains, dents à son rythme.', spokenFr: 'Première étape : se rafraîchir tranquillement.' },
      { symbol: '🧥', titleFr: 'Vérifier la météo', cueFr: 'Choisir une tenue confortable adaptée.', spokenFr: 'Deuxième étape : vérifier le temps pour choisir une tenue confortable.' },
      { symbol: '🎒', titleFr: 'Rassembler ses essentiels', cueFr: 'Clés, téléphone, lunettes, casque ou papiers.', spokenFr: 'Troisième étape : vérifier ses clés, son téléphone et ses affaires essentielles.' },
      { symbol: '🌿', titleFr: 'Souffler avant de partir', cueFr: 'Une respiration calme avant d’ouvrir la porte.', spokenFr: 'Dernière étape : prendre une inspiration calme avant de partir.' },
    ],
  },
  {
    id: 'shabiller',
    symbol: '👕',
    titleFr: 'S’habiller',
    titleFf: 'Ɓornaade',
    summaryFr: 'Choisir des vêtements confortables qui respectent ses sensibilités tactiles.',
    steps: [
      { symbol: '🧺', titleFr: 'Sortir les vêtements à l’avance', cueFr: 'Poser chaque pièce dans l’ordre sur le lit ou la chaise.', spokenFr: 'Poser les vêtements dans l’ordre avant de commencer.' },
      { symbol: '🧵', titleFr: 'Vérifier le confort des matières', cueFr: 'Tissus doux, sans étiquette irritante ni couture gênante.', spokenFr: 'Vérifier que la matière est douce et confortable.' },
      { symbol: '🪑', titleFr: 'S’asseoir si besoin', cueFr: 'S’habiller assis évite les pertes d’équilibre et la fatigue.', spokenFr: 'S’asseoir sur une chaise stable pour s’habiller en sécurité.' },
      { symbol: '👟', titleFr: 'Chaussures stables', cueFr: 'Prendre son temps pour ajuster ses chaussures.', spokenFr: 'Mettre des chaussures confortables et stables.' },
    ],
  },
  {
    id: 'prendre_repas',
    symbol: '🍽️',
    titleFr: 'Prendre un repas',
    titleFf: 'Ñaamde',
    summaryFr: 'S’installer au calme pour se nourrir et s’hydrater confortablement.',
    steps: [
      { symbol: '🧼', titleFr: 'Se laver les mains', cueFr: 'Eau tiède et savon doux.', spokenFr: 'Se laver les mains avant le repas.' },
      { symbol: '🥣', titleFr: 'Préparer son assiette', cueFr: 'Choisir des textures et saveurs appréciées et sûres.', spokenFr: 'Préparer une assiette avec des aliments appréciés et adaptés.' },
      { symbol: '💧', titleFr: 'Poser un verre d’eau', cueFr: 'Garder de l’eau à portée de main.', spokenFr: 'Garder un verre d’eau près de soi.' },
      { symbol: '⏳', titleFr: 'Manger à son rythme', cueFr: 'Sans précipitation, dans un endroit calme.', spokenFr: 'Prendre le temps de manger calmement.' },
    ],
  },
  {
    id: 'faire_courses',
    symbol: '🛍️',
    titleFr: 'Faire ses courses',
    titleFf: 'Soodde e luumo',
    summaryFr: 'Garder ses repères dans un magasin ou au marché, même quand il y a du monde.',
    steps: [
      { symbol: '📝', titleFr: 'Préparer une liste illustrée', cueFr: '3 à 6 articles essentiels pour éviter la surcharge.', spokenFr: 'Préparer sa liste avant d’entrer au magasin.' },
      { symbol: '🎧', titleFr: 'Protéger son confort sensoriel', cueFr: 'Casque anti-bruit ou heures plus calmes si possible.', spokenFr: 'Mettre son casque ou choisir une heure calme si nécessaire.' },
      { symbol: '🧮', titleFr: 'Vérifier le prix', cueFr: 'Prendre le temps de lire l’étiquette ou demander par écrit.', spokenFr: 'Vérifier le prix ou utiliser la calculatrice gratuite de Pulaar.' },
      { symbol: '💳', titleFr: 'Payer tranquillement', cueFr: 'Montrer la carte « Laissez-moi du temps » si besoin.', spokenFr: 'Payer à son rythme sans précipitation.' },
    ],
  },
  {
    id: 'prendre_transports',
    symbol: '🚌',
    titleFr: 'Prendre les transports',
    titleFf: 'Yah-ngartaa',
    summaryFr: 'Se déplacer en bus, train ou taxi avec des repères visuels simples.',
    steps: [
      { symbol: '🗺️', titleFr: 'Noter départ et arrêt', cueFr: 'Écrire le nom de l’arrêt final sur son écran ou un papier.', spokenFr: 'Garder le nom exact de son arrêt sous les yeux.' },
      { symbol: '🎫', titleFr: 'Préparer son titre', cueFr: 'Avoir son billet ou sa carte facilement accessible.', spokenFr: 'Préparer son titre de transport avant la montée.' },
      { symbol: '💺', titleFr: 'Demander une place assise', cueFr: 'Utiliser la voix Pulaar si la station debout est difficile.', spokenFr: 'Demander une place assise si nécessaire.' },
      { symbol: '🔔', titleFr: 'Anticiper la descente', cueFr: 'Repérer l’arrêt précédent pour descendre sereinement.', spokenFr: 'Se préparer calmement juste avant son arrêt.' },
    ],
  },
  {
    id: 'preparer_rdv',
    symbol: '🩺',
    titleFr: 'Préparer un rendez-vous',
    titleFf: 'Heblaade fodde',
    summaryFr: 'Arriver serein chez le médecin, à la mairie ou à un entretien.',
    steps: [
      { symbol: '📂', titleFr: 'Rassembler ses documents', cueFr: 'Pièce d’identité, ordonnance ou convocation dans une pochette.', spokenFr: 'Mettre tous les papiers utiles dans une seule pochette.' },
      { symbol: '🪪', titleFr: 'Ouvrir son Passeport Pulaar', cueFr: 'Montrer comment vous préférez communiquer.', spokenFr: 'Garder son Passeport de communication prêt sur l’écran.' },
      { symbol: '❓', titleFr: 'Noter 2 questions clés', cueFr: 'Écrire à l’avance ce que l’on veut demander.', spokenFr: 'Noter à l’avance les questions importantes à poser.' },
      { symbol: '✍️', titleFr: 'Demander un résumé écrit', cueFr: 'Repartir avec les dates et consignes écrites clairement.', spokenFr: 'Demander que les informations importantes soient notées par écrit.' },
    ],
  },
  {
    id: 'decouvrir_metier',
    symbol: '🛠️',
    titleFr: 'Découvrir un métier',
    titleFf: 'Anndude golle',
    summaryFr: 'Explorer des métiers concrets et identifier ses propres talents.',
    steps: [
      { symbol: '👀', titleFr: 'Observer les gestes', cueFr: 'Regarder comment le métier se pratique au quotidien.', spokenFr: 'Observer les gestes et les outils du métier.' },
      { symbol: '🌟', titleFr: 'Repérer ses forces', cueFr: 'Précision, sens artistique, patience, écoute ou logique.', spokenFr: 'Identifier ses propres forces et centres d’intérêt.' },
      { symbol: '🌿', titleFr: 'Vérifier l’environnement', cueFr: 'Lieu calme, lumière, rythme, travail seul ou en équipe.', spokenFr: 'Vérifier si l’environnement de travail correspond à son confort.' },
      { symbol: '🤝', titleFr: 'Échanger sur les adaptations', cueFr: 'Des aménagements simples permettent souvent d’exercer pleinement.', spokenFr: 'Demander quels aménagements simples facilitent le travail.' },
    ],
  },
  {
    id: 'organiser_journee',
    symbol: '🗓️',
    titleFr: 'Organiser sa journée',
    titleFf: 'Yuɓɓinde ñalawma',
    summaryFr: 'Créer des repères clairs sans surcharger son énergie.',
    steps: [
      { symbol: '1️⃣', titleFr: 'Choisir 1 à 3 priorités', cueFr: 'Inutile de tout faire le même jour.', spokenFr: 'Choisir au maximum trois priorités réalistes pour la journée.' },
      { symbol: '⏸️', titleFr: 'Prévoir des pauses', cueFr: 'Placer un vrai moment de calme entre deux activités.', spokenFr: 'Inscrire des moments de pause dans le programme.' },
      { symbol: '🔀', titleFr: 'Prévoir un plan B simple', cueFr: 'Si la fatigue arrive, on peut reporter sans culpabilité.', spokenFr: 'Savoir que l’on peut reporter une tâche en cas de fatigue.' },
      { symbol: '✅', titleFr: 'Valoriser ce qui est fait', cueFr: 'Cocher chaque étape accomplie avec bienveillance.', spokenFr: 'Reconnaître chaque étape réussie à son rythme.' },
    ],
  },
  {
    id: 'comprendre_situation',
    symbol: '🧭',
    titleFr: 'Comprendre une situation nouvelle',
    titleFf: 'Faamde ngonka kesa',
    summaryFr: 'Apprivoiser un imprévu ou un lieu inconnu en 4 repères rassurants.',
    steps: [
      { symbol: '📍', titleFr: 'Où suis-je ? Qui est là ?', cueFr: 'Identifier une personne repère et la sortie calme.', spokenFr: 'Repérer le lieu, la personne de confiance et un coin calme.' },
      { symbol: '⏳', titleFr: 'Que va-t-il se passer ?', cueFr: 'Demander les 2 ou 3 prochaines étapes simplement.', spokenFr: 'Demander qu’on explique simplement ce qui va se passer ensuite.' },
      { symbol: '✋', titleFr: 'J’ai le droit de dire pause', cueFr: 'Utiliser la carte « Laissez-moi du temps ».', spokenFr: 'Se rappeler que l’on a toujours le droit de demander une pause.' },
      { symbol: '🌿', titleFr: 'Revenir à un repère connu', cueFr: 'Respiration, objet familier ou message à un proche.', spokenFr: 'Revenir à un repère familier et rassurant.' },
    ],
  },
  {
    id: 'exprimer_choix',
    symbol: '✨',
    titleFr: 'Exprimer ses choix',
    titleFf: 'Hollude cuɓol mum',
    summaryFr: 'Affirmer librement son accord, son refus ou sa préférence.',
    steps: [
      { symbol: '💭', titleFr: 'Prendre un instant pour sentir', cueFr: 'Est-ce que j’en ai envie maintenant ?', spokenFr: 'Prendre un moment pour écouter ce que je veux vraiment.' },
      { symbol: '🖼️', titleFr: 'Choisir son support', cueFr: 'Parole, pictogramme, texte en grand ou geste.', spokenFr: 'Choisir le moyen le plus simple pour exprimer mon choix.' },
      { symbol: '✅', titleFr: 'Dire Oui, Non ou Plus tard', cueFr: 'Chaque réponse mérite d’être respectée.', spokenFr: 'Exprimer clairement oui, non, ou plus tard.' },
      { symbol: '🛡️', titleFr: 'Mon choix m’appartient', cueFr: 'Personne ne doit décider à ma place sans mon accord.', spokenFr: 'Mon choix et mon consentement doivent être respectés.' },
    ],
  },
  {
    id: 'demander_aide',
    symbol: '🤝',
    titleFr: 'Demander de l’aide',
    titleFf: 'Ɗaɓɓude ballal',
    summaryFr: 'Solliciter du soutien clairement tout en restant acteur de la situation.',
    steps: [
      { symbol: '🎯', titleFr: 'Préciser ce dont j’ai besoin', cueFr: 'Porter un objet, lire un panneau, trouver un chemin ou appeler.', spokenFr: 'Identifier exactement l’aide utile.' },
      { symbol: '👤', titleFr: 'Choisir un interlocuteur sûr', cueFr: 'Proche, personnel d’accueil ou soignant.', spokenFr: 'S’adresser à une personne de confiance ou d’accueil.' },
      { symbol: '🔊', titleFr: 'Montrer ou faire lire la carte', cueFr: 'Laisser Pulaar prononcer la demande si besoin.', spokenFr: 'J’ai besoin d’aide, s’il vous plaît.' },
      { symbol: '🙏', titleFr: 'Préciser comment aider', cueFr: 'Dire si l’on préfère faire ensemble plutôt que laisser faire.', spokenFr: 'Merci de m’aider sans agir sans me prévenir.' },
    ],
  },
];

export interface AudioDescribedLandscape {
  id: string;
  imageKey: 'sahel' | 'djenne' | 'oasis' | 'adamaoua' | 'lalibela';
  titleFr: string;
  titleFf: string;
  regionFr: string;
  ambientFreqHz: number;
  ambientCaptionFr: string;
  audioDescriptionFr: string;
  sensoryCuesFr: string[];
}

export const AUDIO_DESCRIBED_LANDSCAPES: AudioDescribedLandscape[] = [
  {
    id: 'sahel_sunset',
    imageKey: 'sahel',
    titleFr: 'Crépuscule doré sur le Sahel',
    titleFf: 'Future kaŋŋe e Sahel',
    regionFr: 'Afrique de l’Ouest',
    ambientFreqHz: 196,
    ambientCaptionFr: 'Souffle grave et régulier évoquant la brise du soir (son doux optionnel)',
    audioDescriptionFr:
      'Devant vous s’étend une vaste plaine dorée au coucher du soleil. Des baobabs majestueux dessinent leurs silhouettes calmes sur un ciel ambré et chaud. La lumière décline lentement, apportant une fraîcheur paisible et le silence apaisant de la fin de journée.',
    sensoryCuesFr: ['Lumière dorée et chaude', 'Souffle lent du vent du soir', 'Espace ouvert et paisible'],
  },
  {
    id: 'oasis_palm',
    imageKey: 'oasis',
    titleFr: 'Oasis sereine et palmeraie',
    titleFf: 'Ndiyam e leɗɗe tamaaro',
    regionFr: 'Afrique du Nord & Sahara',
    ambientFreqHz: 220,
    ambientCaptionFr: 'Note douce et continue évoquant l’eau calme d’une oasis',
    audioDescriptionFr:
      'Au cœur des dunes ocres repose une oasis bordée de palmiers verts. L’eau reflète la lumière douce du ciel comme un miroir immobile. À l’ombre des palmes, l’air est frais, silencieux et protecteur.',
    sensoryCuesFr: ['Fraîcheur de l’ombre', 'Reflet calme de l’eau', 'Contraste vert profond et sable doré'],
  },
  {
    id: 'adamaoua_hills',
    imageKey: 'adamaoua',
    titleFr: 'Collines verdoyantes de l’Adamaoua',
    titleFf: 'Tuldude Adamaawa',
    regionFr: 'Afrique Centrale',
    ambientFreqHz: 246.94,
    ambientCaptionFr: 'Harmonie feutrée évoquant les hauts plateaux calmes',
    audioDescriptionFr:
      'Des collines douces couvertes d’herbe verte ondulent jusqu’à l’horizon baigné de brume légère. La lumière naturelle glisse lentement sur les pentes, offrant un sentiment d’espace, de respiration profonde et de sérénité.',
    sensoryCuesFr: ['Horizon vaste et apaisant', 'Vert profond reposant pour les yeux', 'Air pur des plateaux'],
  },
  {
    id: 'lalibela_highlands',
    imageKey: 'lalibela',
    titleFr: 'Hauts plateaux de Lalibela',
    titleFf: 'Kaaƴe e tulde Fuɗnaange',
    regionFr: 'Afrique de l’Est',
    ambientFreqHz: 261.63,
    ambientCaptionFr: 'Résonance douce et stable évoquant la pierre ancienne',
    audioDescriptionFr:
      'Sous un ciel clair, les hauts plateaux d’Afrique de l’Est révèlent des pierres sculptées par les siècles et des vallées baignées de soleil matinal. Tout évoque la stabilité, la mémoire et la paix intérieure.',
    sensoryCuesFr: ['Stabilité de la pierre', 'Lumière claire du matin', 'Calme majestueux'],
  },
  {
    id: 'djenne_sahel',
    imageKey: 'djenne',
    titleFr: 'Terre dorée de Djenné',
    titleFf: 'Leɗɗe e mahdi Jenne',
    regionFr: 'Boucle du Niger',
    ambientFreqHz: 174.61,
    ambientCaptionFr: 'Bourdonnement très doux évoquant la chaleur tranquille de la terre',
    audioDescriptionFr:
      'Les murs en terre ocre de Djenné captent les derniers rayons dorés du soleil. L’architecture arrondie et chaleureuse dégage une impression d’abri, de solidarité humaine et d’harmonie intemporelle.',
    sensoryCuesFr: ['Teintes chaudes de terre et d’or', 'Architecture protectrice', 'Présence humaine apaisée'],
  },
];

export interface ReassuringVisualStory {
  id: string;
  titleFr: string;
  subtitleFr: string;
  panels: Array<{
    symbol: string;
    captionFr: string;
    spokenFr: string;
  }>;
}

export const REASSURING_VISUAL_STORIES: ReassuringVisualStory[] = [
  {
    id: 'trop_de_bruit_story',
    titleFr: 'Quand le monde devient trop bruyant',
    subtitleFr: 'Retrouver son calme en images',
    panels: [
      { symbol: '🔊', captionFr: 'Il y a beaucoup de sons autour de moi. Je sens que cela m’épuise.', spokenFr: 'Quand il y a beaucoup de bruit autour de moi, je peux sentir une fatigue ou une tension.' },
      { symbol: '✋', captionFr: 'J’ai le droit de m’arrêter et de montrer ma carte « Besoin de calme ».', spokenFr: 'J’ai tout à fait le droit de m’arrêter et de montrer ma carte Besoin de calme.' },
      { symbol: '🌿', captionFr: 'Je vais dans un endroit plus silencieux ou je mets mon casque.', spokenFr: 'Je m’installe dans un lieu plus silencieux ou je mets mon casque.' },
      { symbol: '🌅', captionFr: 'Je respire lentement. Mon calme revient petit à petit, à mon rythme.', spokenFr: 'Je respire lentement. Le calme revient petit à petit, à mon rythme.' },
    ],
  },
  {
    id: 'changement_imprevu_story',
    titleFr: 'Apprivoiser un imprévu',
    subtitleFr: 'Rester serein quand le programme change',
    panels: [
      { symbol: '🗓️', captionFr: 'Quelque chose de prévu vient de changer. C’est normal d’être surpris.', spokenFr: 'Quand un programme change à l’improviste, il est tout à fait normal d’être surpris.' },
      { symbol: '⏳', captionFr: 'Je demande un petit moment pour comprendre la nouvelle étape.', spokenFr: 'Je peux demander quelques instants pour comprendre ce qui change.' },
      { symbol: '✍️', captionFr: 'On note simplement ce qui reste pareil et ce qui change.', spokenFr: 'Je repère ce qui reste pareil et ce qui change.' },
      { symbol: '💛', captionFr: 'Je retrouve mes repères et j’avance à mon propre rythme.', spokenFr: 'Je retrouve mes repères tranquillement et j’avance à mon rythme.' },
    ],
  },
  {
    id: 'dire_non_story',
    titleFr: 'Respecter mes limites',
    subtitleFr: 'Mon accord compte toujours',
    panels: [
      { symbol: '💭', captionFr: 'On me propose quelque chose, mais je ne me sens pas à l’aise.', spokenFr: 'Si une proposition ou un contact ne me met pas à l’aise, j’écoute mon ressenti.' },
      { symbol: '🛑', captionFr: 'Je peux dire Non, montrer une image ou demander de s’arrêter.', spokenFr: 'Je peux dire Non ou montrer la carte Ne me touchez pas.' },
      { symbol: '🤝', captionFr: 'Si quelqu’un insiste, je peux appeler une personne de confiance.', spokenFr: 'Si quelqu’un ne respecte pas mon refus, je préviens une personne de confiance.' },
      { symbol: '🛡️', captionFr: 'Mes limites et ma dignité sont toujours protégées.', spokenFr: 'Mes limites, mon corps et ma dignité méritent toujours le respect.' },
    ],
  },
];

export interface VisualStoryPuzzle {
  id: string;
  titleFr: string;
  steps: Array<{
    stepNumber: number;
    symbol: string;
    labelFr: string;
  }>;
}

export const VISUAL_STORY_PUZZLES: VisualStoryPuzzle[] = [
  {
    id: 'story_the',
    titleFr: 'Préparer un thé chaud',
    steps: [
      { stepNumber: 1, symbol: '💧', labelFr: 'Remplir la théière d’eau propre' },
      { stepNumber: 2, symbol: '🔥', labelFr: 'Faire chauffer l’eau doucement' },
      { stepNumber: 3, symbol: '🌿', labelFr: 'Ajouter les feuilles de thé et la menthe' },
      { stepNumber: 4, symbol: '🍵', labelFr: 'Servir dans les verres et savourer' },
    ],
  },
  {
    id: 'story_sortie',
    titleFr: 'Sortir prendre le bus sereinement',
    steps: [
      { stepNumber: 1, symbol: '🎒', labelFr: 'Vérifier son sac, ses clés et son ticket' },
      { stepNumber: 2, symbol: '🚏', labelFr: 'Attendre à l’arrêt en vérifiant le numéro' },
      { stepNumber: 3, symbol: '🚌', labelFr: 'Monter et s’installer sur une place assise' },
      { stepNumber: 4, symbol: '🏠', labelFr: 'Descendre à son arrêt et rejoindre sa destination' },
    ],
  },
  {
    id: 'story_jardin',
    titleFr: 'Faire pousser une plante',
    steps: [
      { stepNumber: 1, symbol: '🪴', labelFr: 'Préparer un pot avec de la bonne terre' },
      { stepNumber: 2, symbol: '🌱', labelFr: 'Planter la graine délicatement' },
      { stepNumber: 3, symbol: '💧', labelFr: 'Arroser régulièrement à la lumière douce' },
      { stepNumber: 4, symbol: '🌺', labelFr: 'Observer la plante grandir et fleurir' },
    ],
  },
];

export interface EmotionRecognitionScene {
  id: string;
  symbol: string;
  sceneFr: string;
  correctEmotionId: string;
  options: Array<{ emotionId: string; labelFr: string; symbol: string }>;
  gentleExplanationFr: string;
}

export const EMOTION_RECOGNITION_SCENES: EmotionRecognitionScene[] = [
  {
    id: 'er-1',
    symbol: '🔊👥',
    sceneFr: 'Dans une salle très bruyante avec des lumières qui clignotent, Aminata met ses mains sur ses oreilles et cherche un coin calme.',
    correctEmotionId: 'surcharge_sensorielle',
    options: [
      { emotionId: 'surcharge_sensorielle', labelFr: 'Surcharge sensorielle', symbol: '🌊' },
      { emotionId: 'joie', labelFr: 'Joie', symbol: '😊' },
      { emotionId: 'bien_etre', labelFr: 'Bien-être', symbol: '💚' },
    ],
    gentleExplanationFr: 'Trop de bruit et de lumière en même temps peuvent provoquer une surcharge sensorielle : un lieu calme aide à souffler.',
  },
  {
    id: 'er-2',
    symbol: '💌🤗',
    sceneFr: 'Mamadou reçoit un message chaleureux d’un ami qu’il n’avait pas vu depuis longtemps et sourit largement.',
    correctEmotionId: 'joie',
    options: [
      { emotionId: 'tristesse', labelFr: 'Tristesse', symbol: '😢' },
      { emotionId: 'joie', labelFr: 'Joie', symbol: '😊' },
      { emotionId: 'peur', labelFr: 'Peur', symbol: '😨' },
    ],
    gentleExplanationFr: 'Retrouver un proche ou recevoir une bonne nouvelle suscite souvent de la joie.',
  },
  {
    id: 'er-3',
    symbol: '❓📋',
    sceneFr: 'Au guichet, on donne trois consignes très vite sans rien écrire. Oumar hésite et ne sait pas par où commencer.',
    correctEmotionId: 'incomprehension',
    options: [
      { emotionId: 'incomprehension', labelFr: 'Incompréhension', symbol: '🤔' },
      { emotionId: 'colere', labelFr: 'Colère', symbol: '😠' },
      { emotionId: 'joie', labelFr: 'Joie', symbol: '😊' },
    ],
    gentleExplanationFr: 'Lorsque les explications vont trop vite, on peut ressentir de l’incompréhension : demander par écrit aide beaucoup.',
  },
  {
    id: 'er-4',
    symbol: '🛋️🪫',
    sceneFr: 'Après une longue journée de démarches, Fatou a les yeux lourds et a besoin de s’allonger tranquillement.',
    correctEmotionId: 'fatigue',
    options: [
      { emotionId: 'fatigue', labelFr: 'Fatigue', symbol: '😴' },
      { emotionId: 'peur', labelFr: 'Peur', symbol: '😨' },
      { emotionId: 'colere', labelFr: 'Colère', symbol: '😠' },
    ],
    gentleExplanationFr: 'Écouter sa fatigue permet de prendre une vraie pause avant l’épuisement.',
  },
  {
    id: 'er-5',
    symbol: '🌿🕊️',
    sceneFr: 'Assis à l’ombre d’un arbre, sans bruit fort, Ibrahima respire lentement et se sent apaisé.',
    correctEmotionId: 'bien_etre',
    options: [
      { emotionId: 'anxiete', labelFr: 'Anxiété', symbol: '🌧️' },
      { emotionId: 'bien_etre', labelFr: 'Bien-être', symbol: '💚' },
      { emotionId: 'frustration', labelFr: 'Frustration', symbol: '😣' },
    ],
    gentleExplanationFr: 'Un environnement calme et respectueux favorise le bien-être et la sérénité.',
  },
];

export interface AuditoryRecognitionSound {
  id: string;
  symbol: string;
  labelFr: string;
  captionFr: string;
  notesHz: number[];
  noteDurationSec: number;
}

export const AUDITORY_RECOGNITION_SOUNDS: AuditoryRecognitionSound[] = [
  {
    id: 'kora_arp',
    symbol: '🪕',
    labelFr: 'Kora douce (notes montantes)',
    captionFr: 'Trois notes douces ascendantes évoquant une harpe-luth kora',
    notesHz: [261.63, 329.63, 392.0],
    noteDurationSec: 0.34,
  },
  {
    id: 'pluie_gouttes',
    symbol: '💧',
    labelFr: 'Gouttes de pluie calmes',
    captionFr: 'Deux notes cristallines espacées évoquant la pluie douce',
    notesHz: [523.25, 440.0],
    noteDurationSec: 0.25,
  },
  {
    id: 'vent_sahel',
    symbol: '🌬️',
    labelFr: 'Souffle grave du vent',
    captionFr: 'Son grave et long évoquant la brise calme sur la plaine',
    notesHz: [196.0, 220.0],
    noteDurationSec: 0.55,
  },
  {
    id: 'oiseau_matin',
    symbol: '🕊️',
    labelFr: 'Chant d’oiseau au matin',
    captionFr: 'Petit motif aigu et léger de trois notes rapides',
    notesHz: [587.33, 659.25, 587.33],
    noteDurationSec: 0.2,
  },
  {
    id: 'carillon_paix',
    symbol: '🔔',
    labelFr: 'Carillon de sérénité',
    captionFr: 'Accord descendant lent et lumineux',
    notesHz: [440.0, 349.23, 293.66],
    noteDurationSec: 0.4,
  },
];

export interface VisualAssociationItem {
  id: string;
  promptSymbol: string;
  promptLabelFr: string;
  questionFr: string;
  options: Array<{ symbol: string; labelFr: string }>;
  correctIndex: number;
  explanationFr: string;
}

export const VISUAL_ASSOCIATION_ITEMS: VisualAssociationItem[] = [
  {
    id: 'va-1',
    promptSymbol: '🎧',
    promptLabelFr: 'Casque anti-bruit',
    questionFr: 'Dans quelle situation cet objet aide-t-il le plus ?',
    options: [
      { symbol: '🔊', labelFr: 'Quand il y a trop de bruit' },
      { symbol: '🍽️', labelFr: 'Pour couper un fruit' },
      { symbol: '🌧️', labelFr: 'Pour arroser une plante' },
    ],
    correctIndex: 0,
    explanationFr: 'Le casque anti-bruit protège les oreilles et apporte du calme dans un lieu bruyant.',
  },
  {
    id: 'va-2',
    promptSymbol: '🕶️',
    promptLabelFr: 'Lunettes teintées',
    questionFr: 'À quel besoin sensoriel répondent-elles ?',
    options: [
      { symbol: '❄️', labelFr: 'Quand il fait froid' },
      { symbol: '☀️', labelFr: 'Quand la lumière est trop forte' },
      { symbol: '💤', labelFr: 'Pour appeler un ami' },
    ],
    correctIndex: 1,
    explanationFr: 'Les lunettes teintées adoucissent la lumière forte en extérieur ou sous les néons.',
  },
  {
    id: 'va-3',
    promptSymbol: '🩺',
    promptLabelFr: 'Stéthoscope',
    questionFr: 'Avec quel lieu cet objet est-il directement lié ?',
    options: [
      { symbol: '🏥', labelFr: 'Chez le médecin ou à l’hôpital' },
      { symbol: '🚌', labelFr: 'Dans un bus' },
      { symbol: '🎨', labelFr: 'Dans un atelier de peinture' },
    ],
    correctIndex: 0,
    explanationFr: 'Le stéthoscope est utilisé par les médecins et soignants lors des consultations.',
  },
  {
    id: 'va-4',
    promptSymbol: '🪪',
    promptLabelFr: 'Passeport de communication',
    questionFr: 'À quoi sert principalement votre Passeport Pulaar ?',
    options: [
      { symbol: '💬', labelFr: 'Expliquer comment bien communiquer avec moi' },
      { symbol: '⏱️', labelFr: 'Chronométrer une course' },
      { symbol: '🍲', labelFr: 'Cuire un plat' },
    ],
    correctIndex: 0,
    explanationFr: 'Le Passeport de communication aide vos interlocuteurs à respecter votre rythme et vos besoins.',
  },
];

