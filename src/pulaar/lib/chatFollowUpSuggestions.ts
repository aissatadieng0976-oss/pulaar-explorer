import type { PulaarVariantId, ResponseLanguage, UILanguage } from '../types/pulaar';

export interface FollowUpSuggestion {
  label: string;
  prompt: string;
  kind?: 'history_photos' | 'pulaar_proverbs' | 'quiz' | 'dialect';
}

function normalizeCmp(s: string): string {
  return s.trim().toLowerCase().replace(/[?.!«»"']/g, '');
}

function extractShortSubject(previousUserPrompt: string): string {
  const cleaned = (previousUserPrompt || '')
    .replace(/[?!.…«»"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 39).trim()}…`;
}

/**
 * Generates 3 active curiosity-driven exploration paths under every completed assistant reply:
 * 1) Deepen history, context & documentary visuals
 * 2) Listen to related Pulaar key expressions & proverbs (in the selected Fulani dialect)
 * 3) Test knowledge with an interactive quiz question on the same topic
 *
 * Computed instantaneously client-side (0ms added latency to streaming TTFT).
 */
export function getChatFollowUpSuggestions(params: {
  assistantText: string;
  previousUserPrompt?: string;
  uiLanguage: UILanguage;
  responseLanguage: ResponseLanguage;
  variantId: PulaarVariantId;
}): FollowUpSuggestion[] {
  const { previousUserPrompt = '', uiLanguage, variantId } = params;
  const prevNorm = normalizeCmp(previousUserPrompt);
  const subject = extractShortSubject(previousUserPrompt);
  const subjectClauseFr = subject ? ` sur « ${subject} »` : ' sur ce sujet';
  const subjectClauseEn = subject ? ` about "${subject}"` : ' on this topic';

  const variantLabelFr =
    variantId === 'fouta_djalon'
      ? 'Pular du Fouta-Djalon'
      : variantId === 'mali'
      ? 'Fulfulde du Macina (Mali)'
      : variantId === 'niger'
      ? 'Fulfulde du Niger'
      : variantId === 'nigeria'
      ? 'Fulfulde du Nigeria'
      : variantId === 'cameroun'
      ? 'Fulfulde du Cameroun'
      : variantId === 'tchad'
      ? 'Fulfulde du Tchad'
      : variantId === 'autres'
      ? 'Pulaar / Fulfulde'
      : 'Pulaar du Fuuta Tooro';

  const candidatesByLang: Record<UILanguage, FollowUpSuggestion[]> = {
    fr: [
      {
        kind: 'history_photos',
        label: 'Voir l’histoire et les détails en profondeur',
        prompt: `Approfondis l’histoire, les faits marquants et les repères culturels${subjectClauseFr} en décrivant aussi les éléments visuels clés.`,
      },
      {
        kind: 'pulaar_proverbs',
        label: `Écouter les proverbes & mots clés en ${variantLabelFr}`,
        prompt: `Partage les expressions clés, le vocabulaire et un proverbe authentique en ${variantLabelFr} liés à ce thème, avec leur prononciation et leur traduction.`,
      },
      {
        kind: 'quiz',
        label: 'Tester mes connaissances avec un quiz sur ce sujet',
        prompt: `Pose-moi une question de quiz culturelle et stimulante à 4 choix (1, 2, 3, 4)${subjectClauseFr} pour tester mes connaissances, sans me donner la réponse avant que je réponde.`,
      },
    ],
    ff: [
      {
        kind: 'history_photos',
        label: 'Ɓeydu faamde daartol e ko heewi',
        prompt: 'Ɓeydu faamtinde daartol, pinal e geɗe teeŋtuɗe e oo toɓɓere e Pulaar laaɓtuɗo.',
      },
      {
        kind: 'pulaar_proverbs',
        label: 'Heɗo mallol e konnguɗi Pulaar jokkondirɗi',
        prompt: 'Hokkam mallol Pulaar goongaaji e konnguɗi teeŋtuɗi jokkondirɗi e oo toɓɓere, e maanaa mum en.',
      },
      {
        kind: 'quiz',
        label: 'Ƴeewto ganndal am e naamnal ƴeewndo',
        prompt: 'Naamno-mi naamnal ƴeewndo ngo cuɓe 4 (1, 2, 3, 4) e oo toɓɓere ngam ƴeewtaade ganndal am.',
      },
    ],
    en: [
      {
        kind: 'history_photos',
        label: 'Explore history & details in depth',
        prompt: `Go deeper into the history, cultural milestones, and visual highlights${subjectClauseEn}.`,
      },
      {
        kind: 'pulaar_proverbs',
        label: 'Hear related Pulaar proverbs & key phrases',
        prompt: `Share authentic Pulaar key expressions and a related proverb${subjectClauseEn}, with pronunciation and English meaning.`,
      },
      {
        kind: 'quiz',
        label: 'Test my knowledge with a quiz on this topic',
        prompt: `Ask me an engaging 4-choice quiz question (1, 2, 3, 4)${subjectClauseEn} and wait for my answer before revealing the explanation.`,
      },
    ],
    ar: [
      {
        kind: 'history_photos',
        label: 'التعمق في التاريخ والتفاصيل',
        prompt: 'قدّم لي تفاصيل أعمق حول التاريخ والمعالم الثقافية المرتبطة بهذا الموضوع.',
      },
      {
        kind: 'pulaar_proverbs',
        label: 'الاستماع لأمثال ومفردات البولار المرتبطة',
        prompt: 'شاركني عبارات ومثلًا أصيلًا باللغة البولارية مرتبطًا بهذا الموضوع مع النطق والمعنى.',
      },
      {
        kind: 'quiz',
        label: 'اختبر معرفتي بسؤال حول هذا الموضوع',
        prompt: 'اطرح عليّ سؤال اختبار تفاعلي من 4 خيارات حول هذا الموضوع وانتظر إجابتي.',
      },
    ],
    zh: [
      {
        kind: 'history_photos',
        label: '深入探索历史与背景细节',
        prompt: '请进一步深入介绍这一主题的历史脉络、文化背景与代表性画面。',
      },
      {
        kind: 'pulaar_proverbs',
        label: '聆听相关的普拉尔语谚语与关键词',
        prompt: '请分享与该主题相关的地道普拉尔语词汇、谚语、发音提示与中文含义。',
      },
      {
        kind: 'quiz',
        label: '用一道趣味问答检验我的知识',
        prompt: '请围绕这个主题给我出一道四个选项（1、2、3、4）的互动问答题，等我作答后再揭晓解析。',
      },
    ],
    ru: [
      {
        kind: 'history_photos',
        label: 'Узнать историю и детали подробнее',
        prompt: 'Расскажи подробнее об истории, культурном значении и ярких образах этой темы.',
      },
      {
        kind: 'pulaar_proverbs',
        label: 'Послушать пословицы и фразы на пулаар',
        prompt: 'Поделись ключевыми выражениями и подлинной пословицей на пулаар по этой теме с произношением и переводом.',
      },
      {
        kind: 'quiz',
        label: 'Проверить знания викториной по теме',
        prompt: 'Задай мне один увлекательный вопрос викторины с 4 вариантами ответа (1, 2, 3, 4) по этой теме и дождись моего ответа.',
      },
    ],
  };

  const pool = candidatesByLang[uiLanguage] || candidatesByLang.fr;
  return pool
    .filter((item) => {
      const labelNorm = normalizeCmp(item.label);
      const promptNorm = normalizeCmp(item.prompt);
      return !(prevNorm && (prevNorm === labelNorm || prevNorm === promptNorm));
    })
    .slice(0, 3);
}
