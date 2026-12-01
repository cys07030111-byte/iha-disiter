import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Lightbulb,
  MoreVertical,
  ScanBarcode,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CAMPUS_SAFE_ZONES,
  DEPARTMENT_TAGS,
  formatKrw,
  GENERATED_IMAGES,
  HOME_CATEGORIES,
  ISBN_BOOK_PRESETS,
} from '../../data/mockSeed';
import {
  DEFAULT_STUDENT_UUID,
  uploadImageToMarketMedia,
  type NewListingPayload,
  type Profile,
} from '../../lib/supabase';

interface SellItemScreenProps {
  profile: Profile;
  onBack: () => void;
  onSubmitListing: (payload: NewListingPayload) => Promise<{ ok: boolean; error?: string }>;
}

const CONDITION_PRESETS = [
  '오염/헤짐 없음 (깨끗함)',
  '필기 거의 없음',
  '직거래 시 상태 확인 가능',
];

export function SellItemScreen({
  profile,
  onBack,
  onSubmitListing,
}: SellItemScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [photos, setPhotos] = useState<string[]>([
    GENERATED_IMAGES.cTextbook,
  ]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('전공서적');
  const [departmentTag, setDepartmentTag] = useState('컴퓨터정보');
  const [priceText, setPriceText] = useState('18000');
  const [originalPriceText, setOriginalPriceText] = useState('35000');
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [allowPriceOffer, setAllowPriceOffer] = useState(true);
  const [selectedZone, setSelectedZone] = useState('도서관 1층 로비');
  const [description, setDescription] = useState('');
  const [isbnBarcode, setIsbnBarcode] = useState<string | null>(null);
  const [marketAvgPrice, setMarketAvgPrice] = useState<number>(18000);
  const [selectedChecklist, setSelectedChecklist] = useState<string[]>([
    CONDITION_PRESETS[0],
    CONDITION_PRESETS[1],
  ]);

  const [showIsbnModal, setShowIsbnModal] = useState(false);
  const [manualIsbn, setManualIsbn] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploadingPhoto(true);
    setErrorMsg(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files.slice(0, 10 - photos.length)) {
        const res = await uploadImageToMarketMedia(file);
        if (res.url) {
          uploadedUrls.push(res.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setPhotos((prev) => [...prev, ...uploadedUrls].slice(0, 10));
      }
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const applyIsbnPreset = (preset: (typeof ISBN_BOOK_PRESETS)[number]) => {
    setIsbnBarcode(preset.isbn);
    setTitle(preset.title);
    setCategory(preset.category);
    setDepartmentTag(preset.department_tag);
    setPriceText(String(preset.market_avg_price_krw));
    setOriginalPriceText(String(preset.original_price_krw));
    setMarketAvgPrice(preset.market_avg_price_krw);
    setIsFreeShare(false);
    setDescription(preset.description);
    setShowIsbnModal(false);
  };

  const handleManualIsbnLookup = () => {
    const cleaned = manualIsbn.trim();
    if (!cleaned) return;
    const match = ISBN_BOOK_PRESETS.find((b) => b.isbn === cleaned) || ISBN_BOOK_PRESETS[0];
    applyIsbnPreset({ ...match, isbn: cleaned });
    setManualIsbn('');
  };

  const toggleChecklistItem = (item: string) => {
    setSelectedChecklist((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const numericPrice = isFreeShare ? 0 : Math.max(0, Number(priceText.replace(/[^0-9]/g, '')) || 0);
  const numericOriginal = Math.max(0, Number(originalPriceText.replace(/[^0-9]/g, '')) || 0);
  const computedDiscount =
    !isFreeShare && numericOriginal > numericPrice && numericOriginal > 0
      ? `${Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100)}% 절약`
      : isFreeShare
        ? '무료나눔'
        : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (photos.length === 0) {
      setErrorMsg('대표 사진을 1장 이상 등록해 주세요.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: NewListingPayload = {
        seller_id: profile.id || DEFAULT_STUDENT_UUID,
        title: title.trim().slice(0, 40),
        price_krw: numericPrice,
        original_price_krw: numericOriginal > 0 ? numericOriginal : null,
        discount_rate_text: computedDiscount,
        category: isFreeShare ? '무료나눔' : category,
        department_tag: departmentTag,
        seller_name: profile.full_name || profile.name || '이이나',
        seller_major_year: profile.major_year || '항공운항과 22학번',
        seller_rating_text: `${(profile.manner_score ?? 4.45).toFixed(2)} / 4.5 (A+)`,
        campus_zone: selectedZone,
        recommended_zones: CAMPUS_SAFE_ZONES.map((z) => z.name),
        urgency_badge: isFreeShare ? '나눔 🎁' : '방금 등록 ✨',
        trade_status: 'available',
        is_free_share: isFreeShare,
        allow_price_offer: allowPriceOffer,
        condition_checklist:
          selectedChecklist.length > 0 ? selectedChecklist : [CONDITION_PRESETS[0]],
        description:
          description.trim() ||
          `${selectedZone}에서 직거래 희망합니다. 인하공전 학우분 편하게 채팅 주세요!`,
        isbn_barcode: isbnBarcode,
        market_avg_price_krw: marketAvgPrice,
        image_url: photos[0],
        gallery_urls: photos,
        view_count: 1,
        like_count: 0,
      };

      const res = await onSubmitListing(payload);
      if (!res.ok) {
        setErrorMsg(res.error || '등록 중 오류가 발생했습니다.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-slate-900">중고 물품 등록하기</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowIsbnModal(true)}
              aria-label="바코드 스캔"
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setShowIsbnModal(true)}
              aria-label="더보기"
              className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <MoreVertical className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 pt-4 space-y-3.5">
        {/* Photo Upload Card */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-[14.5px] font-extrabold text-slate-900">사진 등록</h2>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-semibold">
                필수 1장 이상
              </span>
            </div>
            <span className="text-xs font-bold text-[#4B44E5] tabular-nums">
              {photos.length}/10
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploadingPhoto || photos.length >= 10}
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-2xl border border-dashed border-slate-300 bg-[#F8F9FC] hover:bg-[#EEF0FF]/60 hover:border-[#4B44E5] flex flex-col items-center justify-center gap-1 shrink-0 text-[#4B44E5] cursor-pointer transition-colors disabled:opacity-50"
            >
              <Camera className="w-5 h-5" />
              <span className="text-[11px] font-semibold">
                {isUploadingPhoto ? '업로드중' : '추가'}
              </span>
            </button>

            {photos.map((url, idx) => (
              <div
                key={`${url.slice(0, 24)}-${idx}`}
                className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200"
              >
                <img
                  src={url}
                  alt={`등록 사진 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  aria-label="사진 삭제"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
                {idx === 0 && (
                  <span className="absolute inset-x-0 bottom-0 bg-[#4B44E5]/95 text-white text-[10px] font-bold text-center py-0.5">
                    대표사진
                  </span>
                )}
              </div>
            ))}
          </div>

          <p className="text-[11.5px] text-slate-400">
            첫 번째 사진이 캠퍼스 피드 메인에 노출됩니다. (Supabase market-media 연동)
          </p>
        </section>

        {/* ISBN Smart Barcode Scan Banner */}
        <section className="rounded-[22px] bg-gradient-to-br from-[#4338CA] via-[#4B44E5] to-[#564FE8] text-white p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <ScanBarcode className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-[#FF5B35] text-white text-[10.5px] font-bold">
                  스마트 추천
                </span>
                <h2 className="text-[15px] font-extrabold">전공서적 바코드 스캔</h2>
              </div>
              <p className="text-[12px] text-white/85 leading-relaxed">
                책 뒷면 ISBN 바코드를 찍으면 정가와 인하공전 최근 실거래가가 자동 입력됩니다!
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowIsbnModal(true)}
              className="px-4 py-2 rounded-full bg-white text-[#4B44E5] hover:bg-slate-50 text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>바코드 스캔하기</span>
            </button>
          </div>
        </section>

        {/* Title, Category, Department Tag, Price */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-4">
          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sell-title" className="text-[13.5px] font-bold text-slate-900">
                글 제목
              </label>
              <span className="text-[11px] text-slate-400">최대 40자</span>
            </div>
            <input
              id="sell-title"
              type="text"
              maxLength={40}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="전자공학과 2학년 회로이론 개정판 (거의 새책)"
              className="w-full bg-[#F4F5F8] rounded-xl px-3.5 py-3 text-[13.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B44E5] focus:bg-white"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-[13.5px] font-bold text-slate-900 mb-2">
              물품 카테고리
            </label>
            <div className="flex flex-wrap gap-2">
              {HOME_CATEGORIES.filter((c) => c.id !== '전체').map((cat) => {
                const active = category === cat.id && !isFreeShare;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      if (cat.id === '무료나눔') {
                        setIsFreeShare(true);
                        setCategory('무료나눔');
                      } else {
                        setIsFreeShare(false);
                        setCategory(cat.id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active || (cat.id === '무료나눔' && isFreeShare)
                        ? 'bg-[#4B44E5] text-white'
                        : 'bg-[#F2F3F7] text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Tag */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] font-bold text-slate-900">
                학과 카테고리 태그
              </span>
              <span className="text-[11.5px] font-semibold text-[#4B44E5]">단일 선택</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENT_TAGS.map((tag) => {
                const active = departmentTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setDepartmentTag(tag.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#3D35B8] text-white shadow-sm'
                        : 'bg-[#F2F3F7] text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selling Price */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="sell-price" className="text-[13.5px] font-bold text-slate-900">
                판매 가격
              </label>
              <button
                type="button"
                onClick={() => setIsFreeShare((v) => !v)}
                className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                  isFreeShare
                    ? 'bg-[#FF5B35] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isFreeShare ? '무료 나눔 선택됨 ✓' : '무료 나눔으로 올리기'}
              </button>
            </div>

            <div className="flex items-center bg-[#F4F5F8] rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#4B44E5] focus-within:bg-white">
              <span className="text-base font-bold text-slate-500 mr-2">₩</span>
              <input
                id="sell-price"
                type="number"
                min={0}
                step={500}
                disabled={isFreeShare}
                value={isFreeShare ? 0 : priceText}
                onChange={(e) => setPriceText(e.target.value)}
                className="w-full bg-transparent text-[17px] font-extrabold text-slate-900 tabular-nums focus:outline-none disabled:text-slate-400"
              />
              <span className="text-sm font-bold text-slate-500 ml-2">원</span>
            </div>

            <div className="bg-[#EEF0FF] rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs">
              <Lightbulb className="w-4 h-4 text-[#FF5B35] shrink-0" />
              <p className="text-slate-700">
                최근 인하공전 거래 평균:{' '}
                <strong className="text-[#4B44E5] tabular-nums">
                  {formatKrw(marketAvgPrice)}
                </strong>{' '}
                {computedDiscount ? `(${computedDiscount})` : '(적정 시세 범위)'}
              </p>
            </div>
          </div>

          {/* Allow Price Offer Toggle */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-[13.5px] font-bold text-slate-900">가격 제안 받기</p>
              <p className="text-[11.5px] text-slate-500">구매 희망자의 네고 요청 허용</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={allowPriceOffer}
              onClick={() => setAllowPriceOffer((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                allowPriceOffer ? 'bg-[#3D35B8]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  allowPriceOffer ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Preferred Campus Trade Zone */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[14.5px] font-extrabold text-slate-900">
                선호 캠퍼스 거래 장소
              </h2>
              <ShieldCheck className="w-4 h-4 text-[#FF5B35]" />
            </div>
            <span className="text-xs font-medium text-slate-400">안심 직거래존</span>
          </div>

          <p className="text-[12px] text-slate-500">
            학우들이 자주 모이는 CCTV 및 유동인구 안심 구역입니다.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {CAMPUS_SAFE_ZONES.map((zone, idx) => {
              const active = selectedZone === zone.name;
              const icons = ['🏛️', '🏢', '🏫', '🍜'];
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZone(zone.name)}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EEF0FF] border-[#4B44E5]/40'
                      : 'bg-[#F6F7FB] border-transparent hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0">{icons[idx]}</span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-bold truncate ${
                          active ? 'text-[#4B44E5]' : 'text-slate-900'
                        }`}
                      >
                        {zone.shortTitle}
                      </p>
                      <p className="text-[10.5px] text-slate-500 truncate">
                        {zone.sublabel}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#4B44E5] text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Detailed Description & Condition Checklist */}
        <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="sell-desc" className="text-[14px] font-bold text-slate-900">
              상세 설명
            </label>
            <span className="text-xs text-slate-400 tabular-nums">
              {description.length} / 1000자
            </span>
          </div>

          <textarea
            id="sell-desc"
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="1학기 수업에 사용한 교재입니다. 필기 여부, 사용감, 직거래 가능한 공강 시간 등을 적어주세요!"
            className="w-full bg-[#F4F5F8] rounded-xl p-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4B44E5] focus:bg-white resize-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {CONDITION_PRESETS.map((preset) => {
              const checked = selectedChecklist.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => toggleChecklistItem(preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#EEF0FF] text-[#4B44E5]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Check className="w-3 h-3" />
                  <span>{preset}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Safety Reminder Box */}
        <section className="bg-[#EEF0FF] rounded-2xl p-3.5 flex items-start gap-2.5 text-[12px] text-slate-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#4B44E5] shrink-0 mt-0.5" />
          <p>
            인하공전 학생 인증 사용자끼리만 거래가 성사되며, 비매너 이용 시 학우 평점이 차감됩니다.
          </p>
        </section>

        {errorMsg && (
          <div className="rounded-xl bg-[#FFEAE4] text-[#C83D18] text-xs font-bold px-4 py-3">
            {errorMsg}
          </div>
        )}

        {/* Sticky Submit CTA */}
        <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="max-w-3xl mx-auto">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl bg-[#FF5B35] hover:bg-[#EE4D28] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md shadow-[#FF5B35]/25 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
            >
              <Check className="w-4 h-4" strokeWidth={2.8} />
              <span>
                {isSubmitting ? 'Supabase에 저장 중...' : '인하공전 마켓에 등록 완료하기'}
              </span>
            </button>
          </div>
        </div>
      </form>

      {/* ISBN Smart Barcode Modal */}
      {showIsbnModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScanBarcode className="w-5 h-5 text-[#4B44E5]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  전공서적 ISBN 바코드 스마트 입력
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIsbnModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                닫기
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={manualIsbn}
                onChange={(e) => setManualIsbn(e.target.value)}
                placeholder="ISBN 13자리 입력 (예: 9791156645122)"
                className="flex-1 bg-[#F4F5F8] rounded-xl px-3 py-2.5 text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4B44E5]"
              />
              <button
                type="button"
                onClick={handleManualIsbnLookup}
                className="px-4 py-2.5 rounded-xl bg-[#4B44E5] text-white text-xs font-bold cursor-pointer"
              >
                조회
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                인하공전 인기 전공서적 즉시 불러오기
              </p>
              {ISBN_BOOK_PRESETS.map((book) => (
                <button
                  key={book.isbn}
                  type="button"
                  onClick={() => applyIsbnPreset(book)}
                  className="w-full text-left p-3 rounded-2xl bg-[#F6F7FB] hover:bg-[#EEF0FF] border border-slate-100 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">
                      {book.title}
                    </span>
                    <span className="text-xs font-extrabold text-[#4B44E5] shrink-0 tabular-nums">
                      {formatKrw(book.market_avg_price_krw)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    ISBN {book.isbn} · 정가 {formatKrw(book.original_price_krw)} ({book.discount_rate_text})
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
