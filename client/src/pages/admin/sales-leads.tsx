import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import AdminLayout from "./admin-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  Edit,
  Trash2,
  X,
  Save,
  Building2,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Pause,
  MessageSquare,
  FileText,
  Footprints,
  CalendarSearch,
} from "lucide-react";
import type { SalesLead } from "@shared/schema";

const STATUS_OPTIONS = ["미방문", "상담중", "긍정적", "보류", "거절", "계약완료"] as const;
const INTEREST_OPTIONS = ["상", "중", "하"] as const;
const SALES_METHODS = ["직접 방문", "전화", "카카오톡", "Zalo", "소개", "기타"];
const AREA_OPTIONS = ["한시장", "미케비치", "한강", "바나힐", "호이안", "손트라", "응우하인선", "기타"];
const PLAN_OPTIONS = ["기본 등록", "프리미엄", "광고 패키지", "기타"];
const REJECTION_REASONS = ["비용", "관심없음", "경쟁사 이용중", "시기상조", "기타"];
const PRIORITY_OPTIONS = ["높음", "보통", "낮음"];

function getStatusColor(status: string) {
  switch (status) {
    case "미접촉":
    case "미방문": return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    case "상담중": return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
    case "긍정적": return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
    case "보류": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
    case "거절": return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
    case "계약완료": return "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300";
    default: return "bg-gray-100 text-gray-700";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "미접촉":
    case "미방문": return <Clock className="w-3 h-3" />;
    case "상담중": return <MessageSquare className="w-3 h-3" />;
    case "긍정적": return <TrendingUp className="w-3 h-3" />;
    case "보류": return <Pause className="w-3 h-3" />;
    case "거절": return <XCircle className="w-3 h-3" />;
    case "계약완료": return <CheckCircle2 className="w-3 h-3" />;
    default: return null;
  }
}

function getInterestColor(level: string) {
  switch (level) {
    case "상": return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
    case "중": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
    case "하": return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
    default: return "bg-gray-100 text-gray-500";
  }
}

function getVisitLabel(count: number) {
  if (!count || count === 0) return "미방문";
  return `${count}회 방문`;
}

function getVisitStyle(count: number) {
  if (!count || count === 0) return "bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700";
  return "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900 dark:text-emerald-300 dark:border-emerald-700";
}

function getTodayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function AdminSalesLeads() {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [visitDateFilter, setVisitDateFilter] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [editingLead, setEditingLead] = useState<SalesLead | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: categories = [] } = useQuery<{ category: string; count: number }[]>({
    queryKey: ["/api/admin/sales-leads/categories"],
  });

  const { data: stats } = useQuery<{ total: number; visited: number; byStatus: { status: string; count: number }[] }>({
    queryKey: ["/api/admin/sales-leads/stats"],
  });

  const { data: leads = [], isLoading } = useQuery<SalesLead[]>({
    queryKey: ["/api/admin/sales-leads", selectedCategory, selectedStatus, searchTerm, visitDateFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedStatus !== "all") params.set("status", selectedStatus);
      if (searchTerm) params.set("search", searchTerm);
      if (visitDateFilter) params.set("visitDate", visitDateFilter);
      const res = await fetch(`/api/admin/sales-leads?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<SalesLead> }) => {
      return apiRequest("PATCH", `/api/admin/sales-leads/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/categories"] });
      setEditingLead(null);
      toast({ title: "저장 완료", description: "업소 정보가 수정되었습니다." });
    },
    onError: () => {
      toast({ title: "오류", description: "수정에 실패했습니다.", variant: "destructive" });
    },
  });

  const visitToggleMutation = useMutation({
    mutationFn: async ({ id, newCount }: { id: number; newCount: number }) => {
      return apiRequest("PATCH", `/api/admin/sales-leads/${id}`, {
        visitCount: newCount,
        lastVisitDate: getTodayString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/stats"] });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<SalesLead>) => {
      return apiRequest("POST", "/api/admin/sales-leads", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/categories"] });
      setShowAddForm(false);
      toast({ title: "등록 완료", description: "업소가 추가되었습니다." });
    },
    onError: () => {
      toast({ title: "오류", description: "등록에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/sales-leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sales-leads/categories"] });
      toast({ title: "삭제 완료", description: "업소가 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "오류", description: "삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const groupedLeads = leads.reduce<Record<string, SalesLead[]>>((acc, lead) => {
    if (!acc[lead.category]) acc[lead.category] = [];
    acc[lead.category].push(lead);
    return acc;
  }, {});

  const handleCategoryFilter = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === "all") {
      setExpandedCategories(new Set());
    } else {
      setExpandedCategories(new Set([cat]));
    }
  };

  const handleVisitToggle = (lead: SalesLead) => {
    const newCount = (lead.visitCount || 0) + 1;
    visitToggleMutation.mutate({ id: lead.id, newCount });
  };

  const totalLeads = stats?.total || 0;
  const visitedLeads = stats?.visited || 0;
  const contracted = stats?.byStatus?.find(s => s.status === "계약완료")?.count || 0;
  const inProgress = (stats?.byStatus?.find(s => s.status === "상담중")?.count || 0) + (stats?.byStatus?.find(s => s.status === "긍정적")?.count || 0);

  return (
    <AdminLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white" data-testid="text-page-title">영업 관리</h1>
          <p className="text-xs text-[#64748B] mt-0.5">달랏 핫플레이스 입점 영업 장부</p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div className="bg-white dark:bg-[#1E293B] rounded-lg p-3 border border-[#E2E8F0] dark:border-[#334155]">
            <p className="text-xs text-[#64748B]">전체 업소</p>
            <p className="text-xl font-bold text-[#0F172A] dark:text-white" data-testid="text-total-leads">{totalLeads}</p>
          </div>
          <div className="bg-white dark:bg-[#1E293B] rounded-lg p-3 border border-[#E2E8F0] dark:border-[#334155]">
            <p className="text-xs text-[#64748B]">방문 업소</p>
            <p className="text-xl font-bold text-emerald-600" data-testid="text-visited">{visitedLeads}</p>
          </div>
          <div className="bg-white dark:bg-[#1E293B] rounded-lg p-3 border border-[#E2E8F0] dark:border-[#334155]">
            <p className="text-xs text-[#64748B]">진행중</p>
            <p className="text-xl font-bold text-blue-600" data-testid="text-in-progress">{inProgress}</p>
          </div>
          <div className="bg-white dark:bg-[#1E293B] rounded-lg p-3 border border-[#E2E8F0] dark:border-[#334155]">
            <p className="text-xs text-[#64748B]">계약완료</p>
            <p className="text-xl font-bold text-purple-600" data-testid="text-contracted">{contracted}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <Input
                placeholder="업소명 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-sm"
                autoComplete="off"
                data-testid="input-search"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="h-9 px-2 rounded-md border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-sm text-[#0F172A] dark:text-white shrink-0"
              data-testid="select-status-filter"
            >
              <option value="all">전체 상태</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-[180px] shrink-0">
              <CalendarSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <Input
                type="date"
                value={visitDateFilter}
                onChange={(e) => setVisitDateFilter(e.target.value)}
                className="pl-9 h-9 text-sm"
                data-testid="input-visit-date"
              />
            </div>
            {visitDateFilter && (
              <button
                onClick={() => setVisitDateFilter("")}
                className="h-9 px-2 rounded-md border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-xs text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors whitespace-nowrap"
                data-testid="button-clear-date"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-[#5B7AA2] hover:bg-[#4A6A92] text-white h-9 px-3 text-sm font-semibold whitespace-nowrap w-[140px] shrink-0"
              data-testid="button-add-lead"
            >
              <Plus className="w-4 h-4 mr-1" />
              업소 추가
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => handleCategoryFilter("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-[#5B7AA2] text-white"
                : "bg-white dark:bg-[#1E293B] text-[#64748B] border border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
            }`}
            data-testid="button-category-all"
          >
            전체 ({totalLeads})
          </button>
          {categories.map(cat => (
            <button
              key={cat.category}
              onClick={() => handleCategoryFilter(cat.category)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedCategory === cat.category
                  ? "bg-[#5B7AA2] text-white"
                  : "bg-white dark:bg-[#1E293B] text-[#64748B] border border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              }`}
              data-testid={`button-category-${cat.category}`}
            >
              {cat.category} ({cat.count})
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#5B7AA2] border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-2">
            {Object.entries(groupedLeads).map(([category, categoryLeads]) => (
              <div key={category} className="bg-white dark:bg-[#1E293B] rounded-lg border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#F8FAFC] dark:hover:bg-[#334155] transition-colors"
                  data-testid={`button-toggle-${category}`}
                >
                  <div className="flex items-center gap-2">
                    {expandedCategories.has(category) ? (
                      <ChevronDown className="w-4 h-4 text-[#64748B]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#64748B]" />
                    )}
                    <Building2 className="w-4 h-4 text-[#5B7AA2]" />
                    <span className="font-semibold text-sm text-[#0F172A] dark:text-white">{category}</span>
                    <Badge variant="secondary" className="text-[10px] h-5">{categoryLeads.length}개</Badge>
                  </div>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {(() => {
                      const visited = categoryLeads.filter(l => (l.visitCount || 0) > 0).length;
                      return (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                          방문 {visited}/{categoryLeads.length}
                        </span>
                      );
                    })()}
                  </div>
                </button>

                {expandedCategories.has(category) && (
                  <div className="border-t border-[#E2E8F0] dark:border-[#334155]">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[#F8FAFC] dark:bg-[#0F172A]">
                            <th className="px-2 py-2 text-left font-medium text-[#64748B] whitespace-nowrap">업소명</th>
                            <th className="px-2 py-2 text-left font-medium text-[#64748B] whitespace-nowrap hidden sm:table-cell">대표메뉴/서비스</th>
                            <th className="px-1 py-2 text-center font-medium text-[#64748B] whitespace-nowrap w-[70px]">방문</th>
                            <th className="px-1 py-2 text-center font-medium text-[#64748B] whitespace-nowrap w-[64px]">상태</th>
                            <th className="px-2 py-2 text-left font-medium text-[#64748B] whitespace-nowrap hidden sm:table-cell">담당자</th>
                            <th className="px-2 py-2 text-left font-medium text-[#64748B] whitespace-nowrap hidden sm:table-cell">연락처</th>
                            <th className="px-2 py-2 text-left font-medium text-[#64748B] whitespace-nowrap hidden sm:table-cell">마지막방문</th>
                            <th className="px-1 py-2 text-center font-medium text-[#64748B] whitespace-nowrap w-[48px]">관리</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categoryLeads.map((lead) => (
                            <tr
                              key={lead.id}
                              className="border-t border-[#F1F5F9] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/50 transition-colors"
                              data-testid={`row-lead-${lead.id}`}
                            >
                              <td className="px-2 py-2 font-medium text-[#0F172A] dark:text-white whitespace-nowrap max-w-[120px] truncate">
                                {lead.businessName}
                              </td>
                              <td className="px-2 py-2 text-[#64748B] max-w-[180px] truncate hidden sm:table-cell">{lead.description}</td>
                              <td className="px-1 py-2 text-center">
                                <button
                                  onClick={() => handleVisitToggle(lead)}
                                  className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-[10px] font-semibold border transition-all active:scale-95 whitespace-nowrap ${getVisitStyle(lead.visitCount || 0)}`}
                                  data-testid={`button-visit-toggle-${lead.id}`}
                                >
                                  <Footprints className="w-3 h-3" />
                                  {getVisitLabel(lead.visitCount || 0)}
                                </button>
                              </td>
                              <td className="px-1 py-2 text-center">
                                <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${getStatusColor(lead.status)}`}>
                                  {getStatusIcon(lead.status)}
                                  {lead.status}
                                </span>
                              </td>
                              <td className="px-2 py-2 text-[#64748B] whitespace-nowrap hidden sm:table-cell">{lead.contactPerson || "-"}</td>
                              <td className="px-2 py-2 text-[#64748B] whitespace-nowrap hidden sm:table-cell">{lead.contactPhone || "-"}</td>
                              <td className="px-2 py-2 text-[#64748B] whitespace-nowrap hidden sm:table-cell">{lead.lastVisitDate || "-"}</td>
                              <td className="px-1 py-2">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => setEditingLead(lead)}
                                    className="p-1 rounded hover:bg-[#E2E8F0] dark:hover:bg-[#334155] transition-colors"
                                    data-testid={`button-edit-${lead.id}`}
                                  >
                                    <Edit className="w-3.5 h-3.5 text-[#5B7AA2]" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`"${lead.businessName}"을(를) 삭제하시겠습니까?`)) {
                                        deleteMutation.mutate(lead.id);
                                      }
                                    }}
                                    className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                    data-testid={`button-delete-${lead.id}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {Object.keys(groupedLeads).length === 0 && (
              <div className="text-center py-12 text-[#94A3B8]">
                <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">
                  {visitDateFilter ? `${visitDateFilter}에 방문한 업소가 없습니다.` : "검색 결과가 없습니다."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {editingLead && (
        <EditLeadModal
          lead={editingLead}
          onClose={() => setEditingLead(null)}
          onSave={(data) => updateMutation.mutate({ id: editingLead.id, data })}
          isPending={updateMutation.isPending}
        />
      )}

      {showAddForm && (
        <AddLeadModal
          categories={categories.map(c => c.category)}
          onClose={() => setShowAddForm(false)}
          onSave={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
        />
      )}
    </AdminLayout>
  );
}

function EditLeadModal({ lead, onClose, onSave, isPending }: {
  lead: SalesLead;
  onClose: () => void;
  onSave: (data: Partial<SalesLead>) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<Partial<SalesLead>>({ ...lead });

  const update = (field: keyof SalesLead, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-4 sm:pt-10 px-2 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#1E293B] rounded-xl w-full max-w-2xl shadow-xl my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] dark:border-[#334155]">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white" data-testid="text-edit-title">
            업소 정보 수정
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F1F5F9] dark:hover:bg-[#334155]" data-testid="button-close-edit">
            <X className="w-5 h-5 text-[#64748B]" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          <Section title="기본 정보">
            <Field label="업소명">
              <Input value={form.businessName || ""} onChange={(e) => update("businessName", e.target.value)} className="h-8 text-sm" data-testid="input-edit-name" />
            </Field>
            <Field label="카테고리">
              <Input value={form.category || ""} onChange={(e) => update("category", e.target.value)} className="h-8 text-sm" data-testid="input-edit-category" />
            </Field>
            <Field label="대표메뉴/서비스">
              <Input value={form.description || ""} onChange={(e) => update("description", e.target.value)} className="h-8 text-sm" data-testid="input-edit-description" />
            </Field>
            <Field label="주소">
              <Input value={form.address || ""} onChange={(e) => update("address", e.target.value)} className="h-8 text-sm" data-testid="input-edit-address" />
            </Field>
            <Field label="지역">
              <select value={form.area || ""} onChange={(e) => update("area", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-area">
                <option value="">선택</option>
                {AREA_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="한국인 운영">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isKoreanOwned || false} onChange={(e) => update("isKoreanOwned", e.target.checked)} className="rounded" data-testid="checkbox-korean-owned" />
                <span className="text-sm text-[#64748B]">한국인 운영 업소</span>
              </label>
            </Field>
          </Section>

          <Section title="연락처">
            <div className="grid grid-cols-2 gap-2">
              <Field label="담당자">
                <Input value={form.contactPerson || ""} onChange={(e) => update("contactPerson", e.target.value)} className="h-8 text-sm" data-testid="input-edit-contact-person" />
              </Field>
              <Field label="직책">
                <Input value={form.contactPosition || ""} onChange={(e) => update("contactPosition", e.target.value)} className="h-8 text-sm" data-testid="input-edit-contact-position" />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="전화">
                <Input value={form.contactPhone || ""} onChange={(e) => update("contactPhone", e.target.value)} className="h-8 text-sm" data-testid="input-edit-phone" />
              </Field>
              <Field label="카카오톡">
                <Input value={form.contactKakao || ""} onChange={(e) => update("contactKakao", e.target.value)} className="h-8 text-sm" data-testid="input-edit-kakao" />
              </Field>
              <Field label="Zalo">
                <Input value={form.contactZalo || ""} onChange={(e) => update("contactZalo", e.target.value)} className="h-8 text-sm" data-testid="input-edit-zalo" />
              </Field>
            </div>
          </Section>

          <Section title="영업 활동">
            <div className="grid grid-cols-2 gap-2">
              <Field label="방문 횟수">
                <Input type="number" min={0} value={form.visitCount || 0} onChange={(e) => update("visitCount", parseInt(e.target.value) || 0)} className="h-8 text-sm" data-testid="input-edit-visits" />
              </Field>
              <Field label="마지막 방문일">
                <Input type="date" value={form.lastVisitDate || ""} onChange={(e) => update("lastVisitDate", e.target.value)} className="h-8 text-sm" data-testid="input-edit-last-visit" />
              </Field>
            </div>
            <Field label="영업 방법">
              <select value={form.salesMethod || ""} onChange={(e) => update("salesMethod", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-method">
                <option value="">선택</option>
                {SALES_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="상담 내용">
              <textarea value={form.consultationNotes || ""} onChange={(e) => update("consultationNotes", e.target.value)} rows={2} className="w-full px-2 py-1.5 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm resize-none" data-testid="textarea-edit-notes" />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="제안 플랜">
                <select value={form.proposedPlan || ""} onChange={(e) => update("proposedPlan", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-plan">
                  <option value="">선택</option>
                  {PLAN_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="제시 금액">
                <Input value={form.proposedAmount || ""} onChange={(e) => update("proposedAmount", e.target.value)} placeholder="예: 200,000원/월" className="h-8 text-sm" data-testid="input-edit-amount" />
              </Field>
            </div>
          </Section>

          <Section title="영업 결과">
            <div className="grid grid-cols-3 gap-2">
              <Field label="상태">
                <select value={form.status || "미접촉"} onChange={(e) => update("status", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-status">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="관심도">
                <select value={form.interestLevel || ""} onChange={(e) => update("interestLevel", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-interest">
                  <option value="">선택</option>
                  {INTEREST_OPTIONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </Field>
              <Field label="우선순위">
                <select value={form.priority || ""} onChange={(e) => update("priority", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-priority">
                  <option value="">선택</option>
                  {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
            </div>
            {form.status === "거절" && (
              <Field label="거절 사유">
                <select value={form.rejectionReason || ""} onChange={(e) => update("rejectionReason", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-rejection">
                  <option value="">선택</option>
                  {REJECTION_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
            )}
            <Field label="후속 조치">
              <Input value={form.followUpAction || ""} onChange={(e) => update("followUpAction", e.target.value)} placeholder="예: 재방문 예정, 자료 발송" className="h-8 text-sm" data-testid="input-edit-followup" />
            </Field>
            <Field label="다음 연락 예정일">
              <Input type="date" value={form.nextContactDate || ""} onChange={(e) => update("nextContactDate", e.target.value)} className="h-8 text-sm" data-testid="input-edit-next-contact" />
            </Field>
          </Section>

          <Section title="계약 정보">
            <div className="grid grid-cols-2 gap-2">
              <Field label="계약일">
                <Input type="date" value={form.contractDate || ""} onChange={(e) => update("contractDate", e.target.value)} className="h-8 text-sm" data-testid="input-edit-contract-date" />
              </Field>
              <Field label="계약 플랜">
                <Input value={form.contractPlan || ""} onChange={(e) => update("contractPlan", e.target.value)} className="h-8 text-sm" data-testid="input-edit-contract-plan" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="계약 금액">
                <Input value={form.contractAmount || ""} onChange={(e) => update("contractAmount", e.target.value)} className="h-8 text-sm" data-testid="input-edit-contract-amount" />
              </Field>
              <Field label="결제 상태">
                <select value={form.paymentStatus || ""} onChange={(e) => update("paymentStatus", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-edit-payment">
                  <option value="">선택</option>
                  <option value="미결제">미결제</option>
                  <option value="결제완료">결제완료</option>
                </select>
              </Field>
            </div>
            <Field label="앱 등록 완료">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isRegistered || false} onChange={(e) => update("isRegistered", e.target.checked)} className="rounded" data-testid="checkbox-registered" />
                <span className="text-sm text-[#64748B]">업소 등록 완료</span>
              </label>
            </Field>
          </Section>

          <Section title="메모">
            <textarea value={form.memo || ""} onChange={(e) => update("memo", e.target.value)} rows={3} placeholder="특이사항, 업소 분위기, 사장님 성향, 경쟁사 입점 현황 등" className="w-full px-2 py-1.5 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm resize-none" data-testid="textarea-edit-memo" />
          </Section>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[#E2E8F0] dark:border-[#334155]">
          <Button variant="outline" size="sm" onClick={onClose} data-testid="button-cancel-edit">취소</Button>
          <Button
            size="sm"
            onClick={() => onSave(form)}
            disabled={isPending}
            className="bg-[#5B7AA2] hover:bg-[#4A6A92] text-white"
            data-testid="button-save-edit"
          >
            <Save className="w-4 h-4 mr-1" />
            {isPending ? "저장 중..." : "저장"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function AddLeadModal({ categories, onClose, onSave, isPending }: {
  categories: string[];
  onClose: () => void;
  onSave: (data: Partial<SalesLead>) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<Partial<SalesLead>>({
    category: categories[0] || "",
    businessName: "",
    description: "",
    status: "미접촉",
  });

  const update = (field: keyof SalesLead, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-4 sm:pt-10 px-2 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#1E293B] rounded-xl w-full max-w-md shadow-xl my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] dark:border-[#334155]">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white" data-testid="text-add-title">새 업소 추가</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F1F5F9] dark:hover:bg-[#334155]" data-testid="button-close-add">
            <X className="w-5 h-5 text-[#64748B]" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <Field label="카테고리">
            <select value={form.category || ""} onChange={(e) => update("category", e.target.value)} className="w-full h-8 px-2 rounded border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm" data-testid="select-add-category">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
              <option value="__new__">+ 새 카테고리</option>
            </select>
          </Field>
          {form.category === "__new__" && (
            <Field label="새 카테고리명">
              <Input onChange={(e) => update("category", e.target.value)} className="h-8 text-sm" data-testid="input-add-new-category" />
            </Field>
          )}
          <Field label="업소명">
            <Input value={form.businessName || ""} onChange={(e) => update("businessName", e.target.value)} className="h-8 text-sm" data-testid="input-add-name" />
          </Field>
          <Field label="대표메뉴/서비스">
            <Input value={form.description || ""} onChange={(e) => update("description", e.target.value)} className="h-8 text-sm" data-testid="input-add-description" />
          </Field>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[#E2E8F0] dark:border-[#334155]">
          <Button variant="outline" size="sm" onClick={onClose} data-testid="button-cancel-add">취소</Button>
          <Button
            size="sm"
            onClick={() => {
              if (!form.businessName || !form.category || form.category === "__new__") return;
              onSave(form);
            }}
            disabled={isPending || !form.businessName || !form.category || form.category === "__new__"}
            className="bg-[#5B7AA2] hover:bg-[#4A6A92] text-white"
            data-testid="button-save-add"
          >
            <Plus className="w-4 h-4 mr-1" />
            {isPending ? "등록 중..." : "등록"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-[#5B7AA2] mb-2 flex items-center gap-1">
        <FileText className="w-3 h-3" />
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-[#64748B] mb-0.5">{label}</label>
      {children}
    </div>
  );
}
