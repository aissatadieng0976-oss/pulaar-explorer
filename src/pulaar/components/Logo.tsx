import type { FC } from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

/** Official artwork selected by the founder, shared with installed app icons. */
export const PulaarLogo: FC<LogoProps> = ({ className = '', size = 36 }) => (
  <img
    src="/icon-192.png"
    width={size}
    height={size}
    className={`shrink-0 object-contain ${className}`}
    alt="Logo Pulaagu — arbre doré et feuillage émeraude"
  />
);
