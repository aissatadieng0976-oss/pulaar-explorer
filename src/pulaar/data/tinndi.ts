import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export type PulaaguValueKey = 'munyal' | 'neddaaku' | 'kodaagu' | 'goonga';

export interface TinndiScene {
  step: number;
  visualCue: 'moon' | 'baobab' | 'river' | 'hearth' | 'bird' | 'lantern';
  pulaar: string;
  phoneticCue: string;
  french: string;
  english: string;
  simpleCueFr: string;
  simpleCueEn: string;
}

export interface TinndiStory {
  id: string;
  valueKey: PulaaguValueKey;
  valuePulaar: string;
  valueFr: string;
  valueEn: string;
  originVariantId: PulaarVariantId;
  originLabel: string;
  titlePulaar: string;
  titleFr: string;
  titleEn: string;
  summary: Record<UILanguage, string>;
  scenes: TinndiScene[];
  moralPulaar: string;
  moralFr: string;
  moralEn: string;
  transmissionNoteFr: string;
  transmissionNoteEn: string;
}

/**
 * Bibliothèque TINNDI — Contes, sagesses et mémoire de nos aïeux.
 * Chaque récit repose sur des motifs éthiques authentiques du Pulaagu
 * (Munyal, Neɗɗaaku, Koɗaagu, Goonga), découpés en scènes claires pour
 * une lecture apaisée et accessible (personnes sourdes, malentendantes et autistes).
 */
export const TINNDI_STORIES: TinndiStory[] = [
  {
    id: 'tinndi-munyal-baobab',
    valueKey: 'munyal',
    valuePulaar: 'Munyal',
    valueFr: 'Patience & maîtrise de soi',
    valueEn: 'Patience & self-control',
    originVariantId: 'fuuta_tooro',
    originLabel: 'Tradition du Fuuta Tooro',
    titlePulaar: 'Ɓokki e henndu ɓuuɓndu',
    titleFr: 'Le baobab et le vent pressé',
    titleEn: 'The Baobab and the Hurried Wind',
    summary: {
      fr: 'Sous la lune, les anciens rappellent comment le baobab traverse les saisons sans jamais se rompre grâce au munyal.',
      ff: 'E les lewru, mawɓe ina cifoo no ɓokki wuurirta e munyal hay so henndu ina tiiɗi.',
      en: 'Beneath the moon, elders recall how the baobab endures every season unbroken through munyal (patience).',
      ar: 'تحت ضوء القمر، يروي الحكماء كيف تصمد شجرة الباوباب عبر الفصول بالصبر وضبط النفس (مونيال).',
      zh: '在月光下，长辈讲述猴面包树如何凭借耐心与克制（Munyal）安然度过四季风霜。',
      ru: 'Под луной старейшины рассказывают, как баобаб выдерживает все ветры благодаря терпению (муньял).',
    },
    scenes: [
      {
        step: 1,
        visualCue: 'moon',
        pulaar: 'Taalol, taalol ! E nder wuro ngoo, mawɓe e sukaaɓe ina njooɗii e les ɓokki.',
        phoneticCue: 'taa-lol, taa-lol · les ɓok-ki',
        french:
          'Conte, conte ! Dans le village, anciens et enfants s’assoient paisiblement sous le grand baobab.',
        english:
          'Story, story! In the village, elders and children sit peacefully beneath the great baobab.',
        simpleCueFr: 'Le soir arrive. Tout le monde s’assoit calmement sous le baobab pour écouter.',
        simpleCueEn: 'Evening comes. Everyone sits calmly under the baobab to listen.',
      },
      {
        step: 2,
        visualCue: 'baobab',
        pulaar: 'Henndu wiyi : « Miɗo jogii doole, miɗo yaawi. » Ɓokki jaabii e deeƴre : « Ɗaɗi am ina luggi. »',
        phoneticCue: 'henn-dou · ɗa-ɗi am i-na loug-gi',
        french:
          'Le vent pressé dit : « Je suis fort et rapide. » Le baobab répondit calmement : « Mes racines sont profondes. »',
        english:
          'The hurried wind boasted: "I am strong and fast." The baobab answered calmly: "My roots run deep."',
        simpleCueFr: 'Le vent crie fort. Le baobab reste calme parce que ses racines sont solides.',
        simpleCueEn: 'The wind shouts loudly. The baobab stays calm because its roots are strong.',
      },
      {
        step: 3,
        visualCue: 'lantern',
        pulaar: 'Caggal duuɓi, henndu yawii, kono ɓokki ina heddii ina rokka ɗowdi e jam.',
        phoneticCue: 'ɓok-ki i-na héd-dii · ɗow-di e djam',
        french:
          'Après les saisons, le vent violent passa, mais le baobab demeura pour offrir ombre et paix à tous.',
        english:
          'After the seasons passed, the fierce wind faded, while the baobab remained to offer shade and peace.',
        simpleCueFr: 'La colère passe vite. La patience reste et protège les autres.',
        simpleCueEn: 'Anger passes quickly. Patience stays and shelters everyone.',
      },
    ],
    moralPulaar: 'Munyal ko ɗaɗol jam e ganndal.',
    moralFr: 'La patience est la racine de la paix et de la sagesse.',
    moralEn: 'Patience is the root of peace and wisdom.',
    transmissionNoteFr:
      'Récit pédagogique inspiré de la tradition orale du *munyal*. Chaque famille et chaque terroir garde ses propres variantes : vous pouvez partager la version de vos aïeux dans le corpus.',
    transmissionNoteEn:
      'Educational tale rooted in the oral tradition of munyal. Each family preserves its own telling—you may contribute your elders’ version to the native corpus.',
  },
  {
    id: 'tinndi-kodaagu-water',
    valueKey: 'kodaagu',
    valuePulaar: 'Koɗaagu',
    valueFr: 'Hospitalité & accueil',
    valueEn: 'Hospitality & welcome',
    originVariantId: 'fouta_djalon',
    originLabel: 'Tradition du Fouta-Djalon & Sahel',
    titlePulaar: 'Ndiyam koɗo e ɓernde laaɓnde',
    titleFr: 'L’eau offerte au voyageur',
    titleEn: 'Water Offered to the Traveler',
    summary: {
      fr: 'Un voyageur fatigué arrive dans un hameau : un simple bol d’eau fraîche offert avec sourire révèle la grandeur du koɗaagu.',
      ff: 'Jahɗo tampuɗo yottii e galle : horde ndiyam ɓuuɓɗam hokkaaɗo e moƴƴere ina hollira mawnugol koɗaagu.',
      en: 'A weary traveler arrives at a compound: a simple calabash of cool water offered with a smile reveals the beauty of koɗaagu.',
      ar: 'يصل مسافر متعب إلى القرية، فيُكشف نُبل الضيافة (كوداغو) عبر إناء ماء بارد يُقدَّم بابتسامة صادقة.',
      zh: '疲惫的旅人来到村落，一碗带着微笑递上的清水展现富拉尼待客之道（Koɗaagu）的温暖。',
      ru: 'Уставший путник приходит в селение: простая чаша прохладной воды, поданная с улыбкой, раскрывает благородство гостеприимства (кодаагу).',
    },
    scenes: [
      {
        step: 1,
        visualCue: 'river',
        pulaar: 'Jahɗo ina yaha laawol juutngol ; naange ina wuli, omo ɗomɗi.',
        phoneticCue: 'djah-ɗo · o-mo ɗom-ɗi',
        french:
          'Un voyageur marchait sur une longue route ; le soleil chauffait et il avait grand-soif.',
        english:
          'A traveler walked a long road; the sun was hot and he was deeply thirsty.',
        simpleCueFr: 'Un voyageur a marché longtemps. Il a très soif.',
        simpleCueEn: 'A traveler has walked far. He is very thirsty.',
      },
      {
        step: 2,
        visualCue: 'hearth',
        pulaar: 'Nde o yottii e galle, joom galle wiyi : « Bisimilla, jooɗo ! » O hokki mo ndiyam ɓuuɓɗam.',
        phoneticCue: 'bi-si-mil-la, djoo-ɗo · ndi-yam ɓouuɓ-ɗam',
        french:
          'Lorsqu’il arriva dans la cour, son hôte lui dit : « Bienvenue, assieds-toi ! » et lui tendit une calebasse d’eau fraîche avant même de demander son nom.',
        english:
          'When he arrived at the home, the host said: "Welcome, sit down!" and offered cool water before even asking his name.',
        simpleCueFr: 'On lui dit « Bienvenue » et on lui donne d’abord de l’eau fraîche pour se reposer.',
        simpleCueEn: 'He is greeted with "Welcome" and offered fresh water first to rest.',
      },
      {
        step: 3,
        visualCue: 'lantern',
        pulaar: 'Koɗo jaarii : « A jaaraama, galle maa heewa jam. »',
        phoneticCue: 'a djaa-raa-ma · gal-lé maa héé-wa djam',
        french:
          'Le voyageur remercia chaleureusement : « Merci à toi, que ta maison demeure remplie de paix. »',
        english:
          'The traveler replied with gratitude: "Thank you, may your home always be filled with peace."',
        simpleCueFr: 'Un petit geste gentil crée un grand lien de paix entre les personnes.',
        simpleCueEn: 'A small act of kindness builds lasting peace between people.',
      },
    ],
    moralPulaar: 'Jaɓɓaade koɗo e moƴƴere ko teddungal galle.',
    moralFr: 'Accueillir l’étranger avec bienveillance est l’honneur d’une maison.',
    moralEn: 'Welcoming the guest with kindness is the honor of a home.',
    transmissionNoteFr:
      'L’accueil par l’eau fraîche avant toute question est une coutume vivante transmise de génération en génération.',
    transmissionNoteEn:
      'Offering cool water before asking questions is a living custom passed down across generations.',
  },
  {
    id: 'tinndi-neddaaku-unity',
    valueKey: 'neddaaku',
    valuePulaar: 'Neɗɗaaku',
    valueFr: 'Humanité & entraide',
    valueEn: 'Humanity & solidarity',
    originVariantId: 'mali',
    originLabel: 'Tradition du Maasina & Vallée',
    titlePulaar: 'Neɗɗo ko neɗɗo mum woni lekki mum',
    titleFr: 'L’être humain est le remède de l’être humain',
    titleEn: 'A Person Is Another Person’s Remedy',
    summary: {
      fr: 'Un proverbe conté par les grands-mères : nul ne marche vraiment seul, car la dignité grandit lorsqu’on veille les uns sur les autres.',
      ff: 'Tinndol maamiraaɓe : hay gooto waawaa yahde tan ; neɗɗaaku ina mawna so yimɓe ina mballondira.',
      en: 'A grandmother’s tale built on the famous Fulani maxim: no one walks truly alone, for dignity grows when we care for one another.',
      ar: 'حكاية من الأجداد حول المثل الفولاني الشهير: الإنسان دواء الإنسان، والكرامة تكبر بالتعاضد.',
      zh: '祖母流传的富拉尼寓言：人与人彼此守望，尊严与仁爱（Neɗɗaaku）在互助中成长。',
      ru: 'Предание бабушек о знаменитой пословице фульбе: человек — опора для человека, а достоинство растёт во взаимопомощи.',
    },
    scenes: [
      {
        step: 1,
        visualCue: 'bird',
        pulaar: 'Colli ɗiɗi ina njiɗi mahde suudu mum en e dow lekki.',
        phoneticCue: 'col-li ɗi-ɗi · mah-dé souu-dou',
        french:
          'Deux oiseaux voulaient bâtir leur nid tout en haut d’un grand arbre.',
        english:
          'Two birds wanted to build their nest high up in a tall tree.',
        simpleCueFr: 'Deux oiseaux construisent leur nid ensemble.',
        simpleCueEn: 'Two birds are building a nest together.',
      },
      {
        step: 2,
        visualCue: 'baobab',
        pulaar: 'Gooto addi leɗɗe, goɗɗo addi huɗo ; ɓe ngollondiri e jam.',
        phoneticCue: 'goo-to · goɗ-ɗo · ɓé ngol-lon-di-ri',
        french:
          'L’un apportait les brindilles, l’autre tressait les herbes douces ; ensemble, ils travaillèrent en harmonie.',
        english:
          'One brought twigs, the other wove soft grass; together they worked in harmony.',
        simpleCueFr: 'Chacun fait sa part. Ensemble, le travail devient facile.',
        simpleCueEn: 'Each does their part. Together, the work becomes easy.',
      },
      {
        step: 3,
        visualCue: 'moon',
        pulaar: 'Nde toɓo ari, suudu maɓɓe ina tiiɗi. Neɗɗo ko neɗɗo mum woni lekki mum.',
        phoneticCue: 'neɗ-ɗo ko neɗ-ɗo moum wo-ni lék-ki moum',
        french:
          'Quand la pluie arriva, leur abri tint bon. Ainsi disaient nos aïeux : l’être humain est le remède de l’être humain.',
        english:
          'When the rain came, their shelter held firm. As our elders said: a person is another person’s remedy.',
        simpleCueFr: 'S’entraider protège tout le monde quand vient la difficulté.',
        simpleCueEn: 'Helping each other protects everyone when hard times arrive.',
      },
    ],
    moralPulaar: 'Neɗɗo ko neɗɗo mum woni lekki mum.',
    moralFr: 'L’être humain est le remède de l’être humain.',
    moralEn: 'A human being is another human being’s medicine.',
    transmissionNoteFr:
      'Maxime attestée dans tout l’espace peul, transmise lors des veillées familiales pour enseigner l’entraide.',
    transmissionNoteEn:
      'A maxim attested across the entire Fulani world, shared during family gatherings to teach mutual care.',
  },
  {
    id: 'tinndi-goonga-truth',
    valueKey: 'goonga',
    valuePulaar: 'Goonga',
    valueFr: 'Vérité & parole droite',
    valueEn: 'Truth & upright speech',
    originVariantId: 'cameroun',
    originLabel: 'Mémoire orale pan-peule',
    titlePulaar: 'Goonga ina leela kono ina yottoo',
    titleFr: 'La vérité peut marcher lentement, mais elle arrive toujours',
    titleEn: 'Truth May Walk Slowly, Yet It Always Arrives',
    summary: {
      fr: 'La parole juste vaut mieux que la précipitation : un enseignement ancien qui inspire aussi l’engagement d’honnêteté de Pulaagu.',
      ff: 'Konngol goonga ina ɓuri jaawgol fenaande : wasiya maamiraaɓe men gila ko ɓooyi.',
      en: 'Honest speech outlasts haste—an ancestral lesson that also guides Pulaagu’s commitment never to invent a word.',
      ar: 'الكلمة الصادقة تدوم أكثر من العجلة؛ حكمة قديمة تلهم أيضًا التزام Pulaagu بعدم اختلاق أي كلمة.',
      zh: '真诚之言胜过仓促之辞：古老的先辈教诲，也呼应着 Pulaagu 绝不编造词汇的承诺。',
      ru: 'Правдивое слово долговечнее спешки: древнее наставление предков, отражающее принцип честности Pulaagu.',
    },
    scenes: [
      {
        step: 1,
        visualCue: 'lantern',
        pulaar: 'Suka naamnii maamum : « Hol ko ɓuri tiiɗde e nder nguurndam ? »',
        phoneticCue: 'sou-ka naam-nii maa-moum',
        french:
          'Un jeune demanda à son grand-père : « Quelle est la chose la plus solide dans la vie ? »',
        english:
          'A child asked his grandfather: "What is the strongest thing in life?"',
        simpleCueFr: 'Un enfant pose une question importante à son grand-père.',
        simpleCueEn: 'A child asks an important question to his grandfather.',
      },
      {
        step: 2,
        visualCue: 'hearth',
        pulaar: 'Maamum jaabii : « Haal goonga, hay so a anndaa fof, wiy tan miɗo ƴeewta. »',
        phoneticCue: 'haal goon-ga · mi-ɗo ƴééw-ta',
        french:
          'Son grand-père répondit : « Dis la vérité ; et si tu ne sais pas encore une chose, dis simplement avec honnêteté que tu vas la vérifier. »',
        english:
          'His grandfather answered: "Speak the truth; and if you do not yet know something, say honestly that you will verify it."',
        simpleCueFr: 'Dire « je vais vérifier » quand on ne sait pas est un signe de sagesse.',
        simpleCueEn: 'Saying "I will check" when unsure is a sign of wisdom.',
      },
      {
        step: 3,
        visualCue: 'moon',
        pulaar: 'Goonga ko jayngol ngol ñifataa.',
        phoneticCue: 'goon-ga ko djayn-gol ngol ñi-fa-taa',
        french:
          'La vérité est une lumière qui ne s’éteint jamais.',
        english:
          'Truth is a light that never goes out.',
        simpleCueFr: 'La parole sincère éclaire et rassure tout le monde.',
        simpleCueEn: 'Sincere speech brings light and trust to everyone.',
      },
    ],
    moralPulaar: 'Goonga ko jayngol ngol ñifataa.',
    moralFr: 'La vérité est une lumière qui ne s’éteint jamais.',
    moralEn: 'Truth is a light that never goes out.',
    transmissionNoteFr:
      'Reflet vivant de l’éthique de parole (*goonga*) chère aux anciens et au cœur de notre charte linguistique.',
    transmissionNoteEn:
      'A living reflection of the ethic of truthful speech (goonga) cherished by elders and central to Pulaagu.',
  },
];
