// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useId } from 'react';

export type HeritageSceneKey =
  | 'fuuta-tooro'
  | 'mali-djenne'
  | 'guinee-fouta-djalon'
  | 'afrique-nord-oasis'
  | 'algerie-tassili'
  | 'cameroun-adamaoua'
  | 'bassin-congo'
  | 'ethiopie-lalibela'
  | 'zanzibar-kenya'
  | 'grand-zimbabwe'
  | 'namibie-afrique-sud';

export type WorldBiomeKey =
  | 'sahel_savanna'
  | 'highlands_waterfall'
  | 'desert_oasis'
  | 'tropical_rainforest'
  | 'coastal_swahili'
  | 'southern_dunes_peaks'
  | 'europe_classic'
  | 'nordic_fjords'
  | 'east_asia_pagoda'
  | 'south_asia_domes'
  | 'americas_cordillera'
  | 'oceania_lagoon';

const BIOME_PALETTES: Record<
  WorldBiomeKey,
  Array<{ skyTop: string; skyMid: string; skyBot: string; sun: string; far: string; mid: string; near: string; water: string }>
> = {
  sahel_savanna: [
    { skyTop: '#1A3B2E', skyMid: '#B86A2E', skyBot: '#F2C06B', sun: '#FFF3C4', far: '#7C4823', mid: '#4A2B16', near: '#1D170E', water: '#C98A3A' },
    { skyTop: '#24362C', skyMid: '#C47335', skyBot: '#F5CE7E', sun: '#FFF7D6', far: '#875029', mid: '#523018', near: '#21180F', water: '#D49A48' },
  ],
  highlands_waterfall: [
    { skyTop: '#0E352B', skyMid: '#2D6B53', skyBot: '#E8C57B', sun: '#FFF6D8', far: '#1E5240', mid: '#123A2C', near: '#09241B', water: '#7AD1C4' },
    { skyTop: '#153F35', skyMid: '#4E7D5A', skyBot: '#F0CF87', sun: '#FFF8DF', far: '#255C46', mid: '#174232', near: '#0B261C', water: '#89DAD0' },
  ],
  desert_oasis: [
    { skyTop: '#1B3832', skyMid: '#C67B3A', skyBot: '#F6D38A', sun: '#FFF6D4', far: '#B86E34', mid: '#8F4D22', near: '#2B1B10', water: '#2A7269' },
    { skyTop: '#27383E', skyMid: '#D08340', skyBot: '#F8DC99', sun: '#FFF8DE', far: '#C4773B', mid: '#995326', near: '#321F12', water: '#348074' },
  ],
  tropical_rainforest: [
    { skyTop: '#0A2C22', skyMid: '#2E6C52', skyBot: '#E5BE6F', sun: '#FFF1BF', far: '#184D3B', mid: '#0F382A', near: '#071F17', water: '#3F8672' },
    { skyTop: '#0F3429', skyMid: '#3C7A5B', skyBot: '#ECC77B', sun: '#FFF5CA', far: '#1E5742', mid: '#134030', near: '#09241B', water: '#4B947E' },
  ],
  coastal_swahili: [
    { skyTop: '#0E3438', skyMid: '#C67A44', skyBot: '#F6D186', sun: '#FFF4C8', far: '#1A5E63', mid: '#134A4E', near: '#1D1810', water: '#238286' },
    { skyTop: '#133C42', skyMid: '#D1834C', skyBot: '#F8D895', sun: '#FFF7D4', far: '#20696F', mid: '#165257', near: '#211B11', water: '#2D9194' },
  ],
  southern_dunes_peaks: [
    { skyTop: '#23313B', skyMid: '#C46838', skyBot: '#F3C376', sun: '#FFF3C4', far: '#9D4B28', mid: '#6E321B', near: '#24140D', water: '#3D6A74' },
    { skyTop: '#1E3333', skyMid: '#B96432', skyBot: '#F0BC6B', sun: '#FFF1BC', far: '#8E4322', mid: '#612C17', near: '#1E120C', water: '#35606B' },
  ],
  europe_classic: [
    { skyTop: '#163547', skyMid: '#6E8291', skyBot: '#F2CCA0', sun: '#FFF5D6', far: '#3B5661', mid: '#253C44', near: '#122226', water: '#4B7B8C' },
    { skyTop: '#1B3C4E', skyMid: '#8C7A6B', skyBot: '#F4D4A8', sun: '#FFF7DF', far: '#475C5B', mid: '#2E4340', near: '#162622', water: '#538394' },
  ],
  nordic_fjords: [
    { skyTop: '#0C2930', skyMid: '#2E6A6E', skyBot: '#E6D19C', sun: '#FFF8DF', far: '#204E56', mid: '#14383F', near: '#0A2024', water: '#2A6F77' },
    { skyTop: '#102F38', skyMid: '#3C7A7B', skyBot: '#EEDAA8', sun: '#FFF9E5', far: '#285860', mid: '#1A424A', near: '#0D252B', water: '#367E87' },
  ],
  east_asia_pagoda: [
    { skyTop: '#1B2D3A', skyMid: '#B06A57', skyBot: '#F3CFA0', sun: '#FFE7B8', far: '#495463', mid: '#2C3945', near: '#141D24', water: '#5D7B8A' },
    { skyTop: '#163136', skyMid: '#B8745B', skyBot: '#F6D7AC', sun: '#FFEDCA', far: '#40585B', mid: '#263D40', near: '#112123', water: '#558285' },
  ],
  south_asia_domes: [
    { skyTop: '#243140', skyMid: '#C97848', skyBot: '#F7D28E', sun: '#FFF3C9', far: '#7C4B3B', mid: '#4E2E26', near: '#1F1412', water: '#C28A5B' },
    { skyTop: '#1D343A', skyMid: '#BE7540', skyBot: '#F4CB83', sun: '#FFF1BF', far: '#6F4635', mid: '#442A21', near: '#1B1310', water: '#B88456' },
  ],
  americas_cordillera: [
    { skyTop: '#133442', skyMid: '#5A7B6D', skyBot: '#F0CA86', sun: '#FFF6D4', far: '#2D5950', mid: '#1C4039', near: '#0E2420', water: '#3C7E82' },
    { skyTop: '#1C3645', skyMid: '#9B7554', skyBot: '#F4CE8A', sun: '#FFF5CF', far: '#4D5C4E', mid: '#2D3D34', near: '#15221D', water: '#4B8285' },
  ],
  oceania_lagoon: [
    { skyTop: '#0E3B4B', skyMid: '#3FA1A8', skyBot: '#F6DCA0', sun: '#FFF7D6', far: '#1E6E74', mid: '#145254', near: '#0B2C28', water: '#28A6AE' },
    { skyTop: '#124252', skyMid: '#4FB0B3', skyBot: '#F8E1AE', sun: '#FFF9DE', far: '#23787C', mid: '#175B5C', near: '#0D312C', water: '#33B4BA' },
  ],
};

function hashCode(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function resolveCountryBiome(params: {
  cca2: string;
  continent: string;
  subregionFr: string;
}): WorldBiomeKey {
  const code = params.cca2.toUpperCase();
  const sub = params.subregionFr.toLowerCase();

  if (['GN', 'CM', 'ET', 'RW', 'BI', 'UG', 'KE', 'LS', 'SZ', 'MW', 'SL', 'LR'].includes(code)) {
    return 'highlands_waterfall';
  }
  if (['DZ', 'MA', 'TN', 'LY', 'EG', 'MR', 'SA', 'OM', 'AE', 'QA', 'KW', 'BH', 'JO', 'YE', 'IQ', 'SY', 'PS'].includes(code)) {
    return 'desert_oasis';
  }
  if (['TZ', 'KM', 'MG', 'SC', 'MU', 'CV', 'ST', 'DJ', 'SO', 'MV', 'BS', 'BB', 'LC', 'GD', 'AG', 'DM', 'KN', 'VC', 'TT', 'JM', 'CU', 'DO', 'HT'].includes(code)) {
    return 'coastal_swahili';
  }
  if (['CG', 'CD', 'GA', 'GQ', 'CF', 'CI', 'GH', 'BR', 'CO', 'EC', 'GY', 'SR', 'VE', 'CR', 'PA', 'BZ', 'ID', 'MY', 'BN', 'LA'].includes(code)) {
    return 'tropical_rainforest';
  }
  if (['ZA', 'NA', 'ZW', 'BW', 'AO', 'ZM', 'MZ'].includes(code)) {
    return 'southern_dunes_peaks';
  }
  if (['NO', 'SE', 'FI', 'IS', 'DK', 'EE', 'LV', 'LT', 'CH', 'AT', 'LI', 'AD', 'CA', 'RU'].includes(code)) {
    return 'nordic_fjords';
  }
  if (['JP', 'CN', 'KR', 'KP', 'MN', 'VN', 'TH', 'KH', 'MM', 'SG', 'PH', 'TL'].includes(code)) {
    return 'east_asia_pagoda';
  }
  if (['IN', 'PK', 'BD', 'NP', 'BT', 'LK', 'IR', 'AF', 'TR', 'UZ', 'KZ', 'KG', 'TJ', 'TM', 'AZ', 'AM', 'GE', 'LB', 'IL', 'CY'].includes(code)) {
    return 'south_asia_domes';
  }

  if (params.continent === 'Afrique') {
    if (sub.includes('nord')) return 'desert_oasis';
    if (sub.includes('centrale')) return 'tropical_rainforest';
    if (sub.includes('australe')) return 'southern_dunes_peaks';
    if (sub.includes('est')) return 'highlands_waterfall';
    return 'sahel_savanna';
  }
  if (params.continent === 'Europe') return 'europe_classic';
  if (params.continent === 'Asie') return 'east_asia_pagoda';
  if (params.continent === 'Amériques') return 'americas_cordillera';
  if (params.continent === 'Océanie') return 'oceania_lagoon';
  return 'sahel_savanna';
}

export const HeritagePlaceIllustration: React.FC<{
  placeId: HeritageSceneKey;
  className?: string;
}> = ({ placeId, className = 'w-full h-full' }) => {
  const uid = useId().replace(/:/g, '');

  if (placeId === 'mali-djenne') {
    // Grande Mosquée en banco de Djenné au coucher du soleil + reflet sur le fleuve
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`dj-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14332A" />
            <stop offset="48%" stopColor="#B86228" />
            <stop offset="82%" stopColor="#F0BC66" />
            <stop offset="100%" stopColor="#FCE29C" />
          </linearGradient>
          <linearGradient id={`dj-banco-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6A957" />
            <stop offset="55%" stopColor="#C47D33" />
            <stop offset="100%" stopColor="#854B1D" />
          </linearGradient>
          <linearGradient id={`dj-water-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E7AD56" />
            <stop offset="50%" stopColor="#9A5C27" />
            <stop offset="100%" stopColor="#172A22" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#dj-sky-${uid})`} />
        <circle cx="620" cy="118" r="56" fill="#FFF2BE" opacity="0.92" />
        <circle cx="620" cy="118" r="90" fill="#F6C86F" opacity="0.28" />

        {/* Distant Sahel horizon & acacias */}
        <path d="M0 278 Q180 264 380 274 T800 270 L800 320 L0 320 Z" fill="#6E3D1C" opacity="0.7" />
        {/* Mud-brick houses left & right */}
        <path d="M18 282 V232 H98 V246 H134 V282 Z M642 282 V244 H710 V236 H778 V282 Z" fill="#9D5D28" />

        {/* Grande Mosquée de Djenné silhouette + 3 minarets */}
        <g fill={`url(#dj-banco-${uid})`}>
          {/* Base terrace & main facade */}
          <rect x="148" y="182" width="474" height="104" rx="4" />
          {/* Left Minaret */}
          <polygon points="262,186 278,98 308,98 324,186" />
          <ellipse cx="293" cy="92" rx="6" ry="8" fill="#FFF0C2" />
          {/* Central Grand Minaret */}
          <polygon points="348,186 368,68 408,68 428,186" />
          <ellipse cx="388" cy="60" rx="8" ry="10" fill="#FFF0C2" />
          {/* Right Minaret */}
          <polygon points="452,186 468,98 498,98 514,186" />
          <ellipse cx="483" cy="92" rx="6" ry="8" fill="#FFF0C2" />
          {/* Pinnacles along top parapet */}
          {[160, 184, 208, 232, 256, 332, 440, 522, 546, 570, 594, 612].map((x) => (
            <polygon key={x} points={`${x - 6},184 ${x},162 ${x + 6},184`} />
          ))}
        </g>

        {/* Buttresses & Toron wooden beams */}
        <g fill="#5E3012" opacity="0.75">
          {[178, 214, 250, 336, 442, 526, 562, 596].map((x) => (
            <rect key={x} x={x} y="190" width="8" height="90" rx="2" />
          ))}
          {[116, 134, 152, 170].map((y) => (
            <g key={y}>
              <rect x="275" y={y} width="36" height="3" />
              <rect x="364" y={y - 16} width="48" height="3.5" />
              <rect x="465" y={y} width="36" height="3" />
            </g>
          ))}
          {/* Entrance arches */}
          <path d="M372 286 V246 Q388 232 404 246 V286 Z" fill="#3A1D0B" />
          <path d="M282 286 V254 Q293 244 304 254 V286 Z" fill="#3A1D0B" />
          <path d="M472 286 V254 Q483 244 494 254 V286 Z" fill="#3A1D0B" />
        </g>

        {/* Bani / Niger River foreground with golden reflection & pirogues */}
        <rect x="0" y="286" width="800" height="134" fill={`url(#dj-water-${uid})`} />
        <g opacity="0.28" fill="#FCE29C">
          <rect x="260" y="298" width="260" height="5" rx="2.5" />
          <rect x="290" y="314" width="210" height="4" rx="2" />
          <rect x="540" y="302" width="145" height="6" rx="3" />
          <rect x="570" y="324" width="110" height="4" rx="2" />
        </g>
        {/* Pirogues */}
        <path d="M120 356 Q165 369 216 355 Q168 361 120 356 Z" fill="#17100A" />
        <circle cx="152" cy="347" r="4" fill="#17100A" />
        <line x1="154" y1="347" x2="174" y2="365" stroke="#17100A" strokeWidth="2.5" />
        <path d="M565 368 Q620 382 680 366 Q624 374 565 368 Z" fill="#17100A" />
        <circle cx="645" cy="356" r="4.5" fill="#17100A" />
        <line x1="642" y1="357" x2="622" y2="376" stroke="#17100A" strokeWidth="2.5" />
      </svg>
    );
  }

  if (placeId === 'algerie-tassili') {
    // Tassili n'Ajjer : arches de grès rouge du Sahara + gravures rupestres pastorales millénaires
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`tas-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2E35" />
            <stop offset="46%" stopColor="#BA5D2B" />
            <stop offset="84%" stopColor="#F2B864" />
            <stop offset="100%" stopColor="#FCE09A" />
          </linearGradient>
          <linearGradient id={`tas-rock-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9A4824" />
            <stop offset="55%" stopColor="#6D2F18" />
            <stop offset="100%" stopColor="#3B180D" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#tas-sky-${uid})`} />
        <circle cx="240" cy="120" r="48" fill="#FFF2BE" opacity="0.9" />

        {/* Golden Sahara dunes behind */}
        <path d="M0 295 Q160 250 340 288 T800 278 L800 420 L0 420 Z" fill="#D58742" />
        <path d="M0 325 Q240 284 480 326 T800 315 L800 420 L0 420 Z" fill="#B5642A" />

        {/* Natural Sandstone Arch of Tassili n'Ajjer (left-center) */}
        <path
          d="M40 340 L68 185 Q120 120 225 130 Q330 140 370 218 L398 340 L318 340 L300 245 Q265 186 205 188 Q145 190 124 252 L112 340 Z"
          fill="#853D1E"
        />
        {/* Distant Tassili rock spires */}
        <path d="M405 290 L422 205 L446 212 L462 290 Z M478 292 L494 180 L520 184 L532 292 Z" fill="#77361C" opacity="0.88" />

        {/* Foreground Painted Rock Wall with Authentic Stylized Pastoralist Frescoes */}
        <path d="M458 420 L488 148 Q565 104 680 116 L800 132 L800 420 Z" fill={`url(#tas-rock-${uid})`} />
        <path d="M490 420 L516 175 Q582 142 685 152 L800 164 L800 420 Z" fill="#522212" opacity="0.7" />

        {/* Prehistoric Pastoralist Rock Art: Long-horned Saharan Cattle & Herders in Ochre & Chalk */}
        <g stroke="#F5D89B" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
          {/* Cow 1 */}
          <path d="M555 244 Q578 230 606 242 Q614 252 606 260 Q576 266 556 258 Z" fill="#E8B96B" fillOpacity="0.28" strokeWidth="2.8" />
          <path d="M556 244 Q544 236 538 242 M544 238 Q536 222 548 218 M546 238 Q554 220 562 224" strokeWidth="2.4" />
          <path d="M562 258 L558 278 M572 260 L570 278 M596 260 L594 278 M604 258 L609 278" strokeWidth="2.4" />
          {/* Cow 2 */}
          <path d="M640 258 Q664 244 692 256 Q700 266 692 274 Q662 280 642 272 Z" fill="#E8B96B" fillOpacity="0.28" strokeWidth="2.8" />
          <path d="M642 258 Q630 250 624 256 M630 252 Q622 236 634 232 M632 252 Q640 234 648 238" strokeWidth="2.4" />
          <path d="M648 272 L644 292 M658 274 L656 292 M682 274 L680 292 M690 272 L695 292" strokeWidth="2.4" />
          {/* Herder silhouette with staff */}
          <circle cx="736" cy="222" r="7" fill="#F5D89B" stroke="none" />
          <path d="M736 230 L734 268 M735 240 L718 252 M735 240 L752 248 M734 268 L724 296 M734 268 L746 296 M754 218 L748 296" strokeWidth="2.8" />
          {/* Gazelle above */}
          <path d="M608 192 Q622 184 636 192 L638 202 L610 202 Z M636 192 L644 182 M644 182 L650 172 M642 182 L644 171 M614 202 L611 218 M632 202 L636 218" strokeWidth="2" />
        </g>

        {/* Warm desert foreground ridge */}
        <path d="M0 365 Q210 330 440 368 T800 356 L800 420 L0 420 Z" fill="#2A140B" />
      </svg>
    );
  }

  if (placeId === 'zanzibar-kenya') {
    // Côte swahilie : porte sculptée de Zanzibar / Stone Town ouvrant sur l'océan Indien & boutres (dhows)
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`zan-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C353C" />
            <stop offset="52%" stopColor="#C47440" />
            <stop offset="86%" stopColor="#F6CF84" />
            <stop offset="100%" stopColor="#FDE6A8" />
          </linearGradient>
          <linearGradient id={`zan-sea-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26878A" />
            <stop offset="55%" stopColor="#12555A" />
            <stop offset="100%" stopColor="#072628" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#zan-sky-${uid})`} />
        <circle cx="525" cy="145" r="46" fill="#FFF3C2" opacity="0.92" />

        {/* Turquoise Indian Ocean */}
        <rect x="0" y="246" width="800" height="174" fill={`url(#zan-sea-${uid})`} />
        {/* Sun reflection on waves */}
        <g fill="#F8D994" opacity="0.45">
          <rect x="478" y="258" width="96" height="5" rx="2.5" />
          <rect x="462" y="274" width="128" height="4" rx="2" />
          <rect x="488" y="290" width="76" height="3.5" rx="2" />
          <rect x="498" y="306" width="54" height="3" rx="1.5" />
        </g>

        {/* Traditional Swahili Dhows with lateen sails */}
        <g>
          <path d="M398 272 Q428 286 462 271 Z" fill="#1C140C" />
          <path d="M424 270 L432 194 L468 256 Z" fill="#FAF0D7" opacity="0.94" />
          <path d="M590 264 Q612 274 638 263 Z" fill="#1C140C" />
          <path d="M610 262 L616 212 L642 252 Z" fill="#F8E7C0" opacity="0.88" />
        </g>

        {/* Coastal Palm Trees on right */}
        <g fill="#0E2620">
          <path d="M726 390 Q714 290 690 218" stroke="#0E2620" strokeWidth="10" fill="none" />
          <path d="M690 218 Q640 202 618 228 Q656 220 690 226 Z" />
          <path d="M690 218 Q664 176 632 184 Q664 196 690 222 Z" />
          <path d="M690 218 Q724 178 762 194 Q724 202 690 224 Z" />
          <path d="M690 218 Q744 212 772 240 Q732 228 690 228 Z" />
        </g>

        {/* Ornate Zanzibar Stone Town Coral-Stone Wall & Carved Wooden Archway (Left) */}
        <path d="M0 0 H315 V420 H0 Z" fill="#E8D8BC" opacity="0.16" />
        <path d="M0 0 H298 V420 H0 Z" fill="#2A1D13" />
        {/* Coral-stone facade highlight */}
        <rect x="0" y="0" width="286" height="420" fill="#B99C76" opacity="0.24" />
        {/* Carved Swahili wooden doorway frame */}
        <rect x="34" y="42" width="222" height="352" rx="10" fill="#5D3217" stroke="#D4B059" strokeWidth="4" />
        {/* Semi-circular carved lintel */}
        <path d="M52 146 A93 84 0 0 1 238 146 Z" fill="#46220D" stroke="#E5C675" strokeWidth="2.5" />
        <circle cx="145" cy="110" r="24" fill="none" stroke="#E5C675" strokeWidth="2" />
        <circle cx="145" cy="110" r="10" fill="#D4B059" opacity="0.7" />
        {/* Double carved wooden door leaves + brass studs */}
        <rect x="52" y="152" width="90" height="228" fill="#4E2710" stroke="#C89B3E" strokeWidth="2" />
        <rect x="148" y="152" width="90" height="228" fill="#4E2710" stroke="#C89B3E" strokeWidth="2" />
        {[178, 214, 250, 286, 322, 356].map((y) => (
          <g key={y} fill="#EED285">
            <circle cx="76" cy={y} r="4" />
            <circle cx="118" cy={y} r="4" />
            <circle cx="172" cy={y} r="4" />
            <circle cx="214" cy={y} r="4" />
          </g>
        ))}
        {/* Carved central post */}
        <rect x="141" y="152" width="8" height="228" fill="#D4B059" opacity="0.75" />
      </svg>
    );
  }

  if (placeId === 'guinee-fouta-djalon') {
    // Hauts plateaux du Fouta-Djalon : montagnes verdoyantes, cascade lumineuse & grand baobab
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`fd-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C3126" />
            <stop offset="48%" stopColor="#3B7A57" />
            <stop offset="84%" stopColor="#EBC67A" />
            <stop offset="100%" stopColor="#FAF0C8" />
          </linearGradient>
          <linearGradient id={`fd-fall-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6FAF7" />
            <stop offset="60%" stopColor="#8FDCD0" />
            <stop offset="100%" stopColor="#3B9B91" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#fd-sky-${uid})`} />
        <circle cx="560" cy="108" r="46" fill="#FFF7D4" opacity="0.9" />

        {/* Layered Fouta-Djalon highland ridges */}
        <path d="M0 240 Q120 140 270 186 Q410 120 580 175 Q700 135 800 190 L800 420 L0 420 Z" fill="#1E5541" />
        <path d="M0 280 Q150 185 330 232 Q480 172 640 226 Q730 200 800 236 L800 420 L0 420 Z" fill="#133F30" />

        {/* Cascading Waterfall (Chutes de Kambadaga / Ditinn) */}
        <path d="M432 204 L468 204 L484 352 L416 352 Z" fill={`url(#fd-fall-${uid})`} opacity="0.88" />
        <ellipse cx="450" cy="356" rx="74" ry="18" fill="#A5E8DE" opacity="0.45" />
        <ellipse cx="450" cy="364" rx="115" ry="22" fill="#2A7A70" opacity="0.65" />

        {/* Foreground lush hillside + Majestic Sacred Baobab on Left */}
        <path d="M0 326 Q200 288 410 356 Q600 320 800 342 L800 420 L0 420 Z" fill="#0A251C" />
        <g fill="#071913">
          {/* Thick sculpted baobab trunk */}
          <path d="M138 380 Q146 290 156 232 L192 232 Q204 295 218 380 Z" />
          {/* Spreading gnarled baobab branches */}
          <path d="M160 238 Q114 204 72 208 M168 232 Q132 178 106 164 M176 232 Q178 172 170 144 M184 232 Q222 178 258 168 M190 240 Q242 210 282 214" stroke="#071913" strokeWidth="11" strokeLinecap="round" fill="none" />
          {/* Lush golden-edged canopy clusters */}
          <ellipse cx="105" cy="184" rx="58" ry="24" fill="#13382A" />
          <ellipse cx="176" cy="154" rx="68" ry="28" fill="#174433" />
          <ellipse cx="252" cy="186" rx="56" ry="24" fill="#13382A" />
        </g>
      </svg>
    );
  }

  if (placeId === 'bassin-congo') {
    // Bassin du Congo : forêt équatoriale brumeuse, fleuve miroir doré et pirogue
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`cg-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#08271E" />
            <stop offset="50%" stopColor="#28674E" />
            <stop offset="86%" stopColor="#E6BD6D" />
            <stop offset="100%" stopColor="#F8E2A6" />
          </linearGradient>
          <linearGradient id={`cg-river-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DFB464" />
            <stop offset="48%" stopColor="#2E7563" />
            <stop offset="100%" stopColor="#082018" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#cg-sky-${uid})`} />
        <circle cx="400" cy="150" r="52" fill="#FFF4C8" opacity="0.88" />
        {/* Misty equatorial canopy */}
        <path d="M0 248 Q65 182 135 215 Q205 162 285 210 Q340 192 400 222 Q468 176 542 206 Q628 158 708 198 Q758 176 800 205 L800 285 L0 285 Z" fill="#134232" />
        <rect x="0" y="252" width="800" height="168" fill={`url(#cg-river-${uid})`} />
        {/* Lush riverbanks framing the Congo River */}
        <path d="M0 250 Q165 258 295 316 Q165 344 0 368 Z" fill="#0B2A20" />
        <path d="M800 248 Q635 260 505 322 Q645 352 800 374 Z" fill="#0B2A20" />
        {/* Golden sun reflection on river */}
        <rect x="355" y="268" width="90" height="5" rx="2.5" fill="#FBE4A4" opacity="0.55" />
        <rect x="335" y="286" width="130" height="4.5" rx="2" fill="#FBE4A4" opacity="0.4" />
        <rect x="362" y="306" width="76" height="4" rx="2" fill="#FBE4A4" opacity="0.32" />
        {/* Traditional wooden pirogue */}
        <path d="M312 352 Q395 372 486 350 Q400 362 312 352 Z" fill="#0A1712" />
        <circle cx="436" cy="336" r="5.5" fill="#0A1712" />
        <line x1="432" y1="338" x2="404" y2="370" stroke="#0A1712" strokeWidth="3" />
      </svg>
    );
  }

  if (placeId === 'namibie-afrique-sud') {
    // Terres australes : dunes dorées de Sossusvlei, arbre carquois et Montagne de la Table
    return (
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`na-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2C3B" />
            <stop offset="48%" stopColor="#C46638" />
            <stop offset="86%" stopColor="#F5C476" />
            <stop offset="100%" stopColor="#FCE4A8" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#na-sky-${uid})`} />
        <circle cx="590" cy="128" r="50" fill="#FFF3C6" opacity="0.92" />
        {/* Iconic flat-topped Table Mountain silhouette on far horizon */}
        <path d="M40 272 L126 188 L345 188 L412 272 Z" fill="#5A332A" opacity="0.72" />
        {/* Sweeping Apricot & Crimson Namib Dunes */}
        <path d="M0 320 Q190 218 425 278 Q600 220 800 272 L800 420 L0 420 Z" fill="#C96A32" />
        <path d="M0 368 Q275 268 552 330 Q685 288 800 318 L800 420 L0 420 Z" fill="#8C3E1B" />
        <path d="M0 385 Q240 342 520 386 T800 374 L800 420 L0 420 Z" fill="#2A150D" />
        {/* Sculptural Quiver Tree / Acacia silhouette right foreground */}
        <g stroke="#1E0E08" fill="#1E0E08" strokeLinecap="round">
          <path d="M645 385 L645 278 M645 292 L610 256 M645 288 L678 254 M645 278 L645 244" strokeWidth="9" fill="none" />
          <ellipse cx="606" cy="248" rx="28" ry="14" />
          <ellipse cx="645" cy="236" rx="34" ry="16" />
          <ellipse cx="682" cy="248" rx="28" ry="14" />
        </g>
      </svg>
    );
  }

  // Fallback for the remaining 6 heritage places that already have bundled local photographs:
  // Provide matching warm biome inline SVGs so there is NEVER a blank frame while loading or offline.
  const fallbackBiomeMap: Record<HeritageSceneKey, WorldBiomeKey> = {
    'fuuta-tooro': 'sahel_savanna',
    'mali-djenne': 'sahel_savanna',
    'guinee-fouta-djalon': 'highlands_waterfall',
    'afrique-nord-oasis': 'desert_oasis',
    'algerie-tassili': 'desert_oasis',
    'cameroun-adamaoua': 'highlands_waterfall',
    'bassin-congo': 'tropical_rainforest',
    'ethiopie-lalibela': 'southern_dunes_peaks',
    'zanzibar-kenya': 'coastal_swahili',
    'grand-zimbabwe': 'southern_dunes_peaks',
    'namibie-afrique-sud': 'southern_dunes_peaks',
  };

  return (
    <CountryLandscapeIllustration
      cca2={placeId.slice(0, 2).toUpperCase()}
      continent="Afrique"
      subregionFr=""
      biomeOverride={fallbackBiomeMap[placeId]}
      className={className}
    />
  );
};

export const CountryLandscapeIllustration: React.FC<{
  cca2: string;
  continent: string;
  subregionFr: string;
  biomeOverride?: WorldBiomeKey;
  className?: string;
}> = ({ cca2, continent, subregionFr, biomeOverride, className = 'w-full h-full' }) => {
  const uid = useId().replace(/:/g, '');
  const biome = biomeOverride || resolveCountryBiome({ cca2, continent, subregionFr });
  const seed = hashCode(`${cca2}-${continent}`);
  const palettes = BIOME_PALETTES[biome];
  const p = palettes[seed % palettes.length];
  const sunX = 160 + (seed % 5) * 115;
  const sunY = 74 + (seed % 3) * 16;

  return (
    <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`c-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="56%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBot} />
        </linearGradient>
      </defs>

      {/* Warm atmospheric sky & sun */}
      <rect width="800" height="320" fill={`url(#c-sky-${uid})`} />
      <circle cx={sunX} cy={sunY} r="36" fill={p.sun} opacity="0.92" />
      <circle cx={sunX} cy={sunY} r="68" fill={p.sun} opacity="0.22" />

      {/* Biome-specific panoramic landmarks & terrain */}
      {biome === 'sahel_savanna' && (
        <>
          <path d="M0 220 Q200 198 420 218 T800 208 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="236" width="800" height="84" fill={p.water} opacity="0.82" />
          <path d="M0 258 Q250 236 520 264 T800 252 L800 320 L0 320 Z" fill={p.near} />
          {/* Iconic Baobab & Acacia */}
          <g fill={p.near}>
            <path d="M130 278 Q138 220 144 188 L168 188 Q174 220 184 278 Z" />
            <ellipse cx="156" cy="172" rx="64" ry="24" />
            <path d="M625 270 L625 215 M625 224 L594 210 M625 224 L656 210" stroke={p.near} strokeWidth="6" />
            <ellipse cx="625" cy="204" rx="54" ry="12" />
          </g>
        </>
      )}

      {biome === 'highlands_waterfall' && (
        <>
          <path d="M0 212 Q160 118 340 176 Q510 105 680 165 L800 148 L800 320 L0 320 Z" fill={p.far} />
          <path d="M0 248 Q200 164 410 214 Q600 156 800 208 L800 320 L0 320 Z" fill={p.mid} />
          <path d="M462 192 L486 192 L498 292 L448 292 Z" fill={p.water} opacity="0.82" />
          <path d="M0 276 Q260 242 540 282 T800 268 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'desert_oasis' && (
        <>
          <path d="M0 218 Q210 150 430 206 Q620 156 800 198 L800 320 L0 320 Z" fill={p.far} />
          <path d="M0 256 Q260 192 520 246 T800 232 L800 320 L0 320 Z" fill={p.mid} />
          <ellipse cx="445" cy="278" rx="140" ry="22" fill={p.water} opacity="0.82" />
          {/* Oasis palms */}
          <g fill={p.near} stroke={p.near}>
            <path d="M292 288 Q298 242 308 206" strokeWidth="6" fill="none" />
            <ellipse cx="308" cy="202" rx="32" ry="10" />
            <path d="M342 292 Q336 250 328 220" strokeWidth="5" fill="none" />
            <ellipse cx="328" cy="216" rx="28" ry="9" />
          </g>
          <path d="M0 288 Q240 264 520 294 T800 284 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'tropical_rainforest' && (
        <>
          <path d="M0 204 Q90 148 180 182 Q280 134 380 178 Q490 132 600 174 Q700 136 800 172 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="220" width="800" height="100" fill={p.water} opacity="0.88" />
          <path d="M0 226 Q180 232 310 278 Q170 298 0 320 Z" fill={p.near} />
          <path d="M800 222 Q620 234 495 282 Q635 302 800 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'coastal_swahili' && (
        <>
          <rect x="0" y="206" width="800" height="114" fill={p.water} />
          <path d="M0 276 Q220 248 480 282 T800 266 L800 320 L0 320 Z" fill={p.near} />
          {/* Dhow sail */}
          <path d="M510 222 L518 164 L548 214 Z" fill="#FAF0D7" opacity="0.92" />
          <path d="M492 224 Q520 234 550 223 Z" fill={p.near} />
          {/* Coastal palms */}
          <g fill={p.near} stroke={p.near}>
            <path d="M138 296 Q152 242 174 196" strokeWidth="7" fill="none" />
            <ellipse cx="174" cy="192" rx="40" ry="12" />
          </g>
        </>
      )}

      {biome === 'southern_dunes_peaks' && (
        <>
          <path d="M80 224 L160 148 L360 148 L430 224 Z" fill={p.far} opacity="0.85" />
          <path d="M0 248 Q220 184 460 232 Q640 186 800 226 L800 320 L0 320 Z" fill={p.mid} />
          <path d="M0 280 Q260 246 540 282 T800 272 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'europe_classic' && (
        <>
          <path d="M0 226 Q180 166 390 208 Q600 162 800 204 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="242" width="800" height="78" fill={p.water} opacity="0.8" />
          {/* Historic dome & stone bridge silhouette */}
          <g fill={p.mid}>
            <path d="M220 244 V188 H278 V244 Z M234 188 A15 18 0 0 1 264 188 Z" />
            <rect x="292" y="162" width="22" height="82" />
            <polygon points="290,162 303,136 316,162" />
            <path d="M350 244 H630 V222 H350 Z" />
          </g>
          <path d="M0 274 Q260 250 540 278 T800 268 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'nordic_fjords' && (
        <>
          <path d="M0 218 L120 116 L245 198 L395 104 L540 194 L685 118 L800 186 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="218" width="800" height="102" fill={p.water} />
          <path d="M0 246 L160 264 L290 320 L0 320 Z M800 244 L640 266 L520 320 L800 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'east_asia_pagoda' && (
        <>
          <path d="M0 228 Q190 132 390 198 Q590 124 800 192 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="236" width="800" height="84" fill={p.water} opacity="0.82" />
          {/* Pagoda silhouette */}
          <g fill={p.near}>
            <rect x="526" y="176" width="52" height="72" />
            <path d="M506 184 Q552 172 598 184 L584 168 H520 Z" />
            <path d="M514 162 Q552 152 590 162 L578 148 H526 Z" />
            <path d="M524 142 Q552 134 580 142 L568 128 H536 Z" />
            <line x1="552" y1="112" x2="552" y2="132" stroke={p.near} strokeWidth="3.5" />
          </g>
          <path d="M0 272 Q260 248 540 278 T800 268 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'south_asia_domes' && (
        <>
          <path d="M0 226 Q220 156 440 202 Q640 152 800 198 L800 320 L0 320 Z" fill={p.far} />
          <rect x="0" y="238" width="800" height="82" fill={p.water} opacity="0.78" />
          {/* Lotus dome & minarets */}
          <g fill={p.mid}>
            <rect x="330" y="186" width="140" height="56" />
            <path d="M362 186 Q400 128 438 186 Z" />
            <rect x="304" y="156" width="12" height="86" />
            <rect x="484" y="156" width="12" height="86" />
          </g>
          <path d="M0 274 Q260 250 540 278 T800 268 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'americas_cordillera' && (
        <>
          <path d="M0 222 L150 122 L295 196 L455 108 L620 192 L740 132 L800 172 L800 320 L0 320 Z" fill={p.far} />
          <path d="M0 256 Q220 192 460 236 Q650 194 800 232 L800 320 L0 320 Z" fill={p.mid} />
          <path d="M0 282 Q260 254 540 286 T800 276 L800 320 L0 320 Z" fill={p.near} />
        </>
      )}

      {biome === 'oceania_lagoon' && (
        <>
          <rect x="0" y="198" width="800" height="122" fill={p.water} />
          <path d="M160 202 Q270 122 390 202 Z" fill={p.far} />
          <path d="M510 202 Q610 144 710 202 Z" fill={p.mid} />
          <path d="M0 274 Q220 246 460 284 T800 268 L800 320 L0 320 Z" fill={p.near} />
          <g fill={p.near} stroke={p.near}>
            <path d="M110 294 Q124 238 148 194" strokeWidth="7" fill="none" />
            <ellipse cx="148" cy="190" rx="38" ry="11" />
          </g>
        </>
      )}
    </svg>
  );
};
