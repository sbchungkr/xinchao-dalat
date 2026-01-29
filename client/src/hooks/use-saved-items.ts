import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "./use-toast";
import { useEffect, useRef, useMemo, useCallback } from "react";

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm" | "place" | "tip" | "premium" | "custom" | "info" | "emergency" | "airport" | "business";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
  address?: string;
  memo?: string;
  visitCount?: number;
  createdAt?: string;
  isCustom?: boolean;
  latitude?: number;
  longitude?: number;
  url?: string;
}

interface ServerSavedItem {
  id: string;
  userId: string;
  itemId: string;
  name: string;
  type: string;
  category: string | null;
  image: string | null;
  mapUrl: string | null;
  address: string | null;
  memo: string | null;
  visitCount: number | null;
  latitude: number | null;
  longitude: number | null;
  isCustom: boolean | null;
  url: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useSavedItems() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const migrationDoneRef = useRef<boolean>(false);

  // 서버에서 저장된 아이템 가져오기 (백그라운드 리페치 비활성화)
  const { data: serverItems = [], isLoading, refetch } = useQuery<ServerSavedItem[]>({
    queryKey: ['/api/saved-items'],
    enabled: isAuthenticated && !!user?.id,
    staleTime: Infinity, // 수동 무효화 전까지 stale 되지 않음
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  // 서버 데이터를 SavedItem 형식으로 변환 (메모이제이션)
  const savedItems: SavedItem[] = useMemo(() => serverItems.map((item) => ({
    id: item.itemId,
    name: item.name,
    type: item.type as ItemType,
    category: item.category || undefined,
    image: item.image || undefined,
    mapUrl: item.mapUrl || undefined,
    address: item.address || undefined,
    memo: item.memo || undefined,
    visitCount: item.visitCount || undefined,
    createdAt: item.createdAt,
    isCustom: item.isCustom || undefined,
    latitude: item.latitude || undefined,
    longitude: item.longitude || undefined,
    url: item.url || undefined,
  })), [serverItems]);

  // 저장된 아이템 ID Set (O(1) 조회용)
  const savedIdsSet = useMemo(() => {
    const set = new Set<string>();
    serverItems.forEach(item => {
      set.add(`${item.itemId}:${item.type}`);
      set.add(item.itemId); // type 없이도 조회 가능
    });
    return set;
  }, [serverItems]);

  // localStorage에서 서버로 마이그레이션 (최초 1회)
  useEffect(() => {
    if (!user?.id || !isAuthenticated || migrationDoneRef.current) return;
    
    const migrateLocalStorageToServer = async () => {
      try {
        const localItems = localStorage.getItem(`savedItems_${user.id}`);
        const legacyItems = localStorage.getItem("savedItems");
        
        let itemsToMigrate: any[] = [];
        if (localItems) {
          itemsToMigrate = JSON.parse(localItems);
        } else if (legacyItems) {
          itemsToMigrate = JSON.parse(legacyItems);
        }
        
        if (itemsToMigrate.length > 0) {
          await apiRequest('POST', '/api/saved-items/bulk-sync', { items: itemsToMigrate });
          localStorage.removeItem(`savedItems_${user.id}`);
          localStorage.removeItem("savedItems");
          queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
        }
      } catch (error) {
        console.error("Migration error:", error);
      }
      
      migrationDoneRef.current = true;
    };
    
    migrateLocalStorageToServer();
  }, [user?.id, isAuthenticated, queryClient]);

  // 아이템 저장 여부 확인 (Set 기반 O(1) 조회)
  const isItemSaved = useCallback((itemId: string, type?: ItemType): boolean => {
    if (type) {
      return savedIdsSet.has(`${itemId}:${type}`);
    }
    return savedIdsSet.has(itemId);
  }, [savedIdsSet]);

  // 아이템 추가 mutation (낙관적 업데이트 - 캐시 업데이트 1회만)
  const addItemMutation = useMutation({
    mutationFn: async (item: Partial<SavedItem> & { itemId: string }) => {
      await apiRequest('POST', '/api/saved-items', item);
    },
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: ['/api/saved-items'] });
      const previousItems = queryClient.getQueryData<ServerSavedItem[]>(['/api/saved-items']);
      
      const optimisticItem: ServerSavedItem = {
        id: `optimistic-${Date.now()}`,
        userId: user?.id || '',
        itemId: newItem.itemId,
        name: newItem.name || '',
        type: newItem.type || 'place',
        category: newItem.category || null,
        image: newItem.image || null,
        mapUrl: newItem.mapUrl || null,
        address: newItem.address || null,
        memo: newItem.memo || null,
        visitCount: null,
        latitude: newItem.latitude || null,
        longitude: newItem.longitude || null,
        isCustom: null,
        url: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      queryClient.setQueryData<ServerSavedItem[]>(['/api/saved-items'], (old = []) => [...old, optimisticItem]);
      return { previousItems };
    },
    // onSuccess 제거 - 낙관적 업데이트만 사용하여 추가 리렌더링 방지
    onError: (error, _, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(['/api/saved-items'], context.previousItems);
      }
      console.error("Failed to add item:", error);
      toast({ title: "저장 실패", description: "다시 시도해주세요.", variant: "destructive", duration: 2000 });
    },
  });

  // 아이템 삭제 mutation (낙관적 업데이트)
  const deleteItemMutation = useMutation({
    mutationFn: async ({ itemId, type }: { itemId: string; type?: ItemType }) => {
      const url = type 
        ? `/api/saved-items/${encodeURIComponent(itemId)}?type=${encodeURIComponent(type)}`
        : `/api/saved-items/${encodeURIComponent(itemId)}`;
      await apiRequest('DELETE', url);
    },
    onMutate: async ({ itemId, type }) => {
      await queryClient.cancelQueries({ queryKey: ['/api/saved-items'] });
      const previousItems = queryClient.getQueryData<ServerSavedItem[]>(['/api/saved-items']);
      
      queryClient.setQueryData<ServerSavedItem[]>(['/api/saved-items'], (old = []) => 
        old.filter(item => !(item.itemId === itemId && (!type || item.type === type)))
      );
      return { previousItems };
    },
    onError: (error, _, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(['/api/saved-items'], context.previousItems);
      }
      console.error("Failed to delete item:", error);
      toast({ title: "삭제 실패", description: "다시 시도해주세요.", variant: "destructive", duration: 2000 });
    },
  });

  // 아이템 토글 (저장/삭제)
  const toggleItem = async (
    itemId: string,
    name: string,
    type: ItemType,
    options?: {
      category?: string;
      image?: string;
      mapUrl?: string;
      address?: string;
      memo?: string;
      latitude?: number;
      longitude?: number;
    }
  ) => {
    if (!isAuthenticated || !user?.id) {
      toast({ title: "로그인이 필요합니다", variant: "destructive" });
      return;
    }

    // type 없이 itemId만으로 확인 - 기존 restaurant/spot 등 다른 type으로 저장된 아이템도 인식
    const isSaved = isItemSaved(itemId);
    
    if (isSaved) {
      // type 없이 삭제하여 해당 itemId를 가진 모든 항목 삭제
      deleteItemMutation.mutate({ itemId });
      toast({ title: "리스트에서 삭제됨", duration: 2000 });
    } else {
      addItemMutation.mutate({
        itemId,
        name,
        type,
        ...options,
      });
      toast({ title: "내 리스트에 저장됨", duration: 2000 });
    }
  };

  // 아이템 업데이트 mutation
  const updateItemMutation = useMutation({
    mutationFn: async ({ itemId, type, updates }: { itemId: string; type?: ItemType; updates: Partial<SavedItem> }) => {
      const url = type 
        ? `/api/saved-items/${encodeURIComponent(itemId)}?type=${encodeURIComponent(type)}`
        : `/api/saved-items/${encodeURIComponent(itemId)}`;
      await apiRequest('PATCH', url, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
    },
  });

  return {
    savedItems,
    savedIdsSet, // Set 기반 빠른 조회용
    isLoading,
    refetch,
    isItemSaved,
    toggleItem,
    addItem: addItemMutation.mutate,
    deleteItem: (itemId: string, type?: ItemType) => deleteItemMutation.mutate({ itemId, type }),
    updateItem: (itemId: string, type: ItemType | undefined, updates: Partial<SavedItem>) => 
      updateItemMutation.mutate({ itemId, type, updates }),
    isPending: addItemMutation.isPending || deleteItemMutation.isPending,
  };
}
