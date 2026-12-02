import React, { useState } from 'react';
import { Footprints } from 'lucide-react';

export function InstagramIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

/**
 * Monograma circular crema/dorado oficial "JR · TREND SHOES"
 */
export function BrandLogo({ size = 'md' }) {
  const sizes = {
    sm: { box: 'w-8 h-8', jr: 'text-[11px]', sub: 'text-[4.5px]' },
    md: { box: 'w-10 h-10', jr: 'text-xs', sub: 'text-[5px]' },
    lg: { box: 'w-14 h-14', jr: 'text-lg', sub: 'text-[6px]' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div
      className={`${cfg.box} rounded-full bg-[#F7F3EC] border border-[#DFD3C3] text-[#9A7F62] flex flex-col items-center justify-center shrink-0 leading-none shadow-sm select-none`}
      aria-label="JR Trend Shoes"
    >
      <span className={`${cfg.jr} font-serif font-bold tracking-tight`}>JR</span>
      <span
        className={`${cfg.sub} tracking-[0.14em] uppercase font-bold mt-0.5 text-[#A99278] text-center px-1`}
      >
        TREND SHOES
      </span>
    </div>
  );
}

/**
 * Renderiza la foto real del calzado desde Supabase Storage con respaldo limpio.
 */
export function ShoeImage({ src, alt = 'Calzado JR Trend Shoes', className = 'w-full h-full object-contain' }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-neutral-300 select-none">
        <Footprints className="w-8 h-8" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
