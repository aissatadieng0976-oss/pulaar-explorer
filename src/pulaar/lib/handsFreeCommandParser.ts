// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type { ActiveTab, UILanguage } from '../types/pulaar';
import type { KnowledgeSectionId } from '../data/universalKnowledge';
import type { LearnSection } from '../components/EducationWorkspace';

export interface HandsFreeContextState {
  lastTopic: string | null;
  lastSpokenText: string | null;
  activeTab: ActiveTab;
  paused: boolean;
}

export type HandsFreeIntent =
  | { type: 'disable_hands_free' }
  | { type: 'stop_speaking' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'repeat' }
  | { type: 'speed_down' }
  | { type: 'speed_up' }
  | { type: 'volume_up' }
  | { type: 'volume_down' }
  | { type: 'go_back' }
  | { type: 'go_home' }
  | { type: 'add_favorite' }
  | { type: 'change_language'; targetLanguage?: UILanguage }
  | { type: 'next_question' }
  | { type: 'continue' }
  | { type: 'show_photos'; topic?: string }
  | { type: 'tell_history'; topic?: string }
  | { type: 'describe_landscape'; topic?: string }
  | { type: 'explain_more'; topic?: string }
  | {
      type: 'search_topic';
      query: string;
      encyclopediaSection: KnowledgeSectionId;
      isVillageOrCity: boolean;
    }
  | {
      type: 'open_alassane_konte';
    }
  | {
      type: 'navigate';
      tab: ActiveTab;
      labelFr: string;
      learnSection?: LearnSection;
      toolSection?: 'calculator' | 'converter' | 'mental' | 'quiz';
      encyclopediaSection?: KnowledgeSectionId;
    }
  | {
      type: 'ask_question';
      prompt: string;
    };

function normalizeSpeech(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, ' ')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Removes optional wake words ("Pulaar", "Dis Pulaar", "Bonjour Pulaar")
 * and polite wrappers ("s'il te plaît", "est-ce que tu peux", "je voudrais")
 * so users can speak naturally without memorizing rigid syntax.
 */
function stripWakeAndPoliteness(raw: string): { cleanRaw: string; normalized: string } {
  let clean = raw.trim();

  // Strip leading wake phrases
  clean = clean.replace(
    /^(?:(?:hey|he|dis|dites|bonjour|bonsoir|salut|ok|okay|all[oô]|merci)\s+)*(?:pulaar|poular|peul|peulh|fulfulde)\b[\s,.:;!?-]*/i,
    ''
  );

  // Strip trailing polite words
  clean = clean.replace(
    /[\s,.:;!?-]*(?:s['’]?il\s+(?:te|vous)\s+pla[iî]t|stp|svp|merci(?:\s+beaucoup)?|please|thank\s+you)[\s.!?]*$/i,
    ''
  );

  // Strip leading polite modal wrappers
  clean = clean.replace(
    /^(?:(?:est[\s-]ce\s+que\s+tu\s+peux|peux[\s-]tu|pourrais[\s-]tu|tu\s+peux|je\s+(?:voudrais|veux|souhaite)(?:\s+que\s+tu)?|veuillez|va|allez)\s+)+/i,
    ''
  );

  clean = clean.trim();
  return {
    cleanRaw: clean || raw.trim(),
    normalized: normalizeSpeech(clean || raw),
  };
}

function cleanExtractedTopic(rawTopic: string): string {
  return rawTopic
    .replace(/[\s,.:;!?-]*(?:s['’]?il\s+(?:te|vous)\s+pla[iî]t|stp|svp|merci|please)[\s.!?]*$/i, '')
    .replace(/^(?:le\s+village\s+de\s+|la\s+ville\s+de\s+|le\s+pays\s+de\s+|l['’]|le\s+|la\s+|les\s+|du\s+|de\s+la\s+|de\s+l['’]|des\s+|de\s+|d['’]|un\s+|une\s+|sur\s+)/i, '')
    .replace(/[?.!,;:]+$/g, '')
    .trim();
}

/**
 * Parses any natural French / Pulaar / English spoken utterance into a structured
 * app command while preserving conversational context.
 */
export function parseHandsFreeCommand(
  rawTranscript: string,
  context: HandsFreeContextState
): HandsFreeIntent | null {
  const trimmed = rawTranscript.trim();
  if (!trimmed || trimmed.length < 2) return null;

  const { cleanRaw, normalized } = stripWakeAndPoliteness(trimmed);
  if (!normalized) return null;

  // 1. Disable hands-free mode completely
  if (
    /\b(desactive|desactiver|quitte|quitter|ferme|fermer|arrete|arreter|coupe|couper)\b.*\b(mains?\s+libres?|ecoute\s+vocale|commande\s+vocale|controle\s+vocal|micro)\b/.test(
      normalized
    ) ||
    /\b(sortir\s+du\s+mode\s+mains?\s+libres?|mode\s+mains?\s+libres?\s+off)\b/.test(normalized)
  ) {
    return { type: 'disable_hands_free' };
  }

  // 2. Resume (works even while paused!)
  if (
    /^(reprends?|reprendre|repartir|on\s+reprend|tu\s+peux\s+reprendre|resume|continue\s+l\s+ecoute)$/.test(
      normalized
    ) ||
    /\b(reprends?|reprendre)\b/.test(normalized)
  ) {
    return { type: 'resume' };
  }

  // If currently paused, only allow resume, continue, go_home, or disable_hands_free
  if (context.paused) {
    if (/\b(continue|continuer|poursuis|poursuivre)\b/.test(normalized)) {
      return { type: 'resume' };
    }
    if (/\b(accueil|home|jaɓɓorgo)\b/.test(normalized)) {
      return { type: 'go_home' };
    }
    return null;
  }

  // 3. Pause / Wait
  if (
    /^(attends?|attendre|pause|fais\s+une\s+pause|met(?:s|tre)?\s+en\s+pause|un\s+instant|patiente|stop\s+un\s+instant)$/.test(
      normalized
    ) ||
    /\b(fais\s+une\s+pause|mets?\s+en\s+pause|attends?\s+un\s+(?:peu|instant|moment))\b/.test(
      normalized
    )
  ) {
    return { type: 'pause' };
  }

  // 4. Stop speaking immediately
  if (
    /^(arrete|arreter|stop|tais\s+toi|silence|chut|coupe\s+la\s+voix|arrete\s+de\s+parler|arrete\s+la\s+lecture)$/.test(
      normalized
    ) ||
    /\b(arrete\s+de\s+parler|arrete\s+la\s+lecture|coupe\s+le\s+son)\b/.test(normalized)
  ) {
    return { type: 'stop_speaking' };
  }

  // 5. Repeat last response
  if (
    /\b(repete|repeter|redis|redire|encore\s+une\s+fois|j\s+ai\s+pas\s+entendu|je\s+n\s+ai\s+pas\s+entendu|repeat)\b/.test(
      normalized
    )
  ) {
    return { type: 'repeat' };
  }

  // 6. Speech Rate Controls
  if (
    /\b(moins\s+vite|ralentis?|ralentir|plus\s+lent(?:ement)?|doucement|slower|parle\s+lentement)\b/.test(
      normalized
    )
  ) {
    return { type: 'speed_down' };
  }
  if (
    /\b(plus\s+vite|accelere|accelerer|plus\s+rapide(?:ment)?|faster)\b/.test(normalized)
  ) {
    return { type: 'speed_up' };
  }

  // 7. Volume Controls
  if (
    /\b(augmente|augmenter|monte|monter|hausse|hausser)\b.*\b(volume|son|voix)\b/.test(
      normalized
    ) ||
    /\b(parle\s+plus\s+fort|plus\s+fort|volume\s+plus\s+haut|volume\s+up)\b/.test(normalized)
  ) {
    return { type: 'volume_up' };
  }
  if (
    /\b(baisse|baisser|diminue|diminuer|reduis|reduire)\b.*\b(volume|son|voix)\b/.test(
      normalized
    ) ||
    /\b(parle\s+moins\s+fort|moins\s+fort|volume\s+plus\s+bas|volume\s+down)\b/.test(normalized)
  ) {
    return { type: 'volume_down' };
  }

  // 8. Go Back & Home
  if (
    /^(retour|revenir|reviens|arriere|reviens\s+en\s+arriere|retour\s+en\s+arriere|page\s+precedente|precedent|back)$/.test(
      normalized
    ) ||
    /\b(reviens?\s+en\s+arriere|page\s+precedente|retourne\s+en\s+arriere)\b/.test(normalized)
  ) {
    return { type: 'go_back' };
  }
  if (
    /^(accueil|page\s+d\s+accueil|menu\s+principal|debut|home|jaɓɓorgo|jabborgol)$/.test(
      normalized
    ) ||
    /\b(va\s+a\s+l\s+accueil|retour(?:ne)?\s+a\s+l\s+accueil|ouvre\s+l\s+accueil|ecran\s+d\s+accueil)\b/.test(
      normalized
    )
  ) {
    return { type: 'go_home' };
  }

  // 9. Add to Favorites
  if (
    /\b(ajoute|ajouter|enregistre|enregistrer|sauvegarde|sauvegarder|mets|mettre)\b.*\b(favoris?|favori)\b/.test(
      normalized
    ) ||
    /^(favori|favoris|add\s+to\s+favorites)$/.test(normalized)
  ) {
    return { type: 'add_favorite' };
  }

  // 10. Change Language
  if (
    /\b(change|changer|passe|passer|mets|mettre|parle|parler)\b.*\b(langue|pulaar|poular|peul|francais|anglais|english|arabe|arabic|chinois|mandarin|russe|russian)\b/.test(
      normalized
    ) ||
    /^(change\s+de\s+langue|changer\s+de\s+langue|switch\s+language)$/.test(normalized)
  ) {
    if (/\b(pulaar|poular|peul|fulfulde)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'ff' };
    }
    if (/\b(francais|french)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'fr' };
    }
    if (/\b(anglais|english)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'en' };
    }
    if (/\b(arabe|arabic)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'ar' };
    }
    if (/\b(chinois|chinese|mandarin)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'zh' };
    }
    if (/\b(russe|russian)\b/.test(normalized)) {
      return { type: 'change_language', targetLanguage: 'ru' };
    }
    return { type: 'change_language' };
  }

  // 11. Next Question / Continue
  if (
    /\b(question\s+suivante|autre\s+question|prochaine\s+question|next\s+question|suivante?)\b/.test(
      normalized
    )
  ) {
    return { type: 'next_question' };
  }
  if (
    /^(continue|continuer|poursuis|poursuivre|la\s+suite|suite|vas\s+y|allez\s+continue)$/.test(
      normalized
    )
  ) {
    return { type: 'continue' };
  }

  // 12. Featured Person: Alassane Konte
  if (/\b(alassane\s+konte|konte\s+alassane|enseignant\s+(?:de\s+|en\s+)?pulaar|cours\s+de\s+pulaar\s+en\s+ligne)\b/.test(normalized)) {
    return { type: 'open_alassane_konte' };
  }

  // 13. Context-aware follow-ups (Photos, History, Landscape Description, Explain)
  const photosMatch = cleanRaw.match(
    /(?:montre(?:-moi)?|affiche(?:-moi)?|voir|ouvre|regarde(?:r)?)\s+(?:les\s+|des\s+|ses\s+)?(?:photographies?|photos?|images?|galerie)(?:\s+(?:de|du|de\s+la|de\s+l['’]|des|d['’])\s+(.+))?/i
  );
  if (
    photosMatch ||
    /\b(les\s+photographies?|les\s+photos?|les\s+images?|show\s+photos?)\b/.test(normalized)
  ) {
    const explicitTopic = photosMatch?.[1] ? cleanExtractedTopic(photosMatch[1]) : undefined;
    return { type: 'show_photos', topic: explicitTopic || context.lastTopic || undefined };
  }

  const historyMatch = cleanRaw.match(
    /(?:raconte(?:-moi)?|parle(?:-moi)?\s+de|dis(?:-moi)?|explique(?:-moi)?)\s+(?:son\s+|leur\s+|l['’])?histoire(?:\s+(?:de|du|de\s+la|de\s+l['’]|des|d['’])\s+(.+))?/i
  );
  if (
    historyMatch ||
    /\b(son\s+histoire|raconte(?:\s+moi)?\s+(?:son\s+|l\s+)?histoire|tell\s+(?:me\s+)?(?:its|the)\s+history)\b/.test(
      normalized
    )
  ) {
    const explicitTopic = historyMatch?.[1] ? cleanExtractedTopic(historyMatch[1]) : undefined;
    return { type: 'tell_history', topic: explicitTopic || context.lastTopic || undefined };
  }

  const describeMatch = cleanRaw.match(
    /(?:d[eé]cris(?:-moi)?|d[eé]crire)\s+(?:ce\s+paysage|le\s+paysage|cette\s+image|la\s+photo|les\s+photos|ce\s+lieu|cet\s+endroit|(.+))/i
  );
  if (
    describeMatch ||
    /\b(decris(?:\s+moi)?\s+(?:ce\s+|le\s+)?paysage|decris(?:\s+moi)?\s+(?:cette\s+|l\s+)?image|audio\s*description)\b/.test(
      normalized
    )
  ) {
    const candidate = describeMatch?.[1] ? cleanExtractedTopic(describeMatch[1]) : undefined;
    return {
      type: 'describe_landscape',
      topic: candidate || context.lastTopic || undefined,
    };
  }

  const explainMatch = cleanRaw.match(
    /^(?:explique(?:-moi)?|dis-m['’]en\s+plus|d[eé]veloppe|approfondis)(?:\s+(?:sur|cela|[cç]a|(.+)))?$/i
  );
  if (explainMatch || /^(explique|explique\s+moi|expliquer|dis\s+m\s+en\s+plus)$/.test(normalized)) {
    const candidate = explainMatch?.[1] ? cleanExtractedTopic(explainMatch[1]) : undefined;
    return { type: 'explain_more', topic: candidate || context.lastTopic || undefined };
  }

  // 14. Search command ("cherche-moi le village de Sadel", "recherche Dakar", "trouve le Sénégal")
  const searchMatch = cleanRaw.match(
    /(?:cherche(?:-moi)?|recherche(?:-moi)?|trouve(?:-moi)?|chercher|rechercher|trouver|parle(?:-moi)?\s+de|parle(?:-moi)?\s+du|parle(?:-moi)?\s+d['’]|fais\s+une\s+recherche\s+sur|search(?:\s+for)?)\s+(.+)/i
  );
  if (searchMatch && searchMatch[1]) {
    const rawSubject = searchMatch[1].trim();
    const normSubject = normalizeSpeech(rawSubject);
    const isVillageOrCity = /\b(village|ville|quartier|commune|departement|region|fouta|sadel|matam|podor|dakar|saint\s+louis|kaolack|tambacounda|bakel|kanel|ourossogui)\b/.test(
      normSubject
    );
    const cleaned = cleanExtractedTopic(rawSubject);
    if (cleaned.length >= 2) {
      let encyclopediaSection: KnowledgeSectionId = isVillageOrCity ? 'villes' : 'pays';
      if (/\b(animal|animaux|lion|elephant|oiseau|vache|cheval|daaba)\b/.test(normSubject)) {
        encyclopediaSection = 'animaux';
      } else if (/\b(fruit|legume|mangue|banane|objet|calebasse|outil)\b/.test(normSubject)) {
        encyclopediaSection = 'fruits_objets';
      } else if (/\b(saison|mois|jour|lundi|janvier|hivernage)\b/.test(normSubject)) {
        encyclopediaSection = 'temps_saisons';
      } else if (/\b(metier|artisan|forgeron|berger|medecin|enseignant|pecheur)\b/.test(normSubject)) {
        encyclopediaSection = 'metiers';
      }
      return {
        type: 'search_topic',
        query: cleaned,
        encyclopediaSection,
        isVillageOrCity,
      };
    }
  }

  // 15. Direct Workspace Navigation Commands
  if (/\b(papa\s+malick|malick\s+dieng|musee|musiyum|hommage)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'museum', labelFr: 'Hommage à Papa Malick Dieng' };
  }
  if (/\b(lettre\s+ouverte|eeh|education\s+emotionnelle|aissata\s+konte)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'open_letter', labelFr: 'Lettre Ouverte EEH' };
  }
  if (/\b(convertisseur\s+de\s+monnaie|convertir\s+(?:de\s+la\s+)?monnaie|change\s+de\s+devise|devises?)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'tools',
      toolSection: 'converter',
      labelFr: 'Convertisseur de monnaie',
    };
  }
  if (/\b(calcul\s+mental|hiisa\s+hakkille)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'tools',
      toolSection: 'mental',
      labelFr: 'Calcul Mental',
    };
  }
  if (/\b(caisse|rendu\s+de\s+monnaie|calculatrice)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'tools',
      toolSection: 'calculator',
      labelFr: 'Caisse & Rendu de monnaie',
    };
  }
  if (/\b(quiz|quizz|questionnaire|yeewndo)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'tools',
      toolSection: 'quiz',
      labelFr: 'Quiz Infinis',
    };
  }
  if (/\b(animaux|animal|daabaaji)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'learn',
      learnSection: 'animaux',
      labelFr: 'Animaux du monde',
    };
  }
  if (/\b(saisons?|jours?|mois|calendrier|dumunnaaji)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'learn',
      learnSection: 'temps_saisons',
      labelFr: 'Saisons, Jours & Mois',
    };
  }
  if (/\b(fruits?|legumes?|objets?|bibbe\s+ledde)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'learn',
      learnSection: 'fruits_objets',
      labelFr: 'Fruits, Légumes & Objets',
    };
  }
  if (/\b(metiers?|savoir\s+faire|artisanat|golle)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'learn',
      learnSection: 'metiers',
      labelFr: 'Métiers & Savoir-faire',
    };
  }
  if (/\b(traduire|traduction|traducteur|firo|translate)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'translate', labelFr: 'Traduire' };
  }
  if (/\b(encyclopedie|pays\s+du\s+monde|195\s+pays|atlas|villages?)\b/.test(normalized)) {
    return {
      type: 'navigate',
      tab: 'encyclopedia',
      encyclopediaSection: 'pays',
      labelFr: 'Encyclopédie Universelle',
    };
  }
  if (/\b(patrimoine|culture\s+peule|afrique|pinal|heritage)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'culture', labelFr: 'Patrimoine & Culture' };
  }
  if (/\b(apprendre|lecons?|alphabet|vocabulaire|grammaire|janngude|learn)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'learn', labelFr: 'Apprendre' };
  }
  if (/\b(accessibilite|handicap|aveugle|malvoyant|sourd|emotions?|besoins?)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'accessibility', labelFr: 'Accessibilité & Inclusion' };
  }
  if (/\b(mes\s+favoris|ouvre\s+les\s+favoris|voir\s+les\s+favoris)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'favorites', labelFr: 'Mes Favoris' };
  }
  if (/\b(camera|scanner|reconnaitre\s+une\s+image|photo\s+ia)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'vision', labelFr: 'Caméra IA' };
  }
  if (/\b(discuter|discussion|chat|parler\s+avec\s+pulaar|yeewtidde)\b/.test(normalized)) {
    return { type: 'navigate', tab: 'chat', labelFr: 'Discuter avec Pulaar' };
  }

  // 16. Natural conversational question fallback
  if (cleanRaw.split(/\s+/).length >= 2) {
    return { type: 'ask_question', prompt: cleanRaw };
  }

  return null;
}
