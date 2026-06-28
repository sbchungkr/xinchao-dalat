import { useState, type CSSProperties } from "react";
import { Moon, Sun, Monitor, Check, Settings as SettingsIcon, User, ChevronRight, Shield, ShieldCheck, Store, Crown, UserCircle, Calendar, BookOpen, KeyRound, Eye, EyeOff } from "lucide-react";
import { Link } from "wouter";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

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
  { id: "charcoal", name: "진회색", color: "#4A4A4A" },
  { id: "yellow", name: "노란색", color: "#F5B800" }
] as const;

const displayModes = [
  { id: "light", name: "라이트", icon: Sun },
  { id: "dark", name: "다크", icon: Moon },
  { id: "system", name: "시스템", icon: Monitor }
] as const;

function getUserTierInfo(user: { role: string; tier: string }) {
  if (user.role === 'admin') {
    return { 
      text: '씬짜오 달랏 관리자', 
      badgeText: '씬짜오 달랏 관리자',
      className: 'bg-red-500/10 text-red-600 dark:text-red-400', 
      iconColor: 'text-red-500',
      icon: Shield 
    };
  }
  if (user.role === 'subadmin') {
    return { 
      text: '씬짜오 달랏 부관리자', 
      badgeText: '씬짜오 달랏 부관리자',
      className: 'bg-red-500/10 text-red-600 dark:text-red-400', 
      iconColor: 'text-red-500',
      icon: ShieldCheck 
    };
  }
  if (user.role === 'business') {
    return { 
      text: '비즈니스 회원', 
      badgeText: '비즈니스 회원',
      className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', 
      iconColor: 'text-blue-500',
      icon: Store 
    };
  }
  if (user.tier === 'premium') {
    return { 
      text: '프리미엄 회원', 
      badgeText: '프리미엄 회원',
      className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', 
      iconColor: 'text-amber-500',
      icon: Crown 
    };
  }
  return { 
    text: '일반회원', 
    badgeText: '일반회원',
    className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400', 
    iconColor: 'text-gray-500',
    icon: UserCircle 
  };
}

export default function Settings() {
  const { theme, setTheme, appColor, setAppColor, primaryColor } = useTheme();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const hasUser = isAuthenticated && !!user?.id;
  const displayName = user?.displayName || user?.email || "사용자";
  const isAdmin = hasUser && user?.role === 'admin';
  const isSubAdmin = hasUser && user?.role === 'subadmin';
  const isBusiness = hasUser && user?.role === 'business';
  const isPremium = hasUser && user?.tier === 'premium' && !isBusiness && !isAdmin && !isSubAdmin;
  const isFree = hasUser && !isAdmin && !isSubAdmin && !isBusiness && user?.tier !== 'premium';

  const tierInfo = hasUser && user ? getUserTierInfo(user) : null;
  const TierIcon = tierInfo?.icon || UserCircle;

  const validatePassword = (password: string): string | null => {
    if (password.length < 10) return "비밀번호는 10자 이상이어야 합니다.";
    if (!/[a-zA-Z]/.test(password)) return "비밀번호에는 영문자가 포함되어야 합니다.";
    if (!/[0-9]/.test(password)) return "비밀번호에는 숫자가 포함되어야 합니다.";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return "비밀번호에는 특수문자가 포함되어야 합니다.";
    return null;
  };

  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({ title: "새 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }

    const validationMessage = validatePassword(newPassword);
    if (validationMessage) {
      toast({ title: validationMessage, variant: "destructive" });
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "비밀번호 변경 중 오류가 발생했습니다.");
      }
      toast({ title: "비밀번호가 변경되었습니다." });
      resetPasswordForm();
      setShowPasswordForm(false);
    } catch (error) {
      toast({
        title: "비밀번호 변경 실패",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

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
          ) : hasUser && user ? (
            <div className="space-y-3">
              {/* 계정정보 - 모든 회원 공통 */}
              <div className="flex items-center gap-3 p-3 bg-[#F5F5F5] dark:bg-[#353739] rounded-xl">
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center overflow-hidden border-2"
                  style={{ 
                    backgroundColor: isBusiness ? '#1E3A5F20' : tierInfo?.iconColor ? undefined : '#E0E0E0',
                    borderColor: isBusiness ? '#1E3A5F' : isAdmin || isSubAdmin ? '#EF4444' : isPremium ? '#F59E0B' : '#9CA3AF'
                  }}
                >
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={displayName || "프로필"} className="w-full h-full object-cover" />
                  ) : (
                    <TierIcon 
                      className="w-7 h-7" 
                      style={{ color: isBusiness ? '#1E3A5F' : isAdmin || isSubAdmin ? '#EF4444' : isPremium ? '#F59E0B' : '#9CA3AF' }} 
                    />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {displayName}
                  </div>
                  <div className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                    {user.email}
                  </div>
                  {/* 관리자/부관리자 타이틀을 회원정보 카드 안에 표시 (아이콘 없이) */}
                  {(isAdmin || isSubAdmin) && tierInfo && (
                    <span className="text-sm font-medium text-red-500 mt-1 block">{tierInfo.text}</span>
                  )}
                  {/* 프리미엄 회원 표시 */}
                  {isPremium && tierInfo && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 mt-1">
                      {tierInfo.badgeText}
                    </span>
                  )}
                  {/* 비즈니스 회원 표시 */}
                  {isBusiness && tierInfo && (
                    <span 
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full mt-1"
                      style={{ backgroundColor: '#1E3A5F20', color: '#1E3A5F' }}
                    >
                      {tierInfo.badgeText}
                    </span>
                  )}
                  {/* 일반회원 표시 */}
                  {isFree && tierInfo && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full mt-1 ${tierInfo.className}`}>
                      {tierInfo.badgeText}
                    </span>
                  )}
                </div>
              </div>

              {/* 관리자: 관리자 대시보드 */}
              {isAdmin && (
                <Link href="/admin" className="block mt-4">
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
              )}

              <div className="mt-4 rounded-xl border border-[#E5E5EA] dark:border-[#3A3A3C] bg-white dark:bg-[#2F3133] overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm((value) => {
                      if (value) resetPasswordForm();
                      return !value;
                    });
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 text-left"
                  data-testid="button-toggle-change-password"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5" style={{ color: primaryColor }} />
                    <div>
                      <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">비밀번호 변경</p>
                      <p className="text-xs text-[#777777] dark:text-[#BBBBBB]">이메일 로그인 계정의 비밀번호를 변경합니다</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-[#BBBBBB] transition-transform ${showPasswordForm ? "rotate-90" : ""}`} />
                </button>

                {showPasswordForm && (
                  <div className="px-4 pb-4 space-y-3 border-t border-[#E5E5EA] dark:border-[#3A3A3C]">
                    <div className="pt-3">
                      <label htmlFor="settings-current-password" className="block text-xs font-medium text-[#666666] dark:text-[#BBBBBB] mb-1">
                        현재 비밀번호
                      </label>
                      <div className="relative">
                        <input
                          id="settings-current-password"
                          type={showCurrentPassword ? "text" : "password"}
                          value={currentPassword}
                          onChange={(event) => setCurrentPassword(event.target.value)}
                          className="w-full h-11 rounded-xl border border-[#D1D1D6] dark:border-[#4A4C4E] bg-[#F8F9FA] dark:bg-[#252729] px-3 pr-10 text-sm outline-none focus:ring-2"
                          style={{ "--tw-ring-color": primaryColor } as CSSProperties}
                          data-testid="input-settings-current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword((value) => !value)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#777777]"
                          aria-label="현재 비밀번호 보기"
                        >
                          {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="settings-new-password" className="block text-xs font-medium text-[#666666] dark:text-[#BBBBBB] mb-1">
                        새 비밀번호
                      </label>
                      <div className="relative">
                        <input
                          id="settings-new-password"
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          placeholder="10자 이상, 영문/숫자/특수문자 포함"
                          className="w-full h-11 rounded-xl border border-[#D1D1D6] dark:border-[#4A4C4E] bg-[#F8F9FA] dark:bg-[#252729] px-3 pr-10 text-sm outline-none focus:ring-2"
                          style={{ "--tw-ring-color": primaryColor } as CSSProperties}
                          data-testid="input-settings-new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((value) => !value)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#777777]"
                          aria-label="새 비밀번호 보기"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="settings-confirm-password" className="block text-xs font-medium text-[#666666] dark:text-[#BBBBBB] mb-1">
                        새 비밀번호 확인
                      </label>
                      <input
                        id="settings-confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="w-full h-11 rounded-xl border border-[#D1D1D6] dark:border-[#4A4C4E] bg-[#F8F9FA] dark:bg-[#252729] px-3 text-sm outline-none focus:ring-2"
                        style={{ "--tw-ring-color": primaryColor } as CSSProperties}
                        data-testid="input-settings-confirm-password"
                      />
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          resetPasswordForm();
                          setShowPasswordForm(false);
                        }}
                        className="flex-1 h-11 rounded-xl bg-[#F2F2F7] dark:bg-[#3A3A3C] text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={handleChangePassword}
                        disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
                        className="flex-1 h-11 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
                        style={{ backgroundColor: primaryColor }}
                        data-testid="button-settings-change-password-submit"
                      >
                        {isChangingPassword ? "변경 중..." : "변경하기"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 부관리자: 관리자 대시보드 */}
              {isSubAdmin && (
                <Link href="/admin" className="block mt-4">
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
              )}

              {/* 비즈니스 회원: 내 업소 관리 */}
              {isBusiness && (
                <Link href="/my-business" className="block mt-4">
                  <button
                    className="w-full flex items-center justify-between py-3 px-4 rounded-xl text-white font-medium hover-elevate"
                    style={{ backgroundColor: '#1E3A5F' }}
                    data-testid="button-my-business"
                  >
                    <div className="flex items-center gap-2">
                      <Store className="w-5 h-5" />
                      내 업소 관리
                    </div>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </Link>
              )}

              {/* 프리미엄 회원: 구독기간 카드 */}
              {isPremium && (
                <div className="p-4 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl border border-amber-200 dark:border-amber-700/50 mt-4">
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
              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">XinChao Dalat Team</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E0E0E0] dark:border-[#404244]">
              <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">업데이트</span>
              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">2026.03.03</span>
            </div>
            <Link href="/guide">
              <div
                className="flex justify-between items-center py-2 cursor-pointer"
                data-testid="link-guide-page"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                  <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">앱 사용 가이드</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BBBBBB]" />
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
