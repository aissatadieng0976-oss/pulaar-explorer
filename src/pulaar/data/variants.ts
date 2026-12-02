import { PulaarVariant } from '../types/pulaar';

export const PULAAR_VARIANTS: PulaarVariant[] = [
  {
    id: 'fuuta_tooro',
    nameFr: 'Pulaar du Fuuta Tooro',
    nameFf: 'Pulaar Fuuta Tooro',
    regionFr: 'Sénégal, Mauritanie',
    regionFf: 'Senegaal, Muritani',
    sampleGreeting: 'No mbadda? Jam tan!',
    sampleGreetingFr: 'Comment vas-tu ? La paix seulement !',
    orthographyNoteFr:
      'Emploie les consonnes spéciales ɓ, ɗ, ƴ, ŋ, ñ (correspondant au ɲ harmonisé) et l’allongement vocalique (aa, ee, ii, oo, uu).',
    orthographyNoteFf:
      'Ina huutoroo harfeeje keertiiɗe ɓ, ɗ, ƴ, ŋ, ñ (nanndunde e ɲ) e juutgol masɗe (aa, ee, ii, oo, uu).',
  },
  {
    id: 'fouta_djalon',
    nameFr: 'Pular du Fouta-Djalon',
    nameFf: 'Pular Fuuta Jaloo',
    regionFr: 'Guinée, Sierra Leone',
    regionFf: 'Gine, Seraa Leyoon',
    sampleGreeting: 'No marsuɗaa? Jam tun!',
    sampleGreetingFr: 'Comment vas-tu ? En paix seulement !',
    orthographyNoteFr:
      'Connu pour l’usage de "tun" (seulement), de la lettre ɲ (ou ñ) et des tournures propres au Fuuta Jaloo (ex. "hiɗa selli").',
    orthographyNoteFf:
      'Ina anndiraa kuutoragol "tun", harfeere ɲ (walla ñ) e konnguɗi keertiiɗi Fuuta Jaloo (yeru "hiɗa selli").',
  },
  {
    id: 'mali',
    nameFr: 'Fulfulde du Mali',
    nameFf: 'Fulfulde Maali (Maasina)',
    regionFr: 'Mali (Maasina, Séno)',
    regionFf: 'Maali (Maasina, Seeno)',
    sampleGreeting: 'No mbadda? Jam na?',
    sampleGreetingFr: 'Comment vas-tu ? Est-ce la paix ?',
    orthographyNoteFr:
      'Variante du Maasina et du Delta intérieur du Niger ; emploie couramment ɓ, ɗ, ŋ, ɲ et ƴ selon la norme harmonisée.',
    orthographyNoteFf:
      'Calɗi Maasina e Maayo Niijer ; ina huutoroo ɓ, ɗ, ŋ, ɲ e ƴ e mbinndiin njuɓɓinaaɗo.',
  },
  {
    id: 'niger',
    nameFr: 'Fulfulde du Niger',
    nameFf: 'Fulfulde Niijer',
    regionFr: 'Niger (Liptako, Dallol)',
    regionFf: 'Niijer (Liptako, Dallol)',
    sampleGreeting: 'No wa’i? Jam ni!',
    sampleGreetingFr: 'Comment ça va ? C’est la paix !',
    orthographyNoteFr: 'Parlé dans l’Ouest et le Centre-Sud du Niger (Liptako, Boboye, Dallol).',
    orthographyNoteFf: 'Ina haalee to hiirnaange e worgo Niijer (Liptako, Dallol).',
  },
  {
    id: 'cameroun',
    nameFr: 'Fulfulde du Cameroun',
    nameFf: 'Fulfulde Kameruun (Adamawa)',
    regionFr: 'Cameroun (Adamawa, Nord)',
    regionFf: 'Kameruun (Adamaawa, Woyla)',
    sampleGreeting: 'A jam na? Jam tan!',
    sampleGreetingFr: 'Es-tu en paix ? La paix seulement !',
    orthographyNoteFr: 'Fulfulde de l’Adamawa, caractérisé par "a jam na" et des lexiques propres à l’Afrique centrale.',
    orthographyNoteFf: 'Fulfulde Adamaawa, anndiraaɗo "a jam na" e konnguɗi hakkunde Afrik.',
  },
  {
    id: 'nigeria',
    nameFr: 'Fulfulde du Nigeria',
    nameFf: 'Fulfulde Nijeriya',
    regionFr: 'Nigeria (Sokoto, Kano, Gombe)',
    regionFf: 'Nijeriya (Sokoto, Kano, Gombe)',
    sampleGreeting: 'Sannu, jam waali?',
    sampleGreetingFr: 'Salut, as-tu passé la nuit en paix ?',
    orthographyNoteFr: 'Parlé dans le Nord du Nigeria ; inclut souvent des salutations avec "waali" ou "ñalli" et l’alphabet Ajami historique.',
    orthographyNoteFf: 'Ina haalee to woyla Nijeriya ; ina heewi kuutoragol "waali" walla "ñalli".',
  },
  {
    id: 'tchad',
    nameFr: 'Fulfulde du Tchad',
    nameFf: 'Fulfulde Caad',
    regionFr: 'Tchad (Baguirmi, Chari)',
    regionFf: 'Caad (Bagirmi, Caari)',
    sampleGreeting: 'Jam waali na?',
    sampleGreetingFr: 'As-tu passé la nuit en paix ?',
    orthographyNoteFr: 'Variante orientale parlée au Tchad, présentant des contacts lexicaux avec l’arabe tchadien.',
    orthographyNoteFf: 'Calɗi fuɗnaange haaleteeɗi to Caad.',
  },
  {
    id: 'autres',
    nameFr: 'Autres variantes',
    nameFf: 'Calɗi goɗɗi',
    regionFr: 'Burkina Faso, Gambie, Bénin, Soudan…',
    regionFf: 'Burkinaa, Gammbi, Beneŋ, Sudaan…',
    sampleGreeting: 'Jam tan!',
    sampleGreetingFr: 'La paix seulement !',
    orthographyNoteFr: 'Regroupe les variantes du Jelgooji, Borgou, Gambie, Soudan et diaspora.',
    orthographyNoteFf: 'Ina hawra calɗi Jelgooji, Borgu, Gammbi e leyɗeele goɗɗe.',
  },
];

export const PULAAR_SPECIAL_CHARS = ['ɓ', 'ɗ', 'ŋ', 'ɲ', 'ñ', 'ƴ', 'Ɓ', 'Ɗ', 'Ŋ', 'Ɲ', 'Ñ', 'Ƴ'];
