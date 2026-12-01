import { useState } from 'react';
import { BookOpen, HardHat, Lamp, Laptop, Package, Shirt } from 'lucide-react';

interface ItemVisualProps {
  src?: string | null;
  title: string;
  category?: string;
  className?: string;
}

export function ItemVisual({
  src,
  title,
  category = '전공서적',
  className = 'w-full h-full object-cover',
}: ItemVisualProps) {
  const [hasError, setHasError] = useState(false);

  const showImage = Boolean(src && src.trim().length > 0 && !hasError);

  if (showImage) {
    return (
      <img
        src={src ?? ''}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  const isHumidifier = title.includes('가습기') || title.includes('무드등');
  const isSafetyShoes = title.includes('안전화') || title.includes('실습용');
  const isBook = category === '전공서적' || title.includes('개정판') || title.includes('교재');
  const isClothes = category === '과잠/의류' || title.includes('실습복') || title.includes('과잠');
  const isTech = category === '실습 기자재/노트북';

  if (isHumidifier) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#F7EFE6] via-[#EFE3D3] to-[#E6D5BE] flex items-center justify-center p-4">
        <svg viewBox="0 0 180 160" className="w-full h-full max-w-[160px]" aria-label={title}>
          <rect x="20" y="118" width="140" height="16" rx="8" fill="#D4BEA2" opacity="0.65" />
          {/* Mood lamp */}
          <circle cx="118" cy="86" r="28" fill="#FFF7DF" stroke="#E8C98F" strokeWidth="2" />
          <circle cx="118" cy="86" r="18" fill="#FFE8A3" opacity="0.7" />
          <rect x="106" y="111" width="24" height="7" rx="3" fill="#B89872" />
          {/* Mini humidifier */}
          <rect x="44" y="64" width="42" height="54" rx="14" fill="#FFFFFF" stroke="#E5DDD3" strokeWidth="2" />
          <rect x="44" y="64" width="42" height="15" rx="7" fill="#EAE6E1" />
          <path d="M65 56 C61 48, 69 44, 65 36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M73 58 C70 52, 76 48, 73 42" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="65" cy="94" r="3" fill="#4B44E5" opacity="0.5" />
        </svg>
      </div>
    );
  }

  if (isSafetyShoes) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#ECEEF2] via-[#DFE3EA] to-[#D1D6E0] flex items-center justify-center p-4">
        <svg viewBox="0 0 180 160" className="w-full h-full max-w-[160px]" aria-label={title}>
          <ellipse cx="90" cy="126" rx="64" ry="10" fill="#94A3B8" opacity="0.35" />
          {/* Left Boot */}
          <path
            d="M36 96 L48 56 L78 58 L84 88 L112 94 C118 96 122 104 120 114 L34 114 Z"
            fill="#2B303A"
            stroke="#1A1D24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="32" y="112" width="90" height="10" rx="4" fill="#181A20" />
          <line x1="66" y1="64" x2="78" y2="66" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="69" y1="73" x2="81" y2="75" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="72" y1="82" x2="84" y2="84" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="52" cy="70" r="4" fill="#F59E0B" />
          <path d="M98 93 C110 95, 118 102, 118 112 L94 112 Z" fill="#3B4250" />
        </svg>
      </div>
    );
  }

  const Icon = isBook
    ? BookOpen
    : isClothes
      ? Shirt
      : isTech
        ? Laptop
        : category === '무료나눔'
          ? Lamp
          : title.includes('안전')
            ? HardHat
            : Package;

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#EEF0FF] via-[#F5F6FB] to-[#E6E9F8] flex flex-col items-center justify-center p-4 text-[#4B44E5]">
      <div className="w-12 h-12 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center mb-2">
        <Icon className="w-6 h-6" strokeWidth={1.8} />
      </div>
      <span className="text-[11px] font-medium text-[#4B44E5]/80 text-center line-clamp-1 px-2">
        {category}
      </span>
    </div>
  );
}
