import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Crown, Check, Sparkles, Gift, Calendar, MessageSquare, MapPin, Users, Star } from "lucide-react";
import PremiumRequired from "@/pages/premium-required";

/**
 * 페이지 전체를 감싸는 프리미엄 멤버 전용 게이트.
 * 비회원(미로그인 or 무료 사용자)이면 씬짜오 달랏 회원 가입 페이지를 렌더.
 */
export function PremiumMemberGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  const canAccess = !!user && (
    user.tier === "premium" ||
    user.role === "admin" ||
    user.role === "subadmin" ||
    user.role === "business"
  );

  if (!canAccess) return <PremiumRequired />;

  return <>{children}</>;
}

/**
 * 특정 UI 섹션(댓글 입력, AI 번역기 등)을 인라인으로 차단하는 미니 배너.
 * 비회원이면 업그레이드 안내 박스를 렌더, 회원이면 children을 렌더.
 */
export function PremiumInlineGate({ children, label }: { children: React.ReactNode; label?: string }) {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const { primaryColor } = useTheme();

  if (isLoading) return null;

  const canAccess = !!user && (
    user.tier === "premium" ||
    user.role === "admin" ||
    user.role === "subadmin" ||
    user.role === "business"
  );

  if (!canAccess) {
    return (
      <div
        className="rounded-2xl p-5 text-center"
        style={{ backgroundColor: `${primaryColor}10`, border: `1.5px solid ${primaryColor}30` }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3"
          style={{ backgroundColor: `${primaryColor}20` }}
        >
          <Crown className="w-5 h-5" style={{ color: primaryColor }} />
        </div>
        <p className="font-bold text-sm text-[#1A1A1A] dark:text-white mb-1">
          씬짜오 달랏 회원 전용
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          {label ?? "이 기능은 씬짜오 달랏 회원 전용입니다."}
        </p>
        <Button
          size="sm"
          className="border-0 text-white text-xs"
          style={{ backgroundColor: primaryColor }}
          onClick={() => navigate("/premium")}
          data-testid="button-inline-premium-upgrade"
        >
          <Crown className="w-3.5 h-3.5 mr-1" />
          씬짜오 달랏 회원 가입하기
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
