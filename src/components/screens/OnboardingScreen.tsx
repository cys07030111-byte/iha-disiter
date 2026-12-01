import { useState, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { DEPARTMENT_TAGS, GENERATED_IMAGES } from '../../data/mockSeed';

interface OnboardingScreenProps {
  onVerified: (info: {
    name: string;
    portalEmail: string;
    majorYear: string;
    method: 'webmail' | 'student-id';
  }) => Promise<void> | void;
  onQuickSkip: () => void;
}

export function OnboardingScreen({ onVerified, onQuickSkip }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'student-id'>('webmail');
  const [portalId, setPortalId] = useState('');
  const [domain, setDomain] = useState('@itc.ac.kr');
  const [studentName, setStudentName] = useState('이이나');
  const [department, setDepartment] = useState('항공운항과');
  const [studentYear, setStudentYear] = useState('22학번');
  const [mailSent, setMailSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [idPhotoName, setIdPhotoName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSendMail = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = portalId.trim();
    if (!trimmed) {
      setErrorMsg('학교 포털 아이디를 입력해 주세요.');
      return;
    }
    setMailSent(true);
  };

  const handleConfirmOtp = async () => {
    setErrorMsg(null);
    if (otpCode.trim().length < 4) {
      setErrorMsg('인증번호 4자리 이상을 입력해 주세요. (데모: 2026)');
      return;
    }
    setIsSubmitting(true);
    try {
      await onVerified({
        name: studentName.trim() || '이이나',
        portalEmail: `${portalId.trim() || 'leena22'}${domain}`,
        majorYear: `${department} ${studentYear}`,
        method: 'webmail',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStudentIdSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onVerified({
        name: studentName.trim() || '이이나',
        portalEmail: `${portalId.trim() || 'leena22'}${domain}`,
        majorYear: `${department} ${studentYear}`,
        method: 'student-id',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] px-4 py-4 md:py-8 flex flex-col items-center justify-start">
      <div className="w-full max-w-[430px] lg:max-w-[920px] space-y-4">
        {/* Top Status Row matching 1. onboarding.png */}
        <header className="flex items-center justify-between gap-2 px-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECEEFF] text-[#4B44E5] text-xs font-semibold whitespace-nowrap">
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>인하공업전문대학 재학생 전용</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap tabular-nums">
            <span className="w-2 h-2 rounded-full bg-[#4B44E5]" aria-hidden="true" />
            <span>6,500명 연결 중</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column on Desktop / Top on Mobile: Hero + Trust Card */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Hero Campus Card */}
            <section className="bg-white rounded-[22px] shadow-sm border border-slate-100 overflow-hidden">
              <div className="relative h-52 sm:h-60 lg:h-72 w-full overflow-hidden bg-[#E9EEFA]">
                <img
                  src={GENERATED_IMAGES.onboardingHero}
                  alt="인하공업전문대학 캠퍼스 학우들"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/75 to-transparent" />
              </div>

              <div className="px-5 pb-5 -mt-3 relative">
                <div className="flex items-center gap-2 mb-1.5">
                  <h1 className="text-[24px] font-extrabold tracking-tight text-slate-900">
                    인하공전 마켓
                  </h1>
                  <span className="px-2 py-0.5 rounded-md bg-[#FFEAE4] text-[#D95530] text-[11px] font-bold tracking-wide">
                    BETA
                  </span>
                </div>
                <p className="text-[14px] leading-relaxed text-slate-600">
                  오직, 6,500명 인하공전 학우들만 모인 100% 안전 캠퍼스 마켓
                </p>
              </div>
            </section>

            {/* Trust Callout Card */}
            <section className="bg-[#EEF0FF] rounded-[20px] p-4 flex items-center gap-3.5 border border-[#E0E3FF]">
              <div className="w-11 h-11 rounded-2xl bg-[#4B44E5] text-white flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[14.5px] font-bold text-slate-900 leading-snug">
                  외부인 거래 0% · 안심 직거래
                </h2>
                <p className="text-[12.5px] font-medium text-[#4B44E5] mt-0.5 leading-snug">
                  학생증 인증으로 캠퍼스 내 신뢰할 수 있는 거래만
                </p>
              </div>
            </section>
          </div>

          {/* Right Column on Desktop / Bottom on Mobile: Auth Card */}
          <div className="lg:col-span-5 bg-white rounded-[22px] shadow-sm border border-slate-100 p-5 space-y-4">
            {/* Segmented Auth Method Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1F2F7]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('webmail');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-2 rounded-lg text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  authTab === 'webmail'
                    ? 'bg-[#4B44E5] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                웹메일 인증 (@itc.ac.kr)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('student-id');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-2 rounded-lg text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  authTab === 'student-id'
                    ? 'bg-[#4B44E5] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                모바일 학생증 사진 인증
              </button>
            </div>

            {authTab === 'webmail' ? (
              !mailSent ? (
                <form onSubmit={handleSendMail} className="space-y-4">
                  <div>
                    <label
                      htmlFor="portal-id"
                      className="block text-[13px] font-bold text-slate-800 mb-2"
                    >
                      학교 포털 아이디
                    </label>
                    <div className="flex items-center gap-2 bg-[#F4F5F8] rounded-xl px-3 py-1.5 border border-transparent focus-within:border-[#4B44E5] focus-within:bg-white transition-colors">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        id="portal-id"
                        type="text"
                        value={portalId}
                        onChange={(e) => setPortalId(e.target.value)}
                        placeholder="포털 아이디 입력"
                        className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      />
                      <div className="relative shrink-0">
                        <select
                          aria-label="학교 이메일 도메인"
                          value={domain}
                          onChange={(e) => setDomain(e.target.value)}
                          className="appearance-none bg-white border border-slate-200 rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                        >
                          <option value="@itc.ac.kr">@itc.ac.kr</option>
                          <option value="@inha.ac.kr">@inha.ac.kr</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium text-[#FF5B35]">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#4B44E5] hover:bg-[#3F38D1] text-white font-semibold text-[15px] flex items-center justify-center gap-2 shadow-md shadow-[#4B44E5]/20 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>인증 메일 발송하기</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-[#EEF0FF] p-3 text-xs text-[#4B44E5] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        {portalId.trim()}
                        {domain} 로 인증 메일이 발송되었습니다.
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        수신한 4자리 인증번호(테스트용: 2026)를 입력해 주세요.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="otp-code"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      인증번호 입력
                    </label>
                    <input
                      id="otp-code"
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="예: 2026"
                      className="w-full bg-[#F4F5F8] rounded-xl px-3.5 py-2.5 text-sm font-semibold tracking-widest tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4B44E5]"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium text-[#FF5B35]">{errorMsg}</p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMailSent(false)}
                      className="h-12 px-4 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
                    >
                      이전
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleConfirmOtp}
                      className="flex-1 h-12 rounded-xl bg-[#4B44E5] hover:bg-[#3F38D1] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting ? '인증 처리 중...' : '인증 완료하고 입장하기'}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <form onSubmit={handleStudentIdSubmit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">이름</label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full bg-[#F4F5F8] rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4B44E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">학번</label>
                    <select
                      value={studentYear}
                      onChange={(e) => setStudentYear(e.target.value)}
                      className="w-full bg-[#F4F5F8] rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none"
                    >
                      <option value="25학번">25학번</option>
                      <option value="24학번">24학번</option>
                      <option value="23학번">23학번</option>
                      <option value="22학번">22학번</option>
                      <option value="21학번">21학번</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">소속 학과</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-[#F4F5F8] rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none"
                  >
                    {DEPARTMENT_TAGS.map((d) => (
                      <option key={d.id} value={`${d.id}과`}>
                        {d.id}과
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-[#4B44E5]/40 bg-[#F7F8FE] rounded-xl p-4 cursor-pointer hover:bg-[#EEF0FF]/70 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setIdPhotoName(file.name);
                    }}
                  />
                  {idPhotoName ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#4B44E5]" />
                      <span className="text-xs font-semibold text-[#4B44E5] truncate max-w-full">
                        {idPhotoName} 첨부됨
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-9 h-9 rounded-full bg-white text-[#4B44E5] flex items-center justify-center shadow-sm">
                        <Camera className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        모바일 학생증 캡처 업로드
                      </span>
                    </>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl bg-[#4B44E5] hover:bg-[#3F38D1] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#4B44E5]/20 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? '학생증 승인 중...' : '모바일 학생증 인증 완료'}
                </button>
              </form>
            )}

            <div className="pt-1 flex items-start gap-2 text-[12px] leading-relaxed text-slate-500">
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                인증 정보는 오직 재학생 확인용으로만 안전하게 암호화됩니다.
              </span>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">이미 인증된 재학생이라면?</span>
              <button
                type="button"
                onClick={onQuickSkip}
                className="text-xs font-bold text-[#4B44E5] hover:underline cursor-pointer py-1"
              >
                재학생 마켓 바로 입장 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
