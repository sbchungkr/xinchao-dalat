import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  Plus,
  Pencil,
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  FileText,
  Utensils,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  List,
  Filter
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
import { Switch } from "@/components/ui/switch";

interface PremiumCategory {
  id: string;
  section: string;
  title: string;
  icon: string | null;
  isSpecialLink: boolean;
  linkTo: string | null;
  linkType: string | null;
  isRestaurantList: boolean;
  restaurantCategories: string[] | null;
  isCommunicationCard: boolean;
  cardCategories: string[] | null;
  order: number;
  isActive: boolean;
  items?: PremiumItem[];
}

interface PremiumItem {
  id: string;
  categoryId: string;
  title: string;
  description: string | null;
  order: number;
  isActive: boolean;
}

interface SectionFilter {
  id: string;
  name: string;
  icon: string | null;
  order: number;
  isActive: boolean;
}

interface KoreanRestaurant {
  id: string;
  name: string;
  menu: string | null;
  category: string | null;
  mapUrl: string | null;
  badge: string | null;
  order: number;
  isActive: boolean;
}

interface CommunicationCard {
  id: string;
  category: string;
  korean: string;
  vietnamese: string;
  image: string | null;
  order: number;
  isActive: boolean;
}

type ContentTab = "categories" | "restaurants" | "cards" | "filters";

export default function AdminPremiumContent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ContentTab>("categories");
  const [search, setSearch] = useState("");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  
  const [editCategoryDialogOpen, setEditCategoryDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<PremiumCategory | null>(null);
  const [categoryFormData, setCategoryFormData] = useState({
    title: "",
    icon: "",
    section: "",
    order: 0,
    isActive: true,
  });
  
  const [editItemDialogOpen, setEditItemDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PremiumItem | null>(null);
  const [itemFormData, setItemFormData] = useState({
    title: "",
    description: "",
    order: 0,
    isActive: true,
  });
  const [itemCategoryId, setItemCategoryId] = useState<string>("");
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  
  const [editRestaurantDialogOpen, setEditRestaurantDialogOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<KoreanRestaurant | null>(null);
  const [restaurantFormData, setRestaurantFormData] = useState({
    name: "",
    menu: "",
    category: "",
    mapUrl: "",
    badge: "",
    order: 0,
    isActive: true,
  });
  const [isCreatingRestaurant, setIsCreatingRestaurant] = useState(false);
  
  const [editCardDialogOpen, setEditCardDialogOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<CommunicationCard | null>(null);
  const [cardFormData, setCardFormData] = useState({
    category: "",
    korean: "",
    vietnamese: "",
    image: "",
    order: 0,
    isActive: true,
  });
  const [isCreatingCard, setIsCreatingCard] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string } | null>(null);

  const { data: categories, isLoading: categoriesLoading } = useQuery<PremiumCategory[]>({
    queryKey: ["/api/admin/premium-categories"],
    queryFn: async () => {
      const response = await fetch("/api/admin/premium-categories", { credentials: "include" });
      if (!response.ok) return [];
      return response.json();
    },
  });

  const { data: restaurants, isLoading: restaurantsLoading } = useQuery<KoreanRestaurant[]>({
    queryKey: ["/api/admin/premium-korean-restaurants"],
    queryFn: async () => {
      const response = await fetch("/api/admin/premium-korean-restaurants", { credentials: "include" });
      if (!response.ok) return [];
      return response.json();
    },
    enabled: activeTab === "restaurants",
  });

  const { data: cards, isLoading: cardsLoading } = useQuery<CommunicationCard[]>({
    queryKey: ["/api/admin/communication-cards"],
    queryFn: async () => {
      const response = await fetch("/api/admin/communication-cards", { credentials: "include" });
      if (!response.ok) return [];
      return response.json();
    },
    enabled: activeTab === "cards",
  });

  const { data: filters, isLoading: filtersLoading } = useQuery<SectionFilter[]>({
    queryKey: ["/api/admin/premium-section-filters"],
    queryFn: async () => {
      const response = await fetch("/api/admin/premium-section-filters", { credentials: "include" });
      if (!response.ok) return [];
      return response.json();
    },
    enabled: activeTab === "filters",
  });

  const { data: categoryItems } = useQuery<{ items: PremiumItem[] }>({
    queryKey: ["/api/admin/premium-categories", expandedCategory],
    queryFn: async () => {
      const response = await fetch(`/api/admin/premium-categories/${expandedCategory}`, { credentials: "include" });
      if (!response.ok) return { items: [] };
      return response.json();
    },
    enabled: !!expandedCategory,
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<PremiumCategory> }) => {
      const response = await fetch(`/api/admin/premium-categories/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error("Failed to update category");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "카테고리가 수정되었습니다." });
      setEditCategoryDialogOpen(false);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: { categoryId: string; title: string; description: string; order: number }) => {
      const response = await fetch("/api/admin/premium-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "항목이 추가되었습니다." });
      setEditItemDialogOpen(false);
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<PremiumItem> }) => {
      const response = await fetch(`/api/admin/premium-items/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error("Failed to update item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "항목이 수정되었습니다." });
      setEditItemDialogOpen(false);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/premium-items/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete item");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "항목이 삭제되었습니다." });
      setDeleteDialogOpen(false);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const createRestaurantMutation = useMutation({
    mutationFn: async (data: typeof restaurantFormData) => {
      const response = await fetch("/api/admin/premium-korean-restaurants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create restaurant");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-korean-restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "레스토랑이 추가되었습니다." });
      setEditRestaurantDialogOpen(false);
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const updateRestaurantMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<KoreanRestaurant> }) => {
      const response = await fetch(`/api/admin/premium-korean-restaurants/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error("Failed to update restaurant");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-korean-restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "레스토랑이 수정되었습니다." });
      setEditRestaurantDialogOpen(false);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deleteRestaurantMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/premium-korean-restaurants/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete restaurant");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-korean-restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "레스토랑이 삭제되었습니다." });
      setDeleteDialogOpen(false);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const createCardMutation = useMutation({
    mutationFn: async (data: typeof cardFormData) => {
      const response = await fetch("/api/admin/communication-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create card");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/communication-cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "카드가 추가되었습니다." });
      setEditCardDialogOpen(false);
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const updateCardMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<CommunicationCard> }) => {
      const response = await fetch(`/api/admin/communication-cards/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.updates),
      });
      if (!response.ok) throw new Error("Failed to update card");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/communication-cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "카드가 수정되었습니다." });
      setEditCardDialogOpen(false);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/communication-cards/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete card");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/communication-cards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/data"] });
      toast({ title: "카드가 삭제되었습니다." });
      setDeleteDialogOpen(false);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const handleEditCategory = (category: PremiumCategory) => {
    setSelectedCategory(category);
    setCategoryFormData({
      title: category.title,
      icon: category.icon || "",
      section: category.section,
      order: category.order,
      isActive: category.isActive,
    });
    setEditCategoryDialogOpen(true);
  };

  const handleSaveCategory = () => {
    if (selectedCategory) {
      updateCategoryMutation.mutate({
        id: selectedCategory.id,
        updates: categoryFormData,
      });
    }
  };

  const handleEditItem = (item: PremiumItem) => {
    setSelectedItem(item);
    setIsCreatingItem(false);
    setItemFormData({
      title: item.title,
      description: item.description || "",
      order: item.order,
      isActive: item.isActive,
    });
    setEditItemDialogOpen(true);
  };

  const handleCreateItem = (categoryId: string) => {
    setItemCategoryId(categoryId);
    setIsCreatingItem(true);
    setSelectedItem(null);
    setItemFormData({
      title: "",
      description: "",
      order: 0,
      isActive: true,
    });
    setEditItemDialogOpen(true);
  };

  const handleSaveItem = () => {
    if (isCreatingItem) {
      createItemMutation.mutate({
        categoryId: itemCategoryId,
        title: itemFormData.title,
        description: itemFormData.description,
        order: itemFormData.order,
      });
    } else if (selectedItem) {
      updateItemMutation.mutate({
        id: selectedItem.id,
        updates: itemFormData,
      });
    }
  };

  const handleEditRestaurant = (restaurant: KoreanRestaurant) => {
    setSelectedRestaurant(restaurant);
    setIsCreatingRestaurant(false);
    setRestaurantFormData({
      name: restaurant.name,
      menu: restaurant.menu || "",
      category: restaurant.category || "",
      mapUrl: restaurant.mapUrl || "",
      badge: restaurant.badge || "",
      order: restaurant.order,
      isActive: restaurant.isActive,
    });
    setEditRestaurantDialogOpen(true);
  };

  const handleCreateRestaurant = () => {
    setIsCreatingRestaurant(true);
    setSelectedRestaurant(null);
    setRestaurantFormData({
      name: "",
      menu: "",
      category: "",
      mapUrl: "",
      badge: "",
      order: 0,
      isActive: true,
    });
    setEditRestaurantDialogOpen(true);
  };

  const handleSaveRestaurant = () => {
    if (isCreatingRestaurant) {
      createRestaurantMutation.mutate(restaurantFormData);
    } else if (selectedRestaurant) {
      updateRestaurantMutation.mutate({
        id: selectedRestaurant.id,
        updates: restaurantFormData,
      });
    }
  };

  const handleEditCard = (card: CommunicationCard) => {
    setSelectedCard(card);
    setIsCreatingCard(false);
    setCardFormData({
      category: card.category,
      korean: card.korean,
      vietnamese: card.vietnamese,
      image: card.image || "",
      order: card.order,
      isActive: card.isActive,
    });
    setEditCardDialogOpen(true);
  };

  const handleCreateCard = () => {
    setIsCreatingCard(true);
    setSelectedCard(null);
    setCardFormData({
      category: "",
      korean: "",
      vietnamese: "",
      image: "",
      order: 0,
      isActive: true,
    });
    setEditCardDialogOpen(true);
  };

  const handleSaveCard = () => {
    if (isCreatingCard) {
      createCardMutation.mutate(cardFormData);
    } else if (selectedCard) {
      updateCardMutation.mutate({
        id: selectedCard.id,
        updates: cardFormData,
      });
    }
  };

  const handleDelete = (type: string, id: string, name: string) => {
    setDeleteTarget({ type, id, name });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    
    switch (deleteTarget.type) {
      case "item":
        deleteItemMutation.mutate(deleteTarget.id);
        break;
      case "restaurant":
        deleteRestaurantMutation.mutate(deleteTarget.id);
        break;
      case "card":
        deleteCardMutation.mutate(deleteTarget.id);
        break;
    }
  };

  const getCategoryTypeLabel = (cat: PremiumCategory) => {
    if (cat.isSpecialLink) return "링크";
    if (cat.isRestaurantList) return "레스토랑";
    if (cat.isCommunicationCard) return "의사소통 카드";
    return "일반";
  };

  const getCategoryTypeColor = (cat: PremiumCategory) => {
    if (cat.isSpecialLink) return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    if (cat.isRestaurantList) return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    if (cat.isCommunicationCard) return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
  };

  const filteredCategories = categories?.filter(cat => 
    !search || cat.title.toLowerCase().includes(search.toLowerCase()) || cat.section.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const filteredRestaurants = restaurants?.filter(r => 
    !search || r.name.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const filteredCards = cards?.filter(c => 
    !search || c.korean.includes(search) || c.vietnamese.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">프리미엄 콘텐츠 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              다낭 가이드 기본 정보를 편집합니다 (한달살기 가이드, 여행코스, 한식당, 의사소통 카드 등)
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ContentTab)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="categories" data-testid="tab-categories">
              <FolderOpen className="w-4 h-4 mr-2" />
              카테고리
            </TabsTrigger>
            <TabsTrigger value="restaurants" data-testid="tab-restaurants">
              <Utensils className="w-4 h-4 mr-2" />
              한식당
            </TabsTrigger>
            <TabsTrigger value="cards" data-testid="tab-cards">
              <MessageCircle className="w-4 h-4 mr-2" />
              의사소통 카드
            </TabsTrigger>
            <TabsTrigger value="filters" data-testid="tab-filters">
              <Filter className="w-4 h-4 mr-2" />
              섹션 필터
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="mt-6">
            <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <Input
                  placeholder="카테고리 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                  data-testid="input-search-categories"
                />
              </div>
            </Card>

            <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {categoriesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredCategories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
                  <FolderOpen className="w-12 h-12 mb-4 opacity-50" />
                  <p>등록된 카테고리가 없습니다</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                  {filteredCategories.map((category) => (
                    <div key={category.id}>
                      <div 
                        className="flex items-center justify-between p-4 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors cursor-pointer"
                        onClick={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)}
                        data-testid={`row-category-${category.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <button className="text-[#64748B]">
                            {expandedCategory === category.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          <span className="text-xl">{category.icon}</span>
                          <div>
                            <p className="font-medium text-[#0F172A] dark:text-white">{category.title}</p>
                            <p className="text-sm text-[#64748B]">{category.section}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getCategoryTypeColor(category)}>
                            {getCategoryTypeLabel(category)}
                          </Badge>
                          {category.isSpecialLink && category.linkTo && (
                            <ExternalLink className="w-4 h-4 text-[#64748B]" />
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" data-testid={`button-category-menu-${category.id}`}>
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditCategory(category); }}>
                                <Pencil className="w-4 h-4 mr-2" />
                                수정
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleCreateItem(category.id); }}>
                                <Plus className="w-4 h-4 mr-2" />
                                항목 추가
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      
                      {expandedCategory === category.id && (
                        <div className="bg-[#F8FAFC] dark:bg-[#0F172A]/50 px-4 pb-4">
                          {categoryItems?.items && categoryItems.items.length > 0 ? (
                            <div className="space-y-2 pl-10">
                              {categoryItems.items.map((item) => (
                                <div 
                                  key={item.id} 
                                  className="flex items-center justify-between p-3 bg-white dark:bg-[#1E293B] rounded-lg border border-[#E2E8F0] dark:border-[#334155]"
                                  data-testid={`row-item-${item.id}`}
                                >
                                  <div>
                                    <p className="font-medium text-[#0F172A] dark:text-white">{item.title}</p>
                                    {item.description && (
                                      <p className="text-sm text-[#64748B] line-clamp-1">{item.description}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)} data-testid={`button-edit-item-${item.id}`}>
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="text-red-500 hover:text-red-700"
                                      onClick={() => handleDelete("item", item.id, item.title)}
                                      data-testid={`button-delete-item-${item.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="pl-10 py-4 text-[#64748B] text-sm">
                              {category.isSpecialLink ? (
                                <span>이 카테고리는 링크로 연결됩니다: {category.linkTo}</span>
                              ) : category.isRestaurantList ? (
                                <span>이 카테고리는 레스토랑 목록을 표시합니다</span>
                              ) : category.isCommunicationCard ? (
                                <span>이 카테고리는 의사소통 카드를 표시합니다</span>
                              ) : (
                                <span>항목이 없습니다</span>
                              )}
                            </div>
                          )}
                          <div className="pl-10 mt-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleCreateItem(category.id)}
                              data-testid={`button-add-item-${category.id}`}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              항목 추가
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="restaurants" className="mt-6">
            <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] mb-4 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <Input
                  placeholder="레스토랑 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                  data-testid="input-search-restaurants"
                />
              </div>
              <Button onClick={handleCreateRestaurant} data-testid="button-add-restaurant">
                <Plus className="w-4 h-4 mr-2" />
                레스토랑 추가
              </Button>
            </Card>

            <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {restaurantsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredRestaurants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
                  <Utensils className="w-12 h-12 mb-4 opacity-50" />
                  <p>등록된 레스토랑이 없습니다</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">이름</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">메뉴</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">카테고리</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">배지</th>
                        <th className="text-right px-6 py-4 text-sm font-medium text-[#64748B]">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRestaurants.map((restaurant) => (
                        <tr 
                          key={restaurant.id}
                          className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                          data-testid={`row-restaurant-${restaurant.id}`}
                        >
                          <td className="px-6 py-4 font-medium text-[#0F172A] dark:text-white">{restaurant.name}</td>
                          <td className="px-6 py-4 text-sm text-[#64748B]">{restaurant.menu || "-"}</td>
                          <td className="px-6 py-4">
                            {restaurant.category && <Badge variant="secondary">{restaurant.category}</Badge>}
                          </td>
                          <td className="px-6 py-4">
                            {restaurant.badge && <Badge>{restaurant.badge}</Badge>}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-restaurant-menu-${restaurant.id}`}>
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditRestaurant(restaurant)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  수정
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete("restaurant", restaurant.id, restaurant.name)}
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
              )}
            </Card>
          </TabsContent>

          <TabsContent value="cards" className="mt-6">
            <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] mb-4 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <Input
                  placeholder="의사소통 카드 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                  data-testid="input-search-cards"
                />
              </div>
              <Button onClick={handleCreateCard} data-testid="button-add-card">
                <Plus className="w-4 h-4 mr-2" />
                카드 추가
              </Button>
            </Card>

            <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {cardsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredCards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
                  <MessageCircle className="w-12 h-12 mb-4 opacity-50" />
                  <p>등록된 카드가 없습니다</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">카테고리</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">한국어</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">베트남어</th>
                        <th className="text-right px-6 py-4 text-sm font-medium text-[#64748B]">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCards.map((card) => (
                        <tr 
                          key={card.id}
                          className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                          data-testid={`row-card-${card.id}`}
                        >
                          <td className="px-6 py-4">
                            <Badge variant="secondary">{card.category}</Badge>
                          </td>
                          <td className="px-6 py-4 font-medium text-[#0F172A] dark:text-white">{card.korean}</td>
                          <td className="px-6 py-4 text-sm text-[#64748B]">{card.vietnamese}</td>
                          <td className="px-6 py-4 text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-card-menu-${card.id}`}>
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditCard(card)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  수정
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDelete("card", card.id, card.korean)}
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
              )}
            </Card>
          </TabsContent>

          <TabsContent value="filters" className="mt-6">
            <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
              {filtersLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !filters || filters.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
                  <Filter className="w-12 h-12 mb-4 opacity-50" />
                  <p>등록된 섹션 필터가 없습니다</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">아이콘</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">이름</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">ID</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">순서</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">상태</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filters.map((filter) => (
                        <tr 
                          key={filter.id}
                          className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                          data-testid={`row-filter-${filter.id}`}
                        >
                          <td className="px-6 py-4 text-2xl">{filter.icon}</td>
                          <td className="px-6 py-4 font-medium text-[#0F172A] dark:text-white">{filter.name}</td>
                          <td className="px-6 py-4 text-sm text-[#64748B]">{filter.id}</td>
                          <td className="px-6 py-4 text-sm text-[#64748B]">{filter.order}</td>
                          <td className="px-6 py-4">
                            <Badge variant={filter.isActive ? "default" : "secondary"}>
                              {filter.isActive ? "활성" : "비활성"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={editCategoryDialogOpen} onOpenChange={setEditCategoryDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>카테고리 수정</DialogTitle>
              <DialogDescription>카테고리 정보를 수정합니다.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>제목</Label>
                <Input
                  value={categoryFormData.title}
                  onChange={(e) => setCategoryFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="카테고리 제목"
                  data-testid="input-category-title"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>아이콘 (이모지)</Label>
                  <Input
                    value={categoryFormData.icon}
                    onChange={(e) => setCategoryFormData(prev => ({ ...prev, icon: e.target.value }))}
                    placeholder="🏠"
                    data-testid="input-category-icon"
                  />
                </div>
                <div className="space-y-2">
                  <Label>순서</Label>
                  <Input
                    type="number"
                    value={categoryFormData.order}
                    onChange={(e) => setCategoryFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    data-testid="input-category-order"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>섹션</Label>
                <Input
                  value={categoryFormData.section}
                  onChange={(e) => setCategoryFormData(prev => ({ ...prev, section: e.target.value }))}
                  placeholder="섹션 ID"
                  data-testid="input-category-section"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={categoryFormData.isActive}
                  onCheckedChange={(checked) => setCategoryFormData(prev => ({ ...prev, isActive: checked }))}
                  data-testid="switch-category-active"
                />
                <Label>활성화</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditCategoryDialogOpen(false)} data-testid="button-cancel-category">취소</Button>
              <Button 
                onClick={handleSaveCategory} 
                disabled={updateCategoryMutation.isPending}
                data-testid="button-save-category"
              >
                {updateCategoryMutation.isPending ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editItemDialogOpen} onOpenChange={setEditItemDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{isCreatingItem ? "항목 추가" : "항목 수정"}</DialogTitle>
              <DialogDescription>{isCreatingItem ? "새 항목을 추가합니다." : "항목 정보를 수정합니다."}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>제목</Label>
                <Input
                  value={itemFormData.title}
                  onChange={(e) => setItemFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="항목 제목"
                  data-testid="input-item-title"
                />
              </div>
              <div className="space-y-2">
                <Label>설명</Label>
                <Textarea
                  value={itemFormData.description}
                  onChange={(e) => setItemFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="항목 설명"
                  rows={4}
                  data-testid="input-item-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>순서</Label>
                  <Input
                    type="number"
                    value={itemFormData.order}
                    onChange={(e) => setItemFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    data-testid="input-item-order"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    checked={itemFormData.isActive}
                    onCheckedChange={(checked) => setItemFormData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-item-active"
                  />
                  <Label>활성화</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditItemDialogOpen(false)} data-testid="button-cancel-item">취소</Button>
              <Button 
                onClick={handleSaveItem} 
                disabled={createItemMutation.isPending || updateItemMutation.isPending || !itemFormData.title}
                data-testid="button-save-item"
              >
                {(createItemMutation.isPending || updateItemMutation.isPending) ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editRestaurantDialogOpen} onOpenChange={setEditRestaurantDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{isCreatingRestaurant ? "레스토랑 추가" : "레스토랑 수정"}</DialogTitle>
              <DialogDescription>{isCreatingRestaurant ? "새 레스토랑을 추가합니다." : "레스토랑 정보를 수정합니다."}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>이름</Label>
                <Input
                  value={restaurantFormData.name}
                  onChange={(e) => setRestaurantFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="레스토랑 이름"
                  data-testid="input-restaurant-name"
                />
              </div>
              <div className="space-y-2">
                <Label>메뉴</Label>
                <Input
                  value={restaurantFormData.menu}
                  onChange={(e) => setRestaurantFormData(prev => ({ ...prev, menu: e.target.value }))}
                  placeholder="대표 메뉴"
                  data-testid="input-restaurant-menu"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>카테고리</Label>
                  <Input
                    value={restaurantFormData.category}
                    onChange={(e) => setRestaurantFormData(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="한식, 분식 등"
                    data-testid="input-restaurant-category"
                  />
                </div>
                <div className="space-y-2">
                  <Label>배지</Label>
                  <Input
                    value={restaurantFormData.badge}
                    onChange={(e) => setRestaurantFormData(prev => ({ ...prev, badge: e.target.value }))}
                    placeholder="추천, 인기 등"
                    data-testid="input-restaurant-badge"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>지도 URL</Label>
                <Input
                  value={restaurantFormData.mapUrl}
                  onChange={(e) => setRestaurantFormData(prev => ({ ...prev, mapUrl: e.target.value }))}
                  placeholder="https://maps.google.com/..."
                  data-testid="input-restaurant-map"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>순서</Label>
                  <Input
                    type="number"
                    value={restaurantFormData.order}
                    onChange={(e) => setRestaurantFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    data-testid="input-restaurant-order"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    checked={restaurantFormData.isActive}
                    onCheckedChange={(checked) => setRestaurantFormData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-restaurant-active"
                  />
                  <Label>활성화</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditRestaurantDialogOpen(false)} data-testid="button-cancel-restaurant">취소</Button>
              <Button 
                onClick={handleSaveRestaurant} 
                disabled={createRestaurantMutation.isPending || updateRestaurantMutation.isPending || !restaurantFormData.name}
                data-testid="button-save-restaurant"
              >
                {(createRestaurantMutation.isPending || updateRestaurantMutation.isPending) ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editCardDialogOpen} onOpenChange={setEditCardDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{isCreatingCard ? "의사소통 카드 추가" : "의사소통 카드 수정"}</DialogTitle>
              <DialogDescription>{isCreatingCard ? "새 카드를 추가합니다." : "카드 정보를 수정합니다."}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>카테고리</Label>
                <Input
                  value={cardFormData.category}
                  onChange={(e) => setCardFormData(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="인사, 식당, 쇼핑 등"
                  data-testid="input-card-category"
                />
              </div>
              <div className="space-y-2">
                <Label>한국어</Label>
                <Textarea
                  value={cardFormData.korean}
                  onChange={(e) => setCardFormData(prev => ({ ...prev, korean: e.target.value }))}
                  placeholder="한국어 문장"
                  rows={2}
                  data-testid="input-card-korean"
                />
              </div>
              <div className="space-y-2">
                <Label>베트남어</Label>
                <Textarea
                  value={cardFormData.vietnamese}
                  onChange={(e) => setCardFormData(prev => ({ ...prev, vietnamese: e.target.value }))}
                  placeholder="Vietnamese translation"
                  rows={2}
                  data-testid="input-card-vietnamese"
                />
              </div>
              <div className="space-y-2">
                <Label>이미지 URL (선택)</Label>
                <Input
                  value={cardFormData.image}
                  onChange={(e) => setCardFormData(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://..."
                  data-testid="input-card-image"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>순서</Label>
                  <Input
                    type="number"
                    value={cardFormData.order}
                    onChange={(e) => setCardFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    data-testid="input-card-order"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    checked={cardFormData.isActive}
                    onCheckedChange={(checked) => setCardFormData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-card-active"
                  />
                  <Label>활성화</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditCardDialogOpen(false)} data-testid="button-cancel-card">취소</Button>
              <Button 
                onClick={handleSaveCard} 
                disabled={createCardMutation.isPending || updateCardMutation.isPending || !cardFormData.korean || !cardFormData.vietnamese}
                data-testid="button-save-card"
              >
                {(createCardMutation.isPending || updateCardMutation.isPending) ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>삭제 확인</DialogTitle>
              <DialogDescription>
                "{deleteTarget?.name}"을(를) 삭제하시겠습니까?
                이 작업은 되돌릴 수 없습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">취소</Button>
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                disabled={deleteItemMutation.isPending || deleteRestaurantMutation.isPending || deleteCardMutation.isPending}
                data-testid="button-confirm-delete"
              >
                {(deleteItemMutation.isPending || deleteRestaurantMutation.isPending || deleteCardMutation.isPending) ? "삭제 중..." : "삭제"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
