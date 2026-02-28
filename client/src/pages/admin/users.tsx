import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  Filter, 
  Crown,
  User as UserIcon,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Settings,
  Eye,
  EyeOff,
  Trash2,
  AlertTriangle,
  Star,
  Briefcase,
  ShieldCheck
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImage: string | null;
  providerType: string;
  role: string;
  tier: string;
  subscriptionPlan: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
}

const subscriptionPlanLabels: Record<string, string> = {
  "30day": "30일",
  "6month": "6개월",
  "1year": "1년",
  "lifetime": "평생회원",
};

interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

const roleOptions = [
  { value: "general", label: "일반회원", color: "bg-gray-100 text-gray-700" },
  { value: "business", label: "사업자회원", color: "bg-[#1E3A5F]/10 text-[#1E3A5F]" },
  { value: "admin", label: "관리자", color: "bg-red-100 text-red-700" },
];

const tierOptions = [
  { value: "free", label: "일반", color: "bg-gray-100 text-gray-700" },
  { value: "premium", label: "프리미엄", color: "bg-amber-100 text-amber-700" },
  { value: "business", label: "비즈니스", color: "bg-[#1E3A5F]/10 text-[#1E3A5F]" },
  { value: "admin", label: "관리자", color: "bg-red-100 text-red-700" },
];

const subscriptionPlanOptions = [
  { value: "30day", label: "30일" },
  { value: "6month", label: "6개월" },
  { value: "1year", label: "1년" },
  { value: "lifetime", label: "평생회원" },
];

function getRoleBadge(role: string) {
  const option = roleOptions.find(r => r.value === role);
  return option || { value: role, label: role, color: "bg-gray-100 text-gray-700" };
}

function getTierBadge(tier: string) {
  const option = tierOptions.find(t => t.value === tier);
  return option || { value: tier, label: tier, color: "bg-gray-100 text-gray-700" };
}

function formatDate(dateString: string | null) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return (
    <div className="text-xs">
      <div>{date.toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" })}</div>
      <div className="text-[#94A3B8]">{date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}</div>
    </div>
  );
}

export default function AdminUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [editRole, setEditRole] = useState("");
  const [editTier, setEditTier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<UsersResponse>({
    queryKey: ["/api/admin/users", { search, role: roleFilter, tier: tierFilter, plan: planFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (tierFilter !== "all") params.set("tier", tierFilter);
      if (planFilter !== "all") params.set("plan", planFilter);
      params.set("page", String(page));
      params.set("limit", "10");
      params.set("_t", String(Date.now()));
      
      const url = `/api/admin/users?${params}`;
      console.log("[AdminUsers] Fetching:", url, "Filters:", { roleFilter, tierFilter, planFilter });
      
      const response = await fetch(url, { credentials: "include", cache: "no-store" });
      if (!response.ok) {
        return { users: [], total: 0, page: 1, limit: 10 };
      }
      const result = await response.json();
      console.log("[AdminUsers] Got", result.total, "users, page", result.page);
      return result;
    },
    refetchOnWindowFocus: false,
  });

  const getActiveQueryKey = () => ["/api/admin/users", { search, role: roleFilter, tier: tierFilter, plan: planFilter, page }];

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, role, tier }: { userId: string; role: string; tier: string }) => {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role, tier }),
      });
      if (!response.ok) throw new Error("Failed to update user");
      return response.json();
    },
    onSuccess: (_data, variables) => {
      setSelectedUser(prev => prev ? { ...prev, role: variables.role, tier: variables.tier } : null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "사용자 정보가 업데이트되었습니다." });
    },
    onError: () => {
      toast({ title: "업데이트 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ userId, status }: { userId: string; status: string }) => {
      setUpdatingUserId(userId);
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update user status");
      return response.json();
    },
    onMutate: async ({ userId, status }) => {
      const currentKey = getActiveQueryKey();
      await queryClient.cancelQueries({ queryKey: currentKey });
      const previousData = queryClient.getQueryData<UsersResponse>(currentKey);
      
      if (previousData) {
        queryClient.setQueryData<UsersResponse>(currentKey, {
          ...previousData,
          users: previousData.users.map(u => 
            u.id === userId ? { ...u, status } : u
          )
        });
      }
      return { previousData, currentKey };
    },
    onSuccess: (_, variables) => {
      setUpdatingUserId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ 
        title: variables.status === "active" ? "사용자가 활성화되었습니다" : "사용자가 비활성화되었습니다" 
      });
    },
    onError: (_, __, context) => {
      setUpdatingUserId(null);
      if (context?.previousData && context?.currentKey) {
        queryClient.setQueryData(context.currentKey, context.previousData);
      }
      toast({ title: "상태 변경 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  const setPasswordMutation = useMutation({
    mutationFn: async ({ userId, password }: { userId: string; password: string }) => {
      const response = await fetch(`/api/admin/users/${userId}/set-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to set password");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "비밀번호가 성공적으로 설정되었습니다." });
      setNewPassword("");
    },
    onError: (error: Error) => {
      toast({ title: "비밀번호 설정 실패", description: error.message, variant: "destructive" });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete user");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "사용자가 삭제되었습니다." });
      setManageDialogOpen(false);
      setShowDeleteConfirm(false);
      setSelectedUser(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  const confirmDeleteUser = () => {
    if (!selectedUser) return;
    deleteUserMutation.mutate(selectedUser.id);
  };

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

  const handleSavePassword = () => {
    if (!selectedUser || !newPassword) return;
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      toast({ title: validation.message, variant: "destructive" });
      return;
    }
    setPasswordMutation.mutate({
      userId: selectedUser.id,
      password: newPassword,
    });
  };

  const [searchBeforeDialog, setSearchBeforeDialog] = useState("");

  const handleManageUser = (user: User) => {
    setSearchBeforeDialog(search);
    setSelectedUser(user);
    setEditRole(user.role);
    setEditTier(user.tier);
    setNewPassword("");
    setShowPassword(false);
    setShowDeleteConfirm(false);
    setManageDialogOpen(true);
  };

  const handleSaveUser = () => {
    if (!selectedUser) return;
    updateUserMutation.mutate({
      userId: selectedUser.id,
      role: editRole,
      tier: editTier,
    });
  };

  const handleCloseDialog = () => {
    setSearch(searchBeforeDialog);
    setManageDialogOpen(false);
    setSelectedUser(null);
  };

  const users = data?.users || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Card className="p-2 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <Input
                placeholder="이메일 또는 이름으로 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                autoComplete="off"
                autoCorrect="off"
                name="admin-search-filter"
                data-testid="input-user-search"
              />
            </div>
            <div className="flex gap-1 w-full">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="flex-1 min-w-0 bg-[#F8FAFC] dark:bg-[#0F172A]" data-testid="select-role-filter">
                  <Filter className="w-3.5 h-3.5 mr-0.5 flex-shrink-0" />
                  <SelectValue placeholder="역할" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">모든 역할</SelectItem>
                  {roleOptions.map((role) => (
                    <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="flex-1 min-w-0 bg-[#F8FAFC] dark:bg-[#0F172A]" data-testid="select-tier-filter">
                  <Crown className="w-3.5 h-3.5 mr-0.5 flex-shrink-0" />
                  <SelectValue placeholder="등급" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">모든 등급</SelectItem>
                  {tierOptions.map((tier) => (
                    <SelectItem key={tier.value} value={tier.value}>{tier.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="flex-1 min-w-0 bg-[#F8FAFC] dark:bg-[#0F172A]" data-testid="select-plan-filter">
                  <Calendar className="w-3.5 h-3.5 mr-0.5 flex-shrink-0" />
                  <SelectValue placeholder="플랜" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">모든 플랜</SelectItem>
                  {subscriptionPlanOptions.map((plan) => (
                    <SelectItem key={plan.value} value={plan.value}>{plan.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
              <UserIcon className="w-12 h-12 mb-4 opacity-50" />
              <p>사용자가 없습니다</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                    <tr>
                      <th className="text-left px-3 py-3 text-xs font-medium text-[#64748B]">사용자</th>
                      <th className="text-left px-2 py-3 text-xs font-medium text-[#64748B] hidden md:table-cell">역할</th>
                      <th className="text-left px-2 py-3 text-xs font-medium text-[#64748B]">등급</th>
                      <th className="text-left px-2 py-3 text-xs font-medium text-[#64748B] hidden md:table-cell">구독플랜</th>
                      <th className="text-left px-2 py-3 text-xs font-medium text-[#64748B] hidden md:table-cell">가입일</th>
                      <th className="text-left px-2 py-3 text-xs font-medium text-[#64748B] hidden md:table-cell">마지막 로그인</th>
                      <th className="text-center px-2 py-3 text-xs font-medium text-[#64748B]">작업</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const roleBadge = getRoleBadge(user.role);
                      const tierBadge = getTierBadge(user.tier);
                      return (
                        <tr 
                          key={user.id} 
                          className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                          data-testid={`row-user-${user.id}`}
                        >
                          <td className="px-3 py-1.5">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-[#E2E8F0] dark:bg-[#334155] flex items-center justify-center overflow-hidden flex-shrink-0">
                                {user.profileImage ? (
                                  <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <UserIcon className="w-4 h-4 text-[#64748B]" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-sm text-[#0F172A] dark:text-white truncate">
                                  {user.displayName || "이름 없음"}
                                </p>
                                <p className="text-xs text-[#64748B] truncate">{user.email || "-"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-2 hidden md:table-cell">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${roleBadge.color}`}>
                              {roleBadge.label}
                            </span>
                          </td>
                          <td className="px-2 py-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${tierBadge.color}`}>
                              {tierBadge.value === "free" && <UserIcon className="w-3 h-3" />}
                              {tierBadge.value === "premium" && <Star className="w-3 h-3" />}
                              {tierBadge.value === "business" && <Briefcase className="w-3 h-3" />}
                              {tierBadge.value === "admin" && <ShieldCheck className="w-3 h-3" />}
                              {tierBadge.label}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-xs text-[#64748B] whitespace-nowrap hidden md:table-cell">
                            {user.subscriptionPlan ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                                {subscriptionPlanLabels[user.subscriptionPlan] || user.subscriptionPlan}
                              </span>
                            ) : (
                              <span className="text-[#94A3B8]">-</span>
                            )}
                          </td>
                          <td className="px-2 py-2 text-xs text-[#64748B] whitespace-nowrap hidden md:table-cell">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(user.createdAt)}
                            </div>
                          </td>
                          <td className="px-2 py-2 text-xs text-[#64748B] whitespace-nowrap hidden md:table-cell">
                            {formatDate(user.lastLoginAt)}
                          </td>
                          <td className="px-1 py-2">
                            <div className="flex items-center justify-center gap-1">
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="h-6 px-1.5 text-xs"
                                onClick={() => handleManageUser(user)}
                                data-testid={`button-manage-user-${user.id}`}
                              >
                                <Settings className="w-3 h-3 mr-0.5" />
                                관리
                              </Button>
                              <Switch 
                                checked={user.status !== "inactive"}
                                onCheckedChange={(checked) => {
                                  if (!checked && user.role === "admin") {
                                    toast({
                                      title: "관리자 계정은 비활성화할 수 없습니다",
                                      variant: "destructive"
                                    });
                                    return;
                                  }
                                  updateStatusMutation.mutate({
                                    userId: user.id,
                                    status: checked ? "active" : "inactive"
                                  });
                                }}
                                disabled={updatingUserId === user.id}
                                className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500 scale-90"
                                data-testid={`switch-user-status-${user.id}`}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155]">
                  <p className="text-sm text-[#64748B]">
                    {((page - 1) * 10) + 1} - {Math.min(page * 10, total)} / {total}명
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-[#64748B]">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={page === totalPages}
                      onClick={() => setPage(p => p + 1)}
                      data-testid="button-next-page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>

        <Dialog open={manageDialogOpen} onOpenChange={(open) => {
          if (!open) {
            setSearch(searchBeforeDialog);
            setManageDialogOpen(false);
            setSelectedUser(null);
            setShowDeleteConfirm(false);
            setNewPassword("");
          }
        }}>
          <DialogContent className="sm:max-w-[500px]">
            <input type="text" autoComplete="username" name="hidden-username-trap" style={{ position: "absolute", opacity: 0, height: 0, width: 0, overflow: "hidden", pointerEvents: "none" }} tabIndex={-1} aria-hidden="true" readOnly />
            <DialogHeader>
              <DialogTitle>사용자 관리</DialogTitle>
              <DialogDescription>
                {selectedUser?.displayName || selectedUser?.email}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-[#0F172A] dark:text-white">역할 및 등급</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-[#64748B]">역할</label>
                    <Select value={editRole} onValueChange={setEditRole}>
                      <SelectTrigger data-testid="select-edit-role">
                        <SelectValue placeholder="역할 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((role) => (
                          <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-[#64748B]">등급</label>
                    <Select value={editTier} onValueChange={setEditTier}>
                      <SelectTrigger data-testid="select-edit-tier">
                        <SelectValue placeholder="등급 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {tierOptions.map((tier) => (
                          <SelectItem key={tier.value} value={tier.value}>{tier.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button 
                  onClick={handleSaveUser} 
                  disabled={updateUserMutation.isPending}
                  className="w-full"
                  data-testid="button-save-user"
                >
                  {updateUserMutation.isPending ? "저장 중..." : "역할/등급 저장"}
                </Button>
              </div>

              <div className="border-t border-[#E2E8F0] dark:border-[#334155]" />

              <div className="space-y-4">
                <h4 className="font-medium text-sm text-[#0F172A] dark:text-white">비밀번호 변경</h4>
                <div className="space-y-2">
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="새 비밀번호 (10자 이상)"
                      className="pr-10"
                      autoComplete="new-password"
                      name="admin-set-password"
                      data-testid="input-new-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    비밀번호는 10자 이상, 영문/숫자/특수문자를 포함해야 합니다.
                  </p>
                </div>
                <Button 
                  onClick={handleSavePassword} 
                  disabled={setPasswordMutation.isPending || newPassword.length < 10}
                  className="w-full"
                  variant="secondary"
                  data-testid="button-save-password"
                >
                  {setPasswordMutation.isPending ? "설정 중..." : "비밀번호 변경"}
                </Button>
              </div>

              {selectedUser?.role !== "admin" && (
                <>
                  <div className="border-t border-[#E2E8F0] dark:border-[#334155]" />

                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-red-600 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      위험 영역
                    </h4>
                    {!showDeleteConfirm ? (
                      <Button 
                        variant="outline"
                        className="w-full text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                        onClick={() => setShowDeleteConfirm(true)}
                        data-testid="button-show-delete"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        사용자 삭제
                      </Button>
                    ) : (
                      <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg space-y-3">
                        <p className="text-sm text-red-600">
                          정말로 <strong>{selectedUser?.displayName || selectedUser?.email}</strong>을(를) 삭제하시겠습니까?
                          <br />
                          <span className="text-xs">이 작업은 되돌릴 수 없습니다.</span>
                        </p>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => setShowDeleteConfirm(false)}
                          >
                            취소
                          </Button>
                          <Button 
                            variant="destructive"
                            size="sm"
                            className="flex-1"
                            onClick={confirmDeleteUser}
                            disabled={deleteUserMutation.isPending}
                            data-testid="button-confirm-delete"
                          >
                            {deleteUserMutation.isPending ? "삭제 중..." : "삭제 확인"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleCloseDialog} data-testid="button-close-dialog">
                닫기
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
