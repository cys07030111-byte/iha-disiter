import {
  Grid2x2,
  Home,
  MessageSquare,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';

export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'details'
  | 'profile'
  | 'chat'
  | 'sell';

interface BottomNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  unreadChatCount?: number;
}

export function BottomNav({
  activeScreen,
  onNavigate,
  unreadChatCount = 1,
}: BottomNavProps) {
  const isHome = activeScreen === 'home';
  const isCategories = activeScreen === 'categories';
  const isChat = activeScreen === 'chat';
  const isProfile = activeScreen === 'profile';

  return (
    <>
      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="하단 내비게이션"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 items-end h-[66px] px-2 pb-1.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isHome ? 'text-[#4B44E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Home className="w-[21px] h-[21px]" strokeWidth={isHome ? 2.4 : 1.8} />
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">홈</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isCategories ? 'text-[#4B44E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Grid2x2 className="w-[21px] h-[21px]" strokeWidth={isCategories ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
              카테고리
            </span>
          </button>

          <div className="flex flex-col items-center justify-end -mt-5">
            <button
              type="button"
              onClick={() => onNavigate('sell')}
              aria-label="판매하기"
              className="w-12 h-12 rounded-full bg-[#FF5B35] hover:bg-[#F14E28] text-white shadow-lg shadow-[#FF5B35]/35 flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
            <span
              className={`text-[11px] font-semibold tracking-tight mt-1 whitespace-nowrap ${
                activeScreen === 'sell' ? 'text-[#FF5B35]' : 'text-slate-700'
              }`}
            >
              판매하기
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isChat ? 'text-[#4B44E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <MessageSquare
                className="w-[21px] h-[21px]"
                strokeWidth={isChat ? 2.4 : 1.8}
              />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-[#FF5B35] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">채팅</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              isProfile ? 'text-[#4B44E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-[21px] h-[21px]" strokeWidth={isProfile ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">마이</span>
          </button>
        </div>
      </nav>

      {/* Desktop Left Sidebar Rail (visible lg+) */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200/80 flex-col justify-between p-5 z-40">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 px-2 py-2 text-left cursor-pointer w-full"
          >
            <div className="w-9 h-9 rounded-xl bg-[#4B44E5] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900">
                인하공전 마켓
              </div>
              <div className="text-xs text-slate-500">재학생 인증 캠퍼스</div>
            </div>
          </button>

          <div className="mt-6 space-y-1.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                isHome
                  ? 'bg-[#EEF0FF] text-[#4B44E5]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Home className="w-[18px] h-[18px]" />
              <span>홈 마켓피드</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                isCategories
                  ? 'bg-[#EEF0FF] text-[#4B44E5]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Grid2x2 className="w-[18px] h-[18px]" />
              <span>학과·카테고리</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                isChat
                  ? 'bg-[#EEF0FF] text-[#4B44E5]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <MessageSquare className="w-[18px] h-[18px]" />
                <span>1:1 공강 채팅</span>
              </span>
              {unreadChatCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#FF5B35] text-white text-xs font-bold tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                isProfile
                  ? 'bg-[#EEF0FF] text-[#4B44E5]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <User className="w-[18px] h-[18px]" />
              <span>재학생 프로필</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('sell')}
            className="mt-6 w-full min-h-[46px] rounded-xl bg-[#FF5B35] hover:bg-[#F14E28] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#FF5B35]/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>중고 물품 판매하기</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#F4F5FB] p-3.5 text-xs text-slate-600 space-y-1.5">
          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#4B44E5]" />
            <span>외부인 거래 0%</span>
          </div>
          <p className="leading-relaxed text-[11px] text-slate-500">
            모든 거래는 @itc.ac.kr 웹메일 및 모바일 학생증 인증 학우끼리만 진행됩니다.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('onboarding')}
            className="text-[11px] font-semibold text-[#4B44E5] hover:underline cursor-pointer pt-0.5"
          >
            재학생 인증 화면 다시 보기
          </button>
        </div>
      </aside>
    </>
  );
}
