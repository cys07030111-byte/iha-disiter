import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Gift,
  Heart,
  Laptop,
  LayoutGrid,
  MapPin,
  Package,
  Search,
  Shirt,
  User,
  X,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  formatKrw,
  formatRelativeTime,
  HOME_CATEGORIES,
} from '../../data/mockSeed';
import type { Listing } from '../../lib/supabase';
import { ItemVisual } from '../ItemVisual';

interface HomeMarketScreenProps {
  listings: Listing[];
  likedIds: Set<string>;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onToggleLike: (listing: Listing) => void;
  onSelectListing: (listing: Listing) => void;
  onNavigateProfile: () => void;
  onNavigateChat: () => void;
  isLoading: boolean;
  realtimeConnected: boolean;
}

const CATEGORY_ICONS: Record<string, typeof LayoutGrid> = {
  전체: LayoutGrid,
  전공서적: BookOpen,
  '실습 기자재/노트북': Laptop,
  '과잠/의류': Shirt,
  '자취/생활용품': Package,
  무료나눔: Gift,
};

const TICKER_MESSAGES = [
  '🎉 항공운항과 학우님이 10분 전 도서관 앞에서 거래를 완료했어요!',
  '🛡️ 7호관 종합관 출입구에서 컴퓨터정보과 전공서적 직거래가 성사되었어요!',
  '⚡ 방금 막 등록된 새 학기 전공서적을 공강 시간에 바로 거래해 보세요!',
];

function getUrgencyBadgeStyle(badge: string): string {
  if (badge.includes('보는 중')) {
    return 'bg-[#F26B4F] text-white';
  }
  if (badge.includes('급처')) {
    return 'bg-[#F8ECE4] text-[#9A4B24]';
  }
  if (badge.includes('인기')) {
    return 'bg-[#EBECFA] text-[#3E39B5]';
  }
  if (badge.includes('예약중')) {
    return 'bg-[#2B2E38] text-white';
  }
  if (badge.includes('나눔')) {
    return 'bg-[#FCE8DF] text-[#C84E2B]';
  }
  if (badge.includes('새상품')) {
    return 'bg-[#ECE9FB] text-[#5B48D9]';
  }
  return 'bg-slate-900/80 text-white';
}

export function HomeMarketScreen({
  listings,
  likedIds,
  selectedCategory,
  onSelectCategory,
  onToggleLike,
  onSelectListing,
  onNavigateProfile,
  onNavigateChat,
  isLoading,
  realtimeConnected,
}: HomeMarketScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampusFilter, setSelectedCampusFilter] = useState('인하공전 캠퍼스');
  const [showCampusMenu, setShowCampusMenu] = useState(false);
  const [sortOrder, setSortOrder] = useState<'latest' | 'price_asc' | 'popular'>('latest');
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [unreadNotif, setUnreadNotif] = useState(true);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const catMatch =
        selectedCategory === '전체' ||
        item.category === selectedCategory ||
        (selectedCategory === '무료나눔' && item.is_free_share);
      const zoneMatch =
        selectedCampusFilter === '인하공전 캠퍼스' ||
        item.campus_zone.includes(selectedCampusFilter.replace(' 1층 로비', '').slice(0, 3));
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.department_tag.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && zoneMatch && queryMatch;
    });

    if (sortOrder === 'price_asc') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    if (sortOrder === 'popular') {
      return [...list].sort(
        (a, b) => b.like_count + b.view_count - (a.like_count + a.view_count),
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [listings, selectedCategory, selectedCampusFilter, searchQuery, sortOrder]);

  const cycleSort = () => {
    setSortOrder((prev) =>
      prev === 'latest' ? 'price_asc' : prev === 'price_asc' ? 'popular' : 'latest',
    );
  };

  const sortLabel =
    sortOrder === 'latest' ? '최신순' : sortOrder === 'price_asc' ? '낮은가격순' : '인기순';

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-10">
      {/* Sticky Mobile & Desktop Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-2.5">
          {/* Campus Zone Selector */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowCampusMenu((v) => !v)}
              className="min-h-[40px] flex items-center gap-1 text-[15px] font-bold text-slate-900 whitespace-nowrap cursor-pointer pr-1"
            >
              <span>{selectedCampusFilter}</span>
              <ChevronDown className="w-4 h-4 text-slate-600" />
            </button>

            {showCampusMenu && (
              <div className="absolute left-0 top-full mt-1.5 w-52 bg-white rounded-2xl shadow-lg border border-slate-100 py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCampusFilter('인하공전 캠퍼스');
                    setShowCampusMenu(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer ${
                    selectedCampusFilter === '인하공전 캠퍼스'
                      ? 'text-[#4B44E5] bg-[#EEF0FF]/60'
                      : 'text-slate-700'
                  }`}
                >
                  인하공전 캠퍼스 전체
                </button>
                {CAMPUS_SAFE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setSelectedCampusFilter(z.name);
                      setShowCampusMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer ${
                      selectedCampusFilter === z.name
                        ? 'text-[#4B44E5] bg-[#EEF0FF]/60'
                        : 'text-slate-700'
                    }`}
                  >
                    {z.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Input */}
          <div className="flex-1 min-w-0 flex items-center gap-2 bg-[#F2F3F7] rounded-xl px-3 h-10 focus-within:ring-2 focus-within:ring-[#4B44E5]/40 focus-within:bg-white transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공책, 과잠, 기자재 검색"
              aria-label="캠퍼스 물품 검색"
              className="w-full bg-transparent text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="검색어 지우기"
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Notification & Profile Icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowNotifDrawer((v) => !v);
                setUnreadNotif(false);
              }}
              aria-label="캠퍼스 거래 알림"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotif && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF5B35] ring-2 ring-white" />
              )}
            </button>

            <button
              type="button"
              onClick={onNavigateProfile}
              aria-label="내 프로필"
              className="w-9 h-9 rounded-full bg-[#4B44E5] text-white flex items-center justify-center shadow-sm hover:bg-[#3F38D1] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Notification Popover Drawer */}
      {showNotifDrawer && (
        <div className="max-w-6xl mx-auto px-4 pt-2">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">캠퍼스 실시간 알림</span>
              <button
                type="button"
                onClick={() => setShowNotifDrawer(false)}
                className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                닫기
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowNotifDrawer(false);
                onNavigateChat();
              }}
              className="w-full text-left rounded-xl bg-[#F4F5FB] hover:bg-[#EEF0FF] p-2.5 text-xs transition-colors cursor-pointer"
            >
              <p className="font-semibold text-slate-900">
                인하항공이 (항공기계과)님과의 공강 직거래 약속
              </p>
              <p className="text-slate-500 mt-0.5">
                목요일 15:10 · 7호관 1층 로비 벤치 앞
              </p>
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 pt-3 space-y-3.5">
        {/* Live Campus Transaction Banner */}
        <button
          type="button"
          onClick={() => setTickerIndex((i) => (i + 1) % TICKER_MESSAGES.length)}
          className="w-full text-left bg-[#ECEEFF] hover:bg-[#E4E7FF] transition-colors rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                realtimeConnected ? 'bg-[#4B44E5]' : 'bg-[#4B44E5]/70'
              }`}
              aria-hidden="true"
            />
            <p className="text-[13px] font-semibold text-slate-800 leading-snug">
              {TICKER_MESSAGES[tickerIndex]}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#4B44E5] shrink-0" />
        </button>

        {/* Horizontal Category Filter Pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
          role="tablist"
          aria-label="상품 카테고리 필터"
        >
          {HOME_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] ?? LayoutGrid;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`min-h-[38px] px-3.5 rounded-full flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#3D35B8] text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feed Section Header */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[17px] font-extrabold tracking-tight text-slate-900">
              방금 올라온 캠퍼스 꿀템
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-[#ECEEFF] text-[#4B44E5] text-[11px] font-bold whitespace-nowrap">
              인하공전 인증
            </span>
          </div>

          <button
            type="button"
            onClick={cycleSort}
            className="min-h-[36px] px-2 flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
          >
            <span>{sortLabel}</span>
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Product Grid */}
        {isLoading && listings.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-2.5 border border-slate-100 animate-pulse space-y-2.5"
              >
                <div className="aspect-square rounded-xl bg-slate-200/70" />
                <div className="h-4 bg-slate-200/70 rounded w-4/5" />
                <div className="h-4 bg-slate-200/70 rounded w-2/5" />
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">
              조건에 맞는 캠퍼스 물품이 아직 없어요.
            </p>
            <p className="text-xs text-slate-500">
              필터를 초기화하거나 첫 번째 학우 매물을 등록해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCampusFilter('인하공전 캠퍼스');
                onSelectCategory('전체');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#EEF0FF] text-[#4B44E5] text-xs font-bold cursor-pointer"
            >
              전체 매물 다시 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {filteredListings.map((item) => {
              const isLiked = likedIds.has(item.id);
              const badgeText =
                item.trade_status === 'reserved'
                  ? '예약중'
                  : item.trade_status === 'completed'
                    ? '거래완료'
                    : item.urgency_badge;

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="bg-white rounded-[18px] border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col cursor-pointer hover:shadow-md transition-shadow group"
                >
                  {/* Thumbnail + Overlay Badge + Heart */}
                  <div className="relative aspect-[1/0.94] w-full bg-slate-100 overflow-hidden">
                    <ItemVisual
                      src={item.image_url}
                      title={item.title}
                      category={item.category}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />

                    {badgeText && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-1 rounded-full text-[10.5px] font-bold tracking-tight shadow-sm whitespace-nowrap ${getUrgencyBadgeStyle(
                          badgeText,
                        )}`}
                      >
                        {badgeText}
                      </span>
                    )}

                    <button
                      type="button"
                      aria-label={isLiked ? '찜 해제' : '찜하기'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item);
                      }}
                      className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          isLiked ? 'fill-[#FF5B35] text-[#FF5B35]' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h2 className="text-[13px] font-semibold text-slate-900 leading-[1.35] line-clamp-2 min-h-[35px]">
                        {item.title}
                      </h2>
                      <div className="mt-1.5">
                        {item.is_free_share || item.price_krw === 0 ? (
                          <span className="text-[15px] font-extrabold text-[#FF5B35]">
                            나눔
                          </span>
                        ) : (
                          <span className="text-[15.5px] font-extrabold text-slate-900 tabular-nums">
                            {formatKrw(item.price_krw)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[11px] pt-0.5">
                      <span className="flex items-center gap-0.5 font-medium text-[#4B44E5] truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.campus_zone}</span>
                      </span>
                      <span className="text-slate-400 shrink-0 tabular-nums">
                        {formatRelativeTime(item.created_at)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
