import { MapPin } from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/mockSeed';

interface CampusMapSvgProps {
  selectedZone: string;
  onSelectZone?: (zoneName: string) => void;
}

export function CampusMapSvg({ selectedZone, onSelectZone }: CampusMapSvgProps) {
  return (
    <div className="relative w-full h-40 rounded-xl overflow-hidden border border-[#E5E8F0] bg-[#E8F1F6] select-none">
      <svg
        viewBox="0 0 360 160"
        className="w-full h-full"
        aria-label="인하공업전문대학 안심 직거래 캠퍼스 지도"
      >
        {/* Base land & water */}
        <rect width="360" height="160" fill="#EDF3F8" />
        <path d="M0 0 L52 0 C44 45 24 95 0 130 Z" fill="#C7E4F4" />
        <path d="M0 130 L42 160 L0 160 Z" fill="#D6ECFA" />

        {/* Campus green zones */}
        <rect x="92" y="22" width="185" height="114" rx="18" fill="#E3F2E8" stroke="#CBE5D3" strokeWidth="1.5" />
        <ellipse cx="182" cy="78" rx="44" ry="26" fill="#D5EBDD" />

        {/* Road grid */}
        <path d="M55 20 L345 36" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        <path d="M40 122 L348 112" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <path d="M104 8 L96 152" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <path d="M254 12 L262 152" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <path d="M150 40 L236 125" stroke="#FCD34D" strokeWidth="2.5" strokeDasharray="4 4" opacity="0.85" />

        {/* Campus Buildings */}
        <rect x="130" y="42" width="42" height="22" rx="4" fill="#CBD5E1" />
        <text x="151" y="56" fontSize="7" textAnchor="middle" fill="#475569" fontWeight="600">
          도서관
        </text>

        <rect x="220" y="54" width="46" height="22" rx="4" fill="#CBD5E1" />
        <text x="243" y="68" fontSize="7" textAnchor="middle" fill="#475569" fontWeight="600">
          학생회관
        </text>

        <rect x="176" y="92" width="46" height="22" rx="4" fill="#CBD5E1" />
        <text x="199" y="106" fontSize="7" textAnchor="middle" fill="#475569" fontWeight="600">
          7호관
        </text>

        <rect x="74" y="102" width="38" height="18" rx="4" fill="#CBD5E1" />
        <text x="93" y="114" fontSize="7" textAnchor="middle" fill="#475569" fontWeight="600">
          정문
        </text>

        {/* Region label */}
        <text x="292" y="80" fontSize="11" fontWeight="700" fill="#334155" textAnchor="middle">
          Incheon
        </text>
        <text x="292" y="94" fontSize="10" fontWeight="700" fill="#334155" textAnchor="middle">
          인천광역시
        </text>
      </svg>

      {/* Interactive clickable zone pins */}
      {CAMPUS_SAFE_ZONES.map((zone) => {
        const isActive = selectedZone === zone.name || selectedZone.includes(zone.shortTitle);
        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => onSelectZone?.(zone.name)}
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-transform cursor-pointer ${
              isActive
                ? 'w-7 h-7 bg-[#4B44E5] text-white shadow-md scale-110 ring-4 ring-[#4B44E5]/25 z-10'
                : 'w-5 h-5 bg-white text-[#4B44E5] border border-[#4B44E5]/40 shadow-sm hover:scale-105'
            }`}
            title={zone.name}
          >
            <MapPin className={isActive ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
          </button>
        );
      })}

      {/* Bottom dark gradient caption matching screenshot */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/35 to-transparent px-3 py-2 flex items-center gap-1.5 pointer-events-none">
        <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
        <span className="text-[11px] font-medium text-white tracking-tight">
          인하공업전문대학 캠퍼스 내 4곳
        </span>
      </div>
    </div>
  );
}
