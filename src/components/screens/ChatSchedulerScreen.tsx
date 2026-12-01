import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Handshake,
  Info,
  MapPin,
  MoreVertical,
  Navigation,
  Plus,
  Send,
  Share2,
  ShieldCheck,
  Smile,
  Video,
} from 'lucide-react';
import { formatKrw } from '../../data/mockSeed';
import type { ChatAppointment, ChatMessage, Listing } from '../../lib/supabase';
import { CampusMapSvg } from '../CampusMapSvg';
import { ItemVisual } from '../ItemVisual';

interface ChatSchedulerScreenProps {
  appointment: ChatAppointment;
  linkedListing?: Listing | null;
  onBack: () => void;
  onViewListing: () => void;
  onUpdateAppointment: (updated: ChatAppointment) => Promise<void> | void;
}

const DAYS = ['월', '화', '수', '목', '금'] as const;
const HOURS = ['12:00', '13:00', '15:00'] as const;

export function ChatSchedulerScreen({
  appointment,
  linkedListing,
  onBack,
  onViewListing,
  onUpdateAppointment,
}: ChatSchedulerScreenProps) {
  const [schedulerExpanded, setSchedulerExpanded] = useState(true);
  const [selectedDay, setSelectedDay] = useState(appointment.matched_day || '목');
  const [selectedHour, setSelectedHour] = useState(appointment.matched_time || '15:00');
  const [selectedZone, setSelectedZone] = useState(
    appointment.campus_zone || '7호관 1층 로비 벤치 앞',
  );
  const [draft, setDraft] = useState('');
  const [showMapModal, setShowMapModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const messages: ChatMessage[] = appointment.messages ?? [];

  const title = linkedListing?.title || appointment.listing_title || '건축제도 실습 도구 세트';
  const price = linkedListing?.price_krw ?? appointment.listing_price_krw ?? 25000;
  const image = linkedListing?.image_url || appointment.listing_image_url || '';

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
  };

  const handleSelectSlot = async (day: string, hour: string, customZone?: string) => {
    setSelectedDay(day);
    setSelectedHour(hour);
    const nextZone =
      customZone ||
      (day === '화' ? '도서관 1층 로비' : '7호관 1층 로비 벤치 앞');
    setSelectedZone(nextZone);

    const endHour = hour === '12:00' ? '13:00' : hour === '13:00' ? '14:00' : '16:00';
    const nextLabel = `${day}요일 ${hour === '15:00' ? '15:10' : hour} (수업 직후 공강)`;

    const updated: ChatAppointment = {
      ...appointment,
      matched_day: day,
      matched_time: hour,
      campus_zone: nextZone,
      appointment_label: nextLabel,
      status: '약속 완료',
    };
    await onUpdateAppointment(updated);
    showToast(`공강 직거래 일정이 ${day} ${hour}~${endHour}로 업데이트되었습니다.`);
  };

  const handleSendMessage = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const now = new Date();
    const hourNum = now.getHours();
    const minStr = String(now.getMinutes()).padStart(2, '0');
    const period = hourNum >= 12 ? '오후' : '오전';
    const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'buyer',
      sender_name: '이이나',
      text: trimmed,
      time_label: `${period} ${displayHour}:${minStr}`,
      read: true,
    };

    const updated: ChatAppointment = {
      ...appointment,
      messages: [...messages, newMsg],
    };

    setDraft('');
    await onUpdateAppointment(updated);
  };

  const handleDownloadIcs = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//InhaTC Market//Campus Direct Trade//KO',
      'BEGIN:VEVENT',
      `SUMMARY:[인하공전 마켓] ${title} 직거래`,
      `LOCATION:${selectedZone}`,
      `DESCRIPTION:인하공업전문대학 안심 직거래 약속 (${selectedDay} ${selectedHour})`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inhatc-trade-schedule.ics';
    a.click();
    URL.revokeObjectURL(url);
    showToast('캘린더 일정(.ics)을 저장했습니다.');
  };

  const endHourDisplay =
    selectedHour === '12:00' ? '13:00' : selectedHour === '13:00' ? '14:00' : '16:00';

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col pb-24">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-bold text-slate-900 truncate">
            1:1 채팅 및 공강 스케줄러
          </h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => showToast('채팅 약속 요약이 복사되었습니다.')}
              aria-label="공유"
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              aria-label="장소 확인"
              className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <MoreVertical className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Pinned Product Summary Strip */}
        <div className="max-w-3xl mx-auto px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              <ItemVisual src={image} title={title} category="실습 기자재/노트북" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-[#FFEAE4] text-[#D95530] text-[10px] font-bold shrink-0">
                  예약 중
                </span>
                <span className="text-[13px] font-semibold text-slate-900 truncate">
                  {title}
                </span>
              </div>
              <p className="text-[14px] font-extrabold text-[#4B44E5] mt-0.5 tabular-nums">
                {price === 0 ? '나눔' : formatKrw(price)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onViewListing}
            className="px-3 py-1.5 rounded-full bg-[#F2F3F7] hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            상품보기 &gt;
          </button>
        </div>
      </header>

      {toastMsg && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-3.5 space-y-4">
        {/* Campus Free-Period Scheduler Card */}
        <section className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm space-y-3">
          <button
            type="button"
            onClick={() => setSchedulerExpanded((v) => !v)}
            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4B44E5]" />
                <h2 className="text-[14.5px] font-extrabold text-slate-900">
                  캠퍼스 공강 직거래 스케줄러
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#4B44E5] text-[10.5px] font-bold tabular-nums">
                  인기 92%
                </span>
              </div>
              <p className="text-[11.5px] text-slate-500 mt-0.5">
                서로의 시간표를 비교해 1분 컷 접선 완료!
              </p>
            </div>
            <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              {schedulerExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          {schedulerExpanded && (
            <div className="space-y-3 pt-1">
              <div className="bg-[#EEF0FF] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#4B44E5]">
                  ✨ 공강 일치! {selectedDay} {selectedHour} ~ {endHourDisplay}
                </span>
                <span className="text-slate-500 font-medium">인하공전 7호관 인근</span>
              </div>

              {/* Weekly Timetable Grid */}
              <div className="bg-[#F8F9FC] rounded-xl p-2.5 border border-slate-100">
                <div className="grid grid-cols-6 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-1.5">
                  <div>교시</div>
                  {DAYS.map((day) => (
                    <div
                      key={day}
                      className={day === selectedDay ? 'text-[#4B44E5] font-bold' : ''}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  {HOURS.map((hour) => (
                    <div key={hour} className="grid grid-cols-6 gap-1.5 items-center">
                      <div className="text-[11px] font-medium text-slate-500 text-center tabular-nums">
                        {hour}
                      </div>
                      {DAYS.map((day) => {
                        const isMatched = day === selectedDay && hour === selectedHour;
                        const isAltFree = day === '화' && hour === '12:00';
                        return (
                          <button
                            key={`${day}-${hour}`}
                            type="button"
                            onClick={() => handleSelectSlot(day, hour)}
                            className={`h-8 rounded-lg text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                              isMatched
                                ? 'bg-[#4B44E5] text-white shadow-sm'
                                : isAltFree
                                  ? 'bg-[#E5E7FF] text-[#4B44E5]'
                                  : 'bg-[#EEF0F5] hover:bg-slate-200/80 text-slate-400'
                            }`}
                          >
                            {isMatched ? '매칭' : isAltFree ? '•' : ''}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Suggest Chips */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-slate-500">
                  추천 직거래 슬롯 터치하여 제안하기
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectSlot('화', '12:00', '도서관 1층 로비')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      selectedDay === '화' && selectedHour === '12:00'
                        ? 'bg-[#EEF0FF] text-[#4B44E5] border border-[#4B44E5]/40'
                        : 'bg-[#F2F3F7] text-slate-700'
                    }`}
                  >
                    <span>🕒 화 12:00 @도서관</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectSlot('목', '15:00', '7호관 1층 로비 벤치 앞')
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      selectedDay === '목' && selectedHour === '15:00'
                        ? 'bg-[#EEF0FF] text-[#4B44E5] border border-[#4B44E5]/40'
                        : 'bg-[#F2F3F7] text-slate-700'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>목 15:00 @학생회관/7호관</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Date Divider & Security Pill */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <span className="px-3 py-1 rounded-full bg-[#E9EBF2] text-slate-600 text-[11px] font-semibold">
            오늘 ({selectedDay}요일)
          </span>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-100 shadow-sm text-[11.5px] font-medium text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4B44E5]" />
            <span>인하공전 학생증 인증 학우간의 안심 거래 채팅입니다.</span>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="space-y-3">
          {messages.map((msg) => {
            const isMine = msg.sender === 'buyer';
            if (isMine) {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1">
                  <div className="max-w-[82%] bg-[#4B44E5] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-[13.5px] leading-relaxed shadow-sm">
                    {msg.text}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400 pr-1">
                    {msg.read && <span className="text-[#4B44E5] font-semibold">읽음</span>}
                    <span>{msg.time_label}</span>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {msg.sender_name.slice(0, 1)}
                </div>
                <div className="space-y-1 max-w-[80%]">
                  <p className="text-[11px] font-medium text-slate-500 pl-0.5">
                    {msg.sender_name}
                  </p>
                  <div className="bg-white border border-slate-100 text-slate-800 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm">
                    {msg.text}
                  </div>
                  <p className="text-[10.5px] text-slate-400 pl-0.5">{msg.time_label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Confirmed Appointment Card */}
        <section className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#EEF0FF] text-[#4B44E5] flex items-center justify-center shrink-0">
                <Handshake className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-extrabold text-slate-900">
                직거래 약속이 확정되었습니다
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FF5B35] text-white text-[11px] font-bold whitespace-nowrap">
              {appointment.status || '약속 완료'}
            </span>
          </div>

          <div className="bg-[#F6F7FB] rounded-xl p-3.5 space-y-2 text-[13px]">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Calendar className="w-4 h-4 text-[#4B44E5] shrink-0" />
              <span>
                {appointment.appointment_label ||
                  `${selectedDay}요일 ${selectedHour === '15:00' ? '15:10' : selectedHour} (수업 직후 공강)`}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <MapPin className="w-4 h-4 text-[#4B44E5] shrink-0" />
              <span className="font-semibold text-slate-800">{selectedZone}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200/80 text-slate-600 text-[10.5px] font-semibold">
                <Video className="w-3 h-3" />
                CCTV 안심 구역
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 pt-0.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>약속 10분 전 리마인드 알림이 전송됩니다.</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="h-11 rounded-xl bg-[#F2F3F7] hover:bg-slate-200 text-slate-800 text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>캘린더 추가</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              className="h-11 rounded-xl bg-[#4B44E5] hover:bg-[#3F38D1] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>장소 안내</span>
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Chat Composer */}
      <form
        onSubmit={handleSendMessage}
        className="fixed bottom-0 left-0 right-0 lg:left-64 z-40 bg-white border-t border-slate-200/80 px-3 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))]"
      >
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setDraft(`${selectedDay}요일 ${selectedHour}에 ${selectedZone}에서 봬요!`)
            }
            aria-label="빠른 약속 문구 입력"
            className="w-10 h-10 rounded-full bg-[#F2F3F7] hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center bg-[#F4F5F8] rounded-full px-3.5 h-10 focus-within:ring-2 focus-within:ring-[#4B44E5]/40 focus-within:bg-white">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="메시지 보내기..."
              className="w-full bg-transparent text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setDraft((prev) => `${prev} :)`.trimStart())}
              aria-label="이모티콘 추가"
              className="text-slate-400 hover:text-slate-600 pl-2 cursor-pointer"
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <button
            type="submit"
            aria-label="전송"
            className="w-10 h-10 rounded-full bg-[#4B44E5] hover:bg-[#3F38D1] text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Campus Location Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                안심 직거래 존 위치 안내
              </h3>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                닫기
              </button>
            </div>
            <CampusMapSvg
              selectedZone={selectedZone}
              onSelectZone={(z) => setSelectedZone(z)}
            />
            <p className="text-xs text-slate-600 leading-relaxed">
              선택된 장소: <strong className="text-[#4B44E5]">{selectedZone}</strong> · CCTV 24시간 촬영 및 유동인구가 많은 캠퍼스 공식 접선 스팟입니다.
            </p>
            <button
              type="button"
              onClick={() => setShowMapModal(false)}
              className="w-full h-11 rounded-xl bg-[#4B44E5] text-white font-bold text-sm cursor-pointer"
            >
              확인 완료
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
