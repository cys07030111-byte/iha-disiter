import { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  Settings,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { formatKrw, formatRelativeTime } from '../../data/mockSeed';
import type { Listing, Profile, TradeReview } from '../../lib/supabase';
import { ItemVisual } from '../ItemVisual';

interface StudentProfileScreenProps {
  profile: Profile;
  myListings: Listing[];
  reviews: TradeReview[];
  onSelectListing: (listing: Listing) => void;
  onOpenOnboarding: () => void;
}

export function StudentProfileScreen({
  profile,
  myListings,
  reviews,
  onSelectListing,
  onOpenOnboarding,
}: StudentProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'reviews'>('reviews');
  const [showSettingsToast, setShowSettingsToast] = useState(false);

  const sellingItems = myListings.filter((i) => i.trade_status !== 'completed');
  const completedItems = myListings.filter((i) => i.trade_status === 'completed');

  const displayName = profile.full_name || profile.name || '이이나';
  const majorYear = profile.major_year || '항공운항과 22학번';
  const mannerScore = profile.manner_score ?? 4.45;
  const mannerPercent = profile.manner_percent ?? 99;
  const badges = profile.praise_badges ?? [
    { icon: '⏱️', label: '시간 약속을 칼같이 지켜요', count: 24 },
    { icon: '💬', label: '답변이 친절하고 빨라요', count: 31 },
    { icon: '📚', label: '전공책 상태가 설명과 같아요', count: 18 },
  ];
  const totalPraise = badges.reduce((sum, b) => sum + b.count, 0);

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - mannerPercent / 100);

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-[16px] font-bold text-slate-900">
            재학생 프로필 및 캠퍼스 신뢰도
          </h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setShowSettingsToast(true);
                setTimeout(() => setShowSettingsToast(false), 2200);
              }}
              aria-label="프로필 설정"
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onOpenOnboarding}
              aria-label="인증 관리"
              className="relative w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5B35]" />
            </button>
          </div>
        </div>
      </header>

      {showSettingsToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          {profile.portal_email || 'leena22@itc.ac.kr'} 계정으로 인증되어 있습니다.
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-3.5">
        {/* Profile Identity & Campus Verification Card */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#3B82F6] via-[#4B44E5] to-[#6366F1] text-white flex items-center justify-center text-xl font-extrabold shrink-0 shadow-sm">
              {displayName.slice(0, 1)}
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#4B44E5] text-white ring-2 ring-white flex items-center justify-center text-[11px]">
                ✈️
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[19px] font-extrabold text-slate-900">
                  {displayName}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#4B44E5] text-[11px] font-bold">
                  <span>인증완료</span>
                  <CheckCircle2 className="w-3 h-3" />
                </span>
              </div>
              <p className="text-[13px] text-slate-600 mt-0.5">{majorYear}</p>
              <p className="text-[12.5px] font-bold text-[#4B44E5] mt-0.5">
                인하공업전문대학 정회원
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-[#F6F7FB] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[13px]">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <GraduationCap className="w-4 h-4 text-[#4B44E5]" />
                <span>인하공전 포털 메일 인증</span>
              </span>
              <span className="font-bold text-[#4B44E5]">인증완료</span>
            </div>

            <div className="bg-[#F6F7FB] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[13px]">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <CreditCard className="w-4 h-4 text-[#FF5B35]" />
                <span>모바일 학생증 (2026-1학기)</span>
              </span>
              <span className="font-bold text-[#FF5B35]">최신 갱신</span>
            </div>
          </div>
        </section>

        {/* Campus Manner Score Card */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#FF5B35]" />
              <h2 className="text-[15px] font-extrabold text-slate-900">
                캠퍼스 매너학점
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#FF5B35] text-white text-[11px] font-bold">
              A+ 최우수 등급
            </span>
          </div>

          <div className="bg-[#F7F8FC] rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[30px] font-extrabold tracking-tight text-slate-900">
                  {mannerScore.toFixed(2)}
                </span>
                <span className="text-base font-bold text-slate-400">/ 4.5</span>
              </div>
              <p className="text-[12px] font-bold text-[#4B44E5]">
                인하공전 학우 중 상위 2% 매너 우수자입니다 ✨
              </p>
            </div>

            {/* Circular Progress Donut */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#FFE6DF"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#FF5B35"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute text-[13px] font-extrabold text-slate-900 tabular-nums">
                {mannerPercent}%
              </span>
            </div>
          </div>

          {/* 3 Progress Metric Bars */}
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <Clock className="w-3.5 h-3.5 text-[#4B44E5]" />
                  <span>약속 준수율</span>
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {profile.promise_rate || '100% (A+)'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-full rounded-full bg-[#3D35B8]" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <Zap className="w-3.5 h-3.5 text-[#4B44E5]" />
                  <span>응답 속도</span>
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {profile.response_speed || '3분 이내 (A+)'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[96%] rounded-full bg-[#3D35B8]" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <BookOpen className="w-3.5 h-3.5 text-[#FF5B35]" />
                  <span>물품 상태 일치도</span>
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {profile.condition_match || '4.5 / 4.5'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[98%] rounded-full bg-[#FF5B35]" />
              </div>
            </div>
          </div>
        </section>

        {/* Alumni Praise Badges */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-slate-900">동문 칭찬 배지</h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              총 {totalPraise}회 수령
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <div
                key={b.label}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F5F6FA] border border-slate-200/70 text-[12.5px]"
              >
                <span>{b.icon || '👍'}</span>
                <span className="font-semibold text-slate-800">{b.label}</span>
                <span className="font-extrabold text-[#4B44E5] tabular-nums">{b.count}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Segmented Tabs: Selling / Completed / Reviews */}
        <section className="space-y-3">
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#EAECEF]">
            <button
              type="button"
              onClick={() => setActiveTab('selling')}
              className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-all cursor-pointer tabular-nums ${
                activeTab === 'selling'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              판매 물품 ({Math.max(4, sellingItems.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-all cursor-pointer tabular-nums ${
                activeTab === 'completed'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              거래 완료 ({19 + completedItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`min-h-[40px] rounded-xl text-[12.5px] font-bold transition-all cursor-pointer tabular-nums ${
                activeTab === 'reviews'
                  ? 'bg-white text-[#4B44E5] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              후기 ({20 + reviews.length})
            </button>
          </div>

          {activeTab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((rev) => {
                const badgeShort =
                  rev.reviewer_dept_badge || rev.reviewer_major_year.slice(0, 2);
                const itemTitle = rev.item_title || rev.listing_title || '인하공전 거래 물품';
                const timeText =
                  rev.relative_time ||
                  (rev.created_at ? formatRelativeTime(rev.created_at) : '최근');

                return (
                  <article
                    key={rev.id}
                    className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-[#ECEEFF] text-[#4B44E5] text-xs font-extrabold flex items-center justify-center shrink-0">
                          {badgeShort}
                        </div>
                        <div>
                          <p className="text-[13.5px] font-bold text-slate-900">
                            {rev.reviewer_major_year}
                          </p>
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 fill-[#FF5B35] text-[#FF5B35]"
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11.5px] text-slate-400">{timeText}</span>
                    </div>

                    <p className="text-[13px] text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>

                    <div className="pt-1 flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{itemTitle}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === 'selling' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sellingItems.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="bg-white rounded-2xl p-3 border border-slate-100 shadow-sm flex items-center gap-3 text-left hover:border-[#4B44E5]/40 transition-colors cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                    <ItemVisual
                      src={item.image_url}
                      title={item.title}
                      category={item.category}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-sm font-extrabold text-[#4B44E5] mt-1 tabular-nums">
                      {item.is_free_share ? '나눔' : formatKrw(item.price_krw)}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.campus_zone}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 text-center space-y-1.5">
              <p className="text-sm font-bold text-slate-800">
                총 {19 + completedItems.length}건의 안전 직거래를 완료했어요!
              </p>
              <p className="text-xs text-slate-500">
                도서관 1층 로비와 7호관 출입구에서 가장 많은 거래가 성사되었습니다.
              </p>
            </div>
          )}
        </section>

        {/* Bottom Campus Security Guarantee Box */}
        <section className="bg-[#EEF0FF] rounded-2xl p-4 flex items-start gap-2.5 text-[12px] leading-relaxed text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#4B44E5] shrink-0 mt-0.5" />
          <p>
            인하공전 마켓의 모든 학우 프로필은 본교 종합정보시스템 계정 및 학생증 승인을 필수로 거치며 안전하게 보호됩니다.
          </p>
        </section>
      </main>
    </div>
  );
}
