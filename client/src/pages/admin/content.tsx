import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Utensils,
  Hotel,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";

interface ContentItem {
  id: number;
  name: string;
  nameKo?: string;
  description: string;
  descriptionKo?: string;
  imageUrl: string;
  address?: string;
  rating?: number;
  category?: string;
  priceRange?: string;
  featured?: boolean;
}

interface ContentResponse {
  items: ContentItem[];
  total: number;
  page: number;
  limit: number;
}

type ContentType = "destinations" | "restaurants" | "accommodations";

const contentTypeLabels: Record<ContentType, { label: string; icon: typeof MapPin }> = {
  destinations: { label: "관광지", icon: MapPin },
  restaurants: { label: "맛집", icon: Utensils },
  accommodations: { label: "숙박", icon: Hotel },
};

function formatRating(rating?: number) {
  if (!rating) return "-";
  return rating.toFixed(1);
}

export default function AdminContent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ContentType>("destinations");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    nameKo: "",
    description: "",
    descriptionKo: "",
    imageUrl: "",
    address: "",
    rating: "",
    category: "",
    priceRange: "",
  });

  const { data, isLoading } = useQuery<ContentResponse>({
    queryKey: ["/api/admin/content", activeTab, { search, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("page", String(page));
      params.set("limit", "10");
      params.set("type", activeTab);
      
      const response = await fetch(`/api/admin/content?${params}`, { credentials: "include" });
      if (!response.ok) {
        return { items: [], total: 0, page: 1, limit: 10 };
      }
      return response.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: { id?: number; type: ContentType; data: typeof formData }) => {
      const url = data.id 
        ? `/api/admin/content/${data.type}/${data.id}` 
        : `/api/admin/content/${data.type}`;
      const response = await fetch(url, {
        method: data.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.data),
      });
      if (!response.ok) throw new Error("Failed to save");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/content"] });
      toast({ title: isCreating ? "콘텐츠가 생성되었습니다." : "콘텐츠가 수정되었습니다." });
      setEditDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "저장 실패", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ type, id }: { type: ContentType; id: number }) => {
      const response = await fetch(`/api/admin/content/${type}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/content"] });
      toast({ title: "콘텐츠가 삭제되었습니다." });
      setDeleteDialogOpen(false);
      setSelectedItem(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      nameKo: "",
      description: "",
      descriptionKo: "",
      imageUrl: "",
      address: "",
      rating: "",
      category: "",
      priceRange: "",
    });
    setSelectedItem(null);
    setIsCreating(false);
  };

  const handleCreate = () => {
    setIsCreating(true);
    resetForm();
    setEditDialogOpen(true);
  };

  const handleEdit = (item: ContentItem) => {
    setSelectedItem(item);
    setIsCreating(false);
    setFormData({
      name: item.name || "",
      nameKo: item.nameKo || "",
      description: item.description || "",
      descriptionKo: item.descriptionKo || "",
      imageUrl: item.imageUrl || "",
      address: item.address || "",
      rating: item.rating?.toString() || "",
      category: item.category || "",
      priceRange: item.priceRange || "",
    });
    setEditDialogOpen(true);
  };

  const handleDelete = (item: ContentItem) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const handleSave = () => {
    saveMutation.mutate({
      id: isCreating ? undefined : selectedItem?.id,
      type: activeTab,
      data: formData,
    });
  };

  const handleConfirmDelete = () => {
    if (selectedItem) {
      deleteMutation.mutate({ type: activeTab, id: selectedItem.id });
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as ContentType);
    setSearch("");
    setPage(1);
  };

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10);
  const ContentIcon = contentTypeLabels[activeTab].icon;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">콘텐츠 에디터</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              관광지, 맛집, 숙박 정보를 관리합니다
            </p>
          </div>
          <Button onClick={handleCreate} data-testid="button-create-content">
            <Plus className="w-4 h-4 mr-2" />
            새 콘텐츠 추가
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="destinations" data-testid="tab-destinations">
              <MapPin className="w-4 h-4 mr-2" />
              관광지
            </TabsTrigger>
            <TabsTrigger value="restaurants" data-testid="tab-restaurants">
              <Utensils className="w-4 h-4 mr-2" />
              맛집
            </TabsTrigger>
            <TabsTrigger value="accommodations" data-testid="tab-accommodations">
              <Hotel className="w-4 h-4 mr-2" />
              숙박
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <Input
                  placeholder="이름으로 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                  data-testid="input-content-search"
                />
              </div>
            </Card>

            <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
                  <ContentIcon className="w-12 h-12 mb-4 opacity-50" />
                  <p>등록된 {contentTypeLabels[activeTab].label}이(가) 없습니다</p>
                  <Button variant="outline" className="mt-4" onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    첫 번째 {contentTypeLabels[activeTab].label} 추가
                  </Button>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                        <tr>
                          <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">이미지</th>
                          <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">이름</th>
                          <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">카테고리</th>
                          <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">평점</th>
                          <th className="text-right px-6 py-4 text-sm font-medium text-[#64748B]">작업</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => (
                          <tr 
                            key={item.id} 
                            className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                            data-testid={`row-content-${item.id}`}
                          >
                            <td className="px-6 py-4">
                              <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#E2E8F0] dark:bg-[#334155]">
                                {item.imageUrl ? (
                                  <img 
                                    src={item.imageUrl} 
                                    alt={item.name} 
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="w-6 h-6 text-[#64748B]" />
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-[#0F172A] dark:text-white">
                                  {item.nameKo || item.name}
                                </p>
                                {item.nameKo && (
                                  <p className="text-sm text-[#64748B]">{item.name}</p>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {item.category && (
                                <Badge variant="secondary">{item.category}</Badge>
                              )}
                            </td>
                            <td className="px-6 py-4 text-sm text-[#64748B]">
                              {formatRating(item.rating)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" data-testid={`button-content-menu-${item.id}`}>
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleEdit(item)}>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    수정
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDelete(item)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    삭제
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155]">
                      <p className="text-sm text-[#64748B]">
                        {((page - 1) * 10) + 1} - {Math.min(page * 10, total)} / {total}개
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
          </TabsContent>
        </Tabs>

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {isCreating ? `새 ${contentTypeLabels[activeTab].label} 추가` : `${contentTypeLabels[activeTab].label} 수정`}
              </DialogTitle>
              <DialogDescription>
                {contentTypeLabels[activeTab].label} 정보를 입력하세요.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>이름 (영문)</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="English name"
                    data-testid="input-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>이름 (한글)</Label>
                  <Input
                    value={formData.nameKo}
                    onChange={(e) => setFormData(prev => ({ ...prev, nameKo: e.target.value }))}
                    placeholder="한글 이름"
                    data-testid="input-name-ko"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>설명 (영문)</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="English description"
                  rows={3}
                  data-testid="input-description"
                />
              </div>
              <div className="space-y-2">
                <Label>설명 (한글)</Label>
                <Textarea
                  value={formData.descriptionKo}
                  onChange={(e) => setFormData(prev => ({ ...prev, descriptionKo: e.target.value }))}
                  placeholder="한글 설명"
                  rows={3}
                  data-testid="input-description-ko"
                />
              </div>
              <div className="space-y-2">
                <Label>이미지 URL</Label>
                <Input
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://..."
                  data-testid="input-image-url"
                />
              </div>
              <div className="space-y-2">
                <Label>주소</Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="주소"
                  data-testid="input-address"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>카테고리</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="카테고리"
                    data-testid="input-category"
                  />
                </div>
                <div className="space-y-2">
                  <Label>평점</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData(prev => ({ ...prev, rating: e.target.value }))}
                    placeholder="4.5"
                    data-testid="input-rating"
                  />
                </div>
                <div className="space-y-2">
                  <Label>가격대</Label>
                  <Input
                    value={formData.priceRange}
                    onChange={(e) => setFormData(prev => ({ ...prev, priceRange: e.target.value }))}
                    placeholder="$$"
                    data-testid="input-price-range"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                취소
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={saveMutation.isPending || !formData.name}
                data-testid="button-save-content"
              >
                {saveMutation.isPending ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>콘텐츠 삭제</DialogTitle>
              <DialogDescription>
                "{selectedItem?.nameKo || selectedItem?.name}"을(를) 삭제하시겠습니까?
                이 작업은 되돌릴 수 없습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                취소
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending}
                data-testid="button-confirm-delete"
              >
                {deleteMutation.isPending ? "삭제 중..." : "삭제"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
