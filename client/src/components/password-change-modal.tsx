import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Shield, Clock } from "lucide-react";

interface PasswordStatusResponse {
  needsPasswordChange: boolean;
  hasPassword: boolean;
  passwordAgeDays?: number;
  lastChangedAt?: string;
  reason: string;
}

export function PasswordChangeModal() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const { data: passwordStatus, isLoading } = useQuery<PasswordStatusResponse>({
    queryKey: ["/api/auth/password-status"],
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const dismissMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/auth/password-reminder-dismiss", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to dismiss reminder");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/password-status"] });
      toast({ title: "7일 후 다시 알려드립니다." });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) => {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to change password");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/password-status"] });
      toast({ title: "비밀번호가 성공적으로 변경되었습니다." });
      setShowChangeForm(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: Error) => {
      toast({ title: "비밀번호 변경 실패", description: error.message, variant: "destructive" });
    },
  });

  const validatePassword = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 10) {
      return { isValid: false, message: "비밀번호는 10자 이상이어야 합니다." };
    }
    if (!/[a-zA-Z]/.test(password)) {
      return { isValid: false, message: "비밀번호에 영문자가 포함되어야 합니다." };
    }
    if (!/[0-9]/.test(password)) {
      return { isValid: false, message: "비밀번호에 숫자가 포함되어야 합니다." };
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return { isValid: false, message: "비밀번호에 특수문자가 포함되어야 합니다." };
    }
    return { isValid: true, message: "" };
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      toast({ title: "새 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      toast({ title: validation.message, variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  if (isLoading || !passwordStatus?.needsPasswordChange) {
    return null;
  }

  return (
    <Dialog open={passwordStatus.needsPasswordChange && !dismissMutation.isSuccess} onOpenChange={() => {}}>
      <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <div className="flex items-center justify-center gap-2 py-4 rounded-t-2xl bg-amber-500">
          <Shield className="w-6 h-6 text-white" />
          <span className="text-lg font-bold text-white">비밀번호 변경 권고</span>
        </div>
        <div className="p-4">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-2">
              <Clock className="w-4 h-4" />
              <span>비밀번호를 변경한 지 {passwordStatus.passwordAgeDays || 90}일이 지났습니다.</span>
            </div>
            <p className="text-sm text-muted-foreground">
              보안을 위해 정기적인 비밀번호 변경을 권장합니다.<br />
              지금 비밀번호를 변경하시거나, 현재 비밀번호를 유지할 수 있습니다.
            </p>
          </div>

          {showChangeForm ? (
            <div className="grid gap-4 py-4 border-t border-border">
              <div className="space-y-2">
                <Label htmlFor="current-password">현재 비밀번호</Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="pr-10"
                    data-testid="input-current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">새 비밀번호</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="10자 이상, 영문/숫자/특수문자 포함"
                    className="pr-10"
                    data-testid="input-new-password-modal"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">새 비밀번호 확인</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  data-testid="input-confirm-password"
                />
              </div>
            </div>
          ) : null}

          <div className="flex gap-2 mt-4">
            {showChangeForm ? (
              <>
                <Button
                  variant="outline"
                  className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                  onClick={() => setShowChangeForm(false)}
                  disabled={changePasswordMutation.isPending}
                >
                  취소
                </Button>
                <Button
                  className="flex-1 border-0 bg-amber-500 hover:bg-amber-600"
                  onClick={handleChangePassword}
                  disabled={changePasswordMutation.isPending || !currentPassword || !newPassword || !confirmPassword}
                  data-testid="button-confirm-change-password"
                >
                  {changePasswordMutation.isPending ? "변경 중..." : "비밀번호 변경"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                  onClick={() => dismissMutation.mutate()}
                  disabled={dismissMutation.isPending}
                  data-testid="button-keep-password"
                >
                  {dismissMutation.isPending ? "처리 중..." : "현재 비밀번호 유지"}
                </Button>
                <Button
                  className="flex-1 border-0 bg-amber-500 hover:bg-amber-600"
                  onClick={() => setShowChangeForm(true)}
                  data-testid="button-change-password"
                >
                  비밀번호 변경하기
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
