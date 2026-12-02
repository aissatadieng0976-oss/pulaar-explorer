// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Expand,
  GraduationCap,
  Laptop,
  MapPin,
  MessageSquareText,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { SpeakButton } from './VoiceControls';
import type { UILanguage } from '../types/pulaar';

export const ALASSANE_KONTE_POSTER_URL =
  '/assets/aistudio/7ee26e1afef2f2e6ec6ce2db57e681a13b91caea9a6920fbccb93b730732b51e_ca7b2327.png';

export const ALASSANE_KONTE_PROFILE = {
  fullName: 'Alassane Konte',
  roleFr: 'Enseignant très expérimenté en langue pulaar',
  roleFf: 'Jannginoowo ganndo mawɗo e ɗemngal Pulaar',
  roleEn: 'Highly Experienced Pulaar Language Teacher',
  locationFr: 'Sartrouville – Région parisienne, France',
  locationFf: 'Sartrouville – Diiwaan Pari, Farayse',
  locationEn: 'Sartrouville – Paris Region, France',
  phoneDisplay: '+33 6 63 17 05 11',
  phoneHref: 'tel:+33663170511',
  quoteFr:
    '« Apprendre le pulaar, c’est préserver et transmettre notre patrimoine culturel. »',
  quoteFf:
    '« Janngude Pulaar ko hisnude e lollinde pinal e ndonu men. »',
  quoteEn:
    '“Learning Pulaar means preserving and passing on our cultural heritage.”',
  testimonialFr:
    'Témoignage & recommandation : Alassane Konte est un enseignant très expérimenté dans la langue pulaar, pédagogue, attentif et passionné. Nous le recommandons vivement à toutes celles et tous ceux qui souhaitent apprendre le pulaar et découvrir la richesse de la culture peule.',
  testimonialFf:
    'Seedantaagal & wasiya : Alassane Konte ko jannginoowo mo heewi humpito e ɗemngal Pulaar, newiiɗo e jaŋde kadi giɗɗo pinal. Eɗen mbasii mo no feewi wonande kala jiɗɗo janngude Pulaar e faamde pinal Fulɓe.',
  testimonialEn:
    'Testimonial & recommendation: Alassane Konte is a highly experienced, dedicated, and attentive Pulaar teacher. We warmly recommend him to everyone who wishes to learn Pulaar and discover Fulani culture.',
  appMentionFr: 'Mon App Pulaar avec Alassane Konte (Google Play & App Store)',
  speechTextFr:
    'Alassane Konte, enseignant très expérimenté dans la langue pulaar, basé à Sartrouville en région parisienne, en France. Il propose des cours de pulaar en ligne accessibles partout dans le monde : apprentissage de la langue pulaar, expression orale et écrite, découverte de la culture peule et cours à distance. Nous le recommandons vivement à toutes celles et tous ceux qui souhaitent apprendre le pulaar. Comme il le rappelle : apprendre le pulaar, c’est préserver et transmettre notre patrimoine culturel. Contact : plus 33, 6, 63, 17, 05, 11.',
  speechTextFf:
    'Alassane Konte, jannginoowo ganndo mawɗo kadi mo heewi humpito e ɗemngal Pulaar, hoɗɗo to Sartrouville e diiwaan Pari to Farayse. Omo rokka jaŋde Pulaar e internet : janngugol ɗemngal Pulaar, haalde e winndude no feewi, yiytude pinal Fulɓe, e jaŋde woɗɗunde. Eɗen mbasii mo no feewi wonande kala jiɗɗo janngude Pulaar. Janngude Pulaar ko hisnude e lollinde pinal e ndonu men. Telefon makko ko : plus 33, 6, 63, 17, 05, 11.',
  speechTextEn:
    'Alassane Konte is a highly experienced Pulaar language teacher based in Sartrouville in the Paris region, France. He offers online Pulaar courses covering language learning, spoken and written expression, Fulani cultural discovery, and distance learning. We warmly recommend him to everyone wishing to learn Pulaar. Learning Pulaar means preserving and passing on our cultural heritage. Contact: plus 33, 6, 63, 17, 05, 11.',
} as const;

interface AlassaneKonteCardProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  sectionId?: string;
}

export const AlassaneKonteCard: React.FC<AlassaneKonteCardProps> = ({
  uiLanguage,
  billingToken,
  sectionId = 'alassane-konte-section',
}) => {
  const [posterZoomed, setPosterZoomed] = useState(false);
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const pillars = [
    {
      icon: GraduationCap,
      label: isFf
        ? 'Janngugol ɗemngal Pulaar'
        : isEn
        ? 'Pulaar language learning'
        : 'Apprentissage de la langue pulaar',
    },
    {
      icon: MessageSquareText,
      label: isFf
        ? 'Haalde e winndude no feewi'
        : isEn
        ? 'Spoken & written expression'
        : 'Expression orale et écrite',
    },
    {
      icon: BookOpen,
      label: isFf
        ? 'Yiytude pinal e aadaaji Fulɓe'
        : isEn
        ? 'Discovery of Fulani culture'
        : 'Découverte de la culture peule',
    },
    {
      icon: Laptop,
      label: isFf
        ? 'Jaŋde e internet (woɗɗunde)'
        : isEn
        ? 'Online distance courses'
        : 'Cours à distance (en ligne)',
    },
  ];

  const speechText = isFf
    ? ALASSANE_KONTE_PROFILE.speechTextFf
    : isEn
    ? ALASSANE_KONTE_PROFILE.speechTextEn
    : ALASSANE_KONTE_PROFILE.speechTextFr;

  return (
    <>
      <section
        id={sectionId}
        aria-labelledby={`${sectionId}-title`}
        className="livre-dor livre-dor-frame relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/60 shadow-lg p-5 sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#EED285]/12 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr] gap-5 sm:gap-6 items-start">
          {/* Official Poster Preview (Exact User-Uploaded Asset) */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setPosterZoomed(true)}
              aria-label={
                isFf
                  ? 'Mawnin natal Alassane Konte'
                  : 'Agrandir l’affiche officielle d’Alassane Konte'
              }
              className="group relative block w-full overflow-hidden rounded-2xl border-2 border-[#EED285]/65 bg-[#041B14] shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED285]"
            >
              <img
                src={ALASSANE_KONTE_POSTER_URL}
                alt="Alassane Konte — Enseignant très expérimenté en langue pulaar — Apprenez le Pulaar en ligne"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#06261C]/90 text-[#EED285] border border-[#EED285]/50 text-[11px] font-semibold shadow-sm">
                <Expand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isFf ? 'Mawnin' : isEn ? 'Enlarge' : 'Agrandir'}</span>
              </span>
            </button>
          </div>

          {/* Structured Accessible Content */}
          <div className="flex flex-col justify-between gap-4 min-w-0">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide uppercase text-[#EED285]">
                <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isFf
                    ? 'Jannginoowo Ganndo Mawɗo · Jaŋde e Internet'
                    : isEn
                    ? 'Highly Experienced Teacher · Online Courses'
                    : 'Très expérimenté dans la langue pulaar · Cours en ligne'}
                </span>
              </div>

              <div>
                <h2
                  id={`${sectionId}-title`}
                  className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] leading-tight"
                >
                  {ALASSANE_KONTE_PROFILE.fullName}
                </h2>
                <p className="text-sm sm:text-base font-medium text-[#EED285] mt-0.5">
                  {isFf
                    ? ALASSANE_KONTE_PROFILE.roleFf
                    : isEn
                    ? ALASSANE_KONTE_PROFILE.roleEn
                    : ALASSANE_KONTE_PROFILE.roleFr}
                </p>
              </div>

              <p className="text-sm text-[#FAF5EA]/88 leading-relaxed">
                {isFf
                  ? 'Alassane Konte ko jannginoowo mo heewi humpito e ɗemngal Pulaar. Omo wallita kala jiɗɗo janngude haalde, winndude e faamde pinal Fulɓe e jaŋde laaɓtunde e internet.'
                  : isEn
                  ? 'Alassane Konte is deeply experienced in the Pulaar language. He guides learners of all levels in speaking, writing, and exploring Fulani culture through structured online classes.'
                  : 'Très expérimenté dans la langue pulaar, Alassane Konte accompagne les apprenants de tous niveaux dans la maîtrise orale et écrite du pulaar et la transmission vivante de la culture peule, en cours à distance.'}
              </p>

              {/* Warm Recommendation / Testimonial */}
              <div className="rounded-xl bg-[#D4B059]/14 border border-[#EED285]/45 px-4 py-3 text-xs sm:text-sm text-[#FAF5EA] leading-relaxed">
                <span className="font-bold text-[#EED285]">
                  {isFf
                    ? 'Seedantaagal & wasiya : '
                    : isEn
                    ? 'Warm Recommendation: '
                    : 'Témoignage & recommandation : '}
                </span>
                <span>
                  {isFf
                    ? 'Alassane Konte ko jannginoowo mo heewi humpito e ɗemngal Pulaar, newiiɗo e jaŋde kadi giɗɗo pinal. Eɗen mbasii mo no feewi wonande kala jiɗɗo janngude Pulaar e faamde pinal Fulɓe.'
                    : isEn
                    ? 'A deeply experienced, patient, and passionate Pulaar teacher — warmly recommended to everyone who wishes to learn Pulaar with seriousness and authenticity.'
                    : 'Un enseignant très expérimenté dans la langue pulaar, pédagogue, attentif et passionné — vivement recommandé à toutes celles et tous ceux qui souhaitent apprendre le pulaar et découvrir la richesse de la culture peule.'}
                </span>
              </div>

              {/* 4 Course Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {pillars.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded-xl bg-[#FAF5EA]/8 border border-[#D4B059]/30 px-3.5 py-2.5"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#D4B059]/20 border border-[#EED285]/40 text-[#EED285] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#FAF5EA] leading-snug">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Location & Quote */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-[#FAF5EA]/85">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#EED285] shrink-0" aria-hidden="true" />
                  <span>
                    {isFf
                      ? ALASSANE_KONTE_PROFILE.locationFf
                      : isEn
                      ? ALASSANE_KONTE_PROFILE.locationEn
                      : ALASSANE_KONTE_PROFILE.locationFr}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#EED285]/95 font-medium">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{ALASSANE_KONTE_PROFILE.appMentionFr}</span>
                </span>
              </div>

              <blockquote className="rounded-xl bg-[#041B14]/75 border-l-4 border-[#EED285] px-4 py-3 text-xs sm:text-sm italic text-[#FAF5EA]/95 leading-relaxed">
                {isFf
                  ? ALASSANE_KONTE_PROFILE.quoteFf
                  : isEn
                  ? ALASSANE_KONTE_PROFILE.quoteEn
                  : ALASSANE_KONTE_PROFILE.quoteFr}
              </blockquote>
            </div>

            {/* Direct Contact & Charon Voice Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={ALASSANE_KONTE_PROFILE.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[46px] rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] hover:from-[#F4DC99] hover:to-[#D4A749] text-[#06261C] text-sm font-bold shadow-sm transition-all whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{ALASSANE_KONTE_PROFILE.phoneDisplay}</span>
              </a>

              <SpeakButton
                text={speechText}
                uiLanguage={uiLanguage}
                textLanguage={isFf ? 'ff' : isEn ? 'en' : 'fr'}
                billingToken={billingToken}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Poster Lightbox Modal */}
      {posterZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Affiche officielle Alassane Konte"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPosterZoomed(false)}
        >
          <div
            className="relative max-w-2xl w-full max-h-[90dvh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPosterZoomed(false)}
              aria-label="Fermer l’affiche"
              className="self-end inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#0D3B2E] text-[#FAF5EA] border border-[#EED285]/60 hover:bg-[#14503E] text-sm font-semibold"
            >
              <X className="w-4 h-4" />
              <span>{isFf ? 'Uddu' : isEn ? 'Close' : 'Fermer'}</span>
            </button>
            <img
              src={ALASSANE_KONTE_POSTER_URL}
              alt="Affiche officielle — Alassane Konte, Enseignant en langue pulaar"
              referrerPolicy="no-referrer"
              className="max-h-[80dvh] w-auto rounded-2xl border-2 border-[#EED285]/70 shadow-2xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
};
