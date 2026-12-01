import { BookOpen, ChevronRight, Gift, Laptop, LayoutGrid, MapPin, Package, Shirt } from 'lucide-react';
import { CAMPUS_SAFE_ZONES, DEPARTMENT_TAGS, HOME_CATEGORIES } from '../../data/mockSeed';
import type { Listing } from '../../lib/supabase';

interface CategoryExplorerScreenProps {
  listings: Listing[];
  onPickCategory: (category: string) => void;
  onPickDepartment: (dept: string) => void;
}

const CAT_ICONS: Record<string, typeof LayoutGrid> = {
  전체: LayoutGrid,
  전공서적: BookOpen,
  '실습 기자재/노트북': Laptop,
  '과잠/의류': Shirt,
  '자취/생활용품': Package,
  무료나눔: Gift,
};

export function CategoryExplorerScreen({
  listings,
  onPickCategory,
  onPickDepartment,
}: CategoryExplorerScreenProps) {
  const countByCategory = (catId: string) => {
    if (catId === '전체') return listings.length;
    if (catId === '무료나눔') return listings.filter((l) => l.is_free_share || l.category === '무료나눔').length;
    return listings.filter((l) => l.category === catId).length;
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-[16px] font-bold text-slate-900">학과 · 카테고리 탐색</h1>
          <span className="text-xs font-semibold text-[#4B44E5] tabular-nums">
            총 {listings.length}개 매물
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-5">
        {/* Categories Grid */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-slate-900">캠퍼스 물품 카테고리</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {HOME_CATEGORIES.map((cat) => {
              const Icon = CAT_ICONS[cat.id] ?? LayoutGrid;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onPickCategory(cat.id)}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:border-[#4B44E5]/40 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF0FF] text-[#4B44E5] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-slate-900 truncate">
                        {cat.label}
                      </p>
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {countByCategory(cat.id)}건
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Department Tags */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900">인하공전 학과별 찾기</h2>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENT_TAGS.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => onPickDepartment(tag.id)}
                className="px-3.5 py-2 rounded-full bg-[#F4F5F8] hover:bg-[#EEF0FF] hover:text-[#4B44E5] text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
              >
                {tag.label}
              </button>
            ))}
          </div>
        </section>

        {/* Safe Campus Zones */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900">안심 직거래 존 바로가기</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CAMPUS_SAFE_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => onPickCategory('전체')}
                className="p-3 rounded-xl bg-[#F7F8FC] hover:bg-[#EEF0FF] text-left flex items-start gap-2.5 transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#4B44E5] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900">{z.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{z.recommendation}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
