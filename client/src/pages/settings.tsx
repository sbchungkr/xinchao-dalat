import { Moon, Sun, Monitor, Check, Settings as SettingsIcon, User, ChevronRight, Shield, ShieldCheck, Store, Crown, UserCircle, Calendar } from "lucide-react";
import { Link } from "wouter";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";

const themeColors = [
  { id: "auto", name: "자동", color: "linear-gradient(135deg, #5DBDBD 25%, #F5A3B5 25%, #F5A3B5 50%, #FFA54F 50%, #FFA54F 75%, #5B7AA2 75%)" },
  { id: "teal", name: "청록색", color: "#5DBDBD" },
  { id: "pink", name: "핑크색", color: "#F5A3B5" },
  { id: "blue", name: "연파랑", color: "#87CEEB" },
  { id: "purple", name: "연보라", color: "#B19CD9" },
  { id: "coral", name: "코랄색", color: "#FF7F7F" },
  { id: "khaki", name: "카키색", color: "#8B9A6B" },
  { id: "orange", name: "오렌지", color: "#FFA54F" },
  { id: "navy", name: "네이비", color: "#5B7AA2" },
  { id: "mint", name: "민트색", color: "#98D7C2" },
  { id: "charcoal", name: "진회색", color: "#4A4A4A" }
] as const;

const displayModes = [
  { id: "light", name: "라이트", icon: Sun },
  { id: "dark", name: "다크", icon: Moon },
  { id: "system", name: "시스템", icon: Monitor }
] as const;

function getUserTierInfo(user: { role: string; tier: string }) {
  if (user.role === 'admin') {
    return { 
      text: '씬짜오 다낭 관리자', 
      badgeText: '관리자',
      className: 'bg-red-500/10 text-red-600 dark:text-red-400', 
      iconColor: 'text-red-500',
      icon: Shield 
    };
  }
  if (user.role === 'sub_admin') {
    return { 
      text: '씬짜오 다낭 부관리자', 
      badgeText: '부관리자',
      className: 'bg-red-500/10 text-red-600 dark:text-red-400', 
      iconColor: 'text-red-500',
      icon: ShieldCheck 
    };
  }
  if (user.role === 'business') {
    return { 
      text: '비즈니스 회원', 
      badgeText: '비즈니스',
      className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', 
      iconColor: 'text-blue-500',
      icon: Store 
    };
  }
  if (user.tier === 'premium') {
    return { 
      text: '프리미엄 회원', 
      badgeText: '프리미엄',
      className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', 
      iconColor: 'text-amber-500',
      icon: Crown 
    };
  }
  return { 
    text: '일반', 
    badgeText: '일반',
    className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400', 
    iconColor: 'text-gray-500',
    icon: UserCircle 
  };
}

export default function Settings() {
  const { theme, setTheme, appColor, setAppColor, primaryColor } = useTheme();
  const { user, isLoading, isAuthenticated } = useAuth();

  const displayName = user?.displayName || user?.email || "사용자";
  const isAdmin = user?.role === 'admin';
  const isSubAdmin = user?.role === 'sub_admin';
  const isBusiness = user?.role === 'business';
  const isPremium = user?.tier === 'premium' && !isBusiness && !isAdmin && !isSubAdmin;
  const isFree = !isAdmin && !isSubAdmin && !isBusiness && user?.tier !== 'premium';

  const tierInfo = user ? getUserTierInfo(user) : null;
  const TierIcon = tierInfo?.icon || UserCircle;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="설정"
        subtitle="앱 테마 및 환경설정"
        icon={SettingsIcon}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4 mb-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4">
            내 계정
          </h3>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: primaryColor, borderTopColor: 'transparent' }} />
            </div>
          ) : isAuthenticated && user ? (
            <div className="space-y-3">
              {/* 계정정보 - 모든 회원 공통 */}
              <div className="flex items-center gap-3 p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center overflow-hidden ${tierInfo?.iconColor ? 'bg-current/10' : 'bg-[#E0E0E0] dark:bg-[#505254]'}`}>
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={displayName || "프로필"} className="w-full h-full object-cover" />
                  ) : (
                    <TierIcon className={`w-7 h-7 ${tierInfo?.iconColor || 'text-[#999999]'}`} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {displayName}
                  </div>
                  <div className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                    {user.email}
                  </div>
                </div>
              </div>

              {/* 관리자: 씬짜오 다낭 관리자 표시 + 관리자 대시보드 */}
              {isAdmin && tierInfo && (
                <>
                  <div className="flex items-center justify-between p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-red-500" />
                      <span className="text-[#1A1A1A] dark:text-[#ECEDEE]">{tierInfo.text}</span>
                    </div>
                  </div>
                  <Link href="/admin">
                    <button
                      className="w-full flex items-center justify-between py-3 px-4 rounded-xl bg-red-500 text-white font-medium hover-elevate"
                      data-testid="button-admin-dashboard"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        관리자 대시보드
                      </div>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </Link>
                </>
              )}

              {/* 부관리자: 씬짜오 다낭 부관리자 표시 + 관리자 대시보드 */}
              {isSubAdmin && tierInfo && (
                <>
                  <div className="flex items-center justify-between p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-red-500" />
                      <span className="text-[#1A1A1A] dark:text-[#ECEDEE]">{tierInfo.text}</span>
                    </div>
                  </div>
                  <Link href="/admin">
                    <button
                      className="w-full flex items-center justify-between py-3 px-4 rounded-xl bg-red-500 text-white font-medium hover-elevate"
                      data-testid="button-admin-dashboard"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5" />
                        관리자 대시보드
                      </div>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </Link>
                </>
              )}

              {/* 비즈니스 회원: 내 업소 관리 */}
              {isBusiness && tierInfo && (
                <>
                  <div className="flex items-center justify-between p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                    <div className="flex items-center gap-2">
                      <Store className="w-5 h-5 text-blue-500" />
                      <span className="text-[#1A1A1A] dark:text-[#ECEDEE]">회원등급</span>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full ${tierInfo.className}`}>
                      {tierInfo.badgeText}
                    </span>
                  </div>
                  <Link href="/my-business">
                    <button
                      className="w-full flex items-center justify-between py-3 px-4 rounded-xl bg-blue-500 text-white font-medium hover-elevate"
                      data-testid="button-my-business"
                    >
                      <div className="flex items-center gap-2">
                        <Store className="w-5 h-5" />
                        내 업소 관리
                      </div>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </Link>
                </>
              )}

              {/* 프리미엄 회원: 구독플랜 및 구독기간 통합 카드 */}
              {isPremium && tierInfo && (
                <div className="p-4 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl border border-amber-200 dark:border-amber-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-amber-700 dark:text-amber-400">프리미엄 구독</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-sm text-amber-700 dark:text-amber-300">구독기간</span>
                    </div>
                    <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
                      2026.12.31까지
                    </span>
                  </div>
                </div>
              )}

              {/* 일반회원: 회원등급 표시 */}
              {isFree && tierInfo && (
                <div className="flex items-center justify-between p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                  <div className="flex items-center gap-2">
                    <UserCircle className="w-5 h-5 text-gray-500" />
                    <span className="text-[#1A1A1A] dark:text-[#ECEDEE]">회원등급</span>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full ${tierInfo.className}`}>
                    {tierInfo.badgeText}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <div
                className="w-full flex items-center justify-between py-3 px-4 rounded-xl text-white font-medium cursor-pointer"
                style={{ backgroundColor: primaryColor }}
                data-testid="button-login"
              >
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  로그인 / 회원가입
                </div>
                <ChevronRight className="w-5 h-5" />
              </div>
            </Link>
          )}
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4 mb-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
            앱 테마 색상
          </h3>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            자동 선택시 앱을 열 때마다 랜덤하게 변경됩니다
          </p>
          
          <div className="grid grid-cols-4 gap-3" data-testid="theme-color-grid">
            {themeColors.map((colorOption) => (
              <button
                key={colorOption.id}
                onClick={() => setAppColor(colorOption.id as any)}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
                  appColor === colorOption.id 
                    ? "bg-[#F0F0F0] dark:bg-[#404244] border-2" 
                    : "hover:bg-[#F5F5F5] dark:hover:bg-[#353739] border-2 border-transparent"
                }`}
                style={{ 
                  borderColor: appColor === colorOption.id ? primaryColor : undefined 
                }}
                data-testid={`button-color-${colorOption.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center relative"
                  style={{ background: colorOption.color }}
                >
                  {appColor === colorOption.id && (
                    <Check className="w-5 h-5 text-white" />
                  )}
                </div>
                <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                  {colorOption.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4 mb-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
            화면 모드
          </h3>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            앱의 밝기 모드를 선택하세요
          </p>
          
          <div className="flex gap-3" data-testid="display-mode-selector">
            {displayModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => setTheme(mode.id)}
                  className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                    theme === mode.id
                      ? "bg-[#F0F0F0] dark:bg-[#404244] border-2"
                      : "hover:bg-[#F5F5F5] dark:hover:bg-[#353739] border-2 border-transparent"
                  }`}
                  style={{ 
                    borderColor: theme === mode.id ? primaryColor : undefined 
                  }}
                  data-testid={`button-mode-${mode.id}`}
                >
                  <Icon 
                    className="w-6 h-6"
                    style={{ color: theme === mode.id ? primaryColor : "#999999" }}
                  />
                  <span className={`text-sm ${
                    theme === mode.id 
                      ? "font-medium text-[#1A1A1A] dark:text-[#ECEDEE]" 
                      : "text-[#666666] dark:text-[#BBBBBB]"
                  }`}>
                    {mode.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] p-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
            앱 정보
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-[#E0E0E0] dark:border-[#404244]">
              <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">최신버전</span>
              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">26.3</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E0E0E0] dark:border-[#404244]">
              <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">개발자</span>
              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">XinChao DaNang Team</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">업데이트</span>
              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">2026.03.03</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
