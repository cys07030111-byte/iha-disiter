import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MoreVertical,
  Share2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  formatKrw,
  formatRelativeTime,
} from '../../data/mockSeed';
import type { Listing } from '../../lib/supabase';
import { CampusMapSvg } from '../CampusMapSvg';
import { ItemVisual } from '../ItemVisual';

interface ProductDetailsScreenProps {
  listing: Listing;
  isLiked: boolean;
  onToggleLike: (listing: Listing) => void;
  onBack: () => void;
  onReserveAndChat: (listing: Listing, chosenZone: string) => Promise<void> | void;
  onViewSellerProfile: () => void;
}

export function ProductDetailsScreen({
  listing,
  isLiked,
  onToggleLike,
  onBack,
  onReserveAndChat,
  onViewSellerProfile,
}: ProductDetailsScreenProps) {
  const gallery =
    listing.gallery_urls && listing.gallery_urls.length > 0
      ? listing.gallery_urls
      : [listing.image_url];

  const [photoIdx, setPhotoIdx] = useState(0);
  const [selectedZone, setSelectedZone] = useState(
    listing.recommended_zones?.[0] || listing.campus_zone || '도서관 1층 로비',
  );
  const [isReserving, setIsReserving] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const zonesList =
    listing.recommended_zones && listing.recommended_zones.length >= 4
      ? listing.recommended_zones.slice(0, 4)
      : CAMPUS_SAFE_ZONES.map((z) => z.name);

  const activeZoneMeta =
    CAMPUS_SAFE_ZONES.find((z) => z.name === selectedZone) || CAMPUS_SAFE_ZONES[0];

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Ignore clipboard permission failure
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  const handleReserveClick = async () => {
    setIsReserving(true);
    try {
      await onReserveAndChat(listing, selectedZone);
    } finally {
      setIsReserving(false);
    }
  };

  const checklist =
    listing.condition_checklist && listing.condition_checklist.length > 0
      ? listing.condition_checklist
      : [
          '오염/헤짐 없음 (세탁 및 보관 완료)',
          '실습 1학기 착용 (주 1회 실착)',
          '이름표 미부착 (새 학기 바로 착용 가능)',
        ];

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28 lg:pb-12">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-[16px] font-bold text-slate-900 truncate">
            상품 상세 및 안전예약
          </h1>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShare}
              aria-label="공유하기"
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onViewSellerProfile}
              aria-label="판매자 신뢰도 보기"
              className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <MoreVertical className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {shareToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          상품 링크가 복사되었습니다.
        </div>
      )}

      <main className="max-w-5xl mx-auto lg:px-4 lg:pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Image Carousel & Seller Info */}
          <div className="lg:col-span-6 space-y-3">
            {/* Image Carousel */}
            <div className="relative aspect-[1/0.92] w-full bg-slate-200 lg:rounded-2xl overflow-hidden">
              <ItemVisual
                src={gallery[photoIdx]}
                title={listing.title}
                category={listing.category}
                className="w-full h-full object-cover"
              />

              {/* Top-left Verified Badge */}
              <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4B44E5] text-white text-[11px] font-bold shadow-sm">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>인하공전 인증</span>
              </div>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="이전 사진"
                    onClick={() =>
                      setPhotoIdx((i) => (i - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="다음 사진"
                    onClick={() => setPhotoIdx((i) => (i + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Bottom Dots & Counter */}
              <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
                {gallery.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`${idx + 1}번 사진`}
                    onClick={() => setPhotoIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === photoIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                    }`}
                  />
                ))}
              </div>

              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-[11px] font-semibold tabular-nums">
                {photoIdx + 1} / {Math.max(1, gallery.length)}
              </span>
            </div>

            {/* Seller Card */}
            <div className="px-4 lg:px-0">
              <button
                type="button"
                onClick={onViewSellerProfile}
                className="w-full text-left bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm flex items-center justify-between gap-3 hover:border-[#4B44E5]/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#4B44E5] to-[#7B74F5] text-white font-bold flex items-center justify-center shrink-0 text-sm">
                    {listing.seller_name.slice(0, 1)}
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#4B44E5] text-white ring-2 ring-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-slate-900 truncate">
                      {listing.seller_major_year} ✈️
                    </div>
                    <div className="text-[11.5px] text-slate-500 mt-0.5">
                      인하공전 재학생 인증 완료
                    </div>
                  </div>
                </div>

                <div className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4B44E5] text-xs font-bold flex items-center gap-1 shrink-0 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#4B44E5]" />
                  <span>{listing.seller_rating_text}</span>
                </div>
              </button>
            </div>
          </div>

          {/* Right Column: Info Card + Safe Direct Trade Zone Card */}
          <div className="lg:col-span-6 px-4 lg:px-0 space-y-3.5">
            {/* Main Listing Details Card */}
            <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#F2F3F7] text-slate-600 text-[11px] font-semibold">
                  {listing.category} · {listing.department_tag}
                </span>
                <span className="text-[11.5px] text-slate-400 tabular-nums">
                  {formatRelativeTime(listing.created_at)} · 조회 {listing.view_count}
                </span>
              </div>

              <h2 className="text-[18px] font-extrabold text-slate-900 leading-snug">
                {listing.title}
              </h2>

              <div className="flex items-baseline gap-2.5 flex-wrap">
                {listing.is_free_share || listing.price_krw === 0 ? (
                  <span className="text-[24px] font-extrabold text-[#FF5B35]">
                    무료 나눔
                  </span>
                ) : (
                  <span className="text-[25px] font-extrabold text-[#FF5B35] tabular-nums">
                    {formatKrw(listing.price_krw)}
                  </span>
                )}

                {listing.original_price_krw && listing.original_price_krw > listing.price_krw && (
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    {formatKrw(listing.original_price_krw)}
                  </span>
                )}

                {listing.discount_rate_text && (
                  <span className="px-2 py-0.5 rounded-md bg-[#FFEAE4] text-[#D95530] text-[11px] font-bold">
                    {listing.discount_rate_text}
                  </span>
                )}
              </div>

              {/* Condition Checklist Box */}
              <div className="bg-[#F5F6FA] rounded-xl p-3.5 space-y-2.5">
                <h3 className="text-[12.5px] font-bold text-slate-700">
                  상품 상태 체크리스트
                </h3>
                <ul className="space-y-2">
                  {checklist.map((line, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-[13px] font-medium text-slate-800"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#4B44E5] text-white flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {listing.description && (
                <p className="text-[13.5px] text-slate-700 leading-relaxed whitespace-pre-line pt-1">
                  {listing.description}
                </p>
              )}
            </section>

            {/* Safe Direct Trade Zone Card */}
            <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4B44E5]" />
                  <h3 className="text-[14.5px] font-extrabold text-slate-900">
                    인하공전 안심 직거래 존
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#4B44E5] text-[11px] font-bold">
                  CCTV 24시
                </span>
              </div>

              <CampusMapSvg
                selectedZone={selectedZone}
                onSelectZone={(z) => setSelectedZone(z)}
              />

              <div className="grid grid-cols-2 gap-2">
                {zonesList.map((zoneName) => {
                  const isSelected = selectedZone === zoneName;
                  return (
                    <button
                      key={zoneName}
                      type="button"
                      onClick={() => setSelectedZone(zoneName)}
                      className={`min-h-[42px] px-3 py-2 rounded-xl text-[12px] font-semibold flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#4B44E5] text-white shadow-sm'
                          : 'bg-[#F4F5F8] text-slate-700 hover:bg-slate-200/70'
                      }`}
                    >
                      <span className="truncate">{zoneName}</span>
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-white text-[#4B44E5] flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#EEF0FF] rounded-xl p-3 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#4B44E5] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-[#4B44E5]">추천: {selectedZone}</p>
                  <p className="text-[#4B44E5]/80 mt-0.5">
                    {activeZoneMeta.recommendation}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleLike(listing)}
            aria-label={isLiked ? '관심 상품 해제' : '관심 상품 등록'}
            className="w-12 h-12 rounded-xl bg-[#F4F5F8] hover:bg-slate-200/70 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <Heart
              className={`w-5 h-5 ${
                isLiked ? 'fill-[#FF5B35] text-[#FF5B35]' : 'text-slate-600'
              }`}
            />
          </button>

          <button
            type="button"
            disabled={isReserving}
            onClick={handleReserveClick}
            className="flex-1 h-12 rounded-xl bg-[#FF5B35] hover:bg-[#EE4D28] text-white font-bold text-[15px] shadow-md shadow-[#FF5B35]/25 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
          >
            {isReserving
              ? '안전예약 및 채팅방 여는 중...'
              : listing.trade_status === 'reserved'
                ? '예약 중 · 1:1 공강 채팅하기'
                : '안전예약하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
