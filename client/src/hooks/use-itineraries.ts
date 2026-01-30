import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import {
  getAllItineraries as getLocalItineraries,
  getItinerary as getLocalItinerary,
  saveItinerary as saveLocalItinerary,
  deleteItinerary as deleteLocalItinerary,
  createItineraryFromDates as createLocalItinerary,
  type UserItinerary,
  type ItineraryDay,
  type ItineraryItem,
} from "@/lib/itinerary-storage";

const STORAGE_KEY = "xinchao.itineraries.v2";
const MIGRATION_KEY = "xinchao.itineraries.migrated";

interface ServerItinerary {
  id: string;
  userId: string;
  name: string;
  templateId: string | null;
  nights: number;
  days: number;
  startDate: string | null;
  endDate: string | null;
  daysData: ItineraryDay[];
  createdAt: string;
  updatedAt: string;
}

function serverToClient(server: ServerItinerary): UserItinerary {
  return {
    id: server.id,
    name: server.name,
    templateId: server.templateId || "",
    nights: server.nights,
    days: server.days,
    startDate: server.startDate || undefined,
    endDate: server.endDate || undefined,
    createdAt: server.createdAt,
    updatedAt: server.updatedAt,
    days_data: server.daysData || [],
  };
}

function clientToServer(client: UserItinerary) {
  return {
    name: client.name,
    templateId: client.templateId || null,
    nights: client.nights,
    days: client.days,
    startDate: client.startDate || null,
    endDate: client.endDate || null,
    daysData: client.days_data || [],
  };
}

export function useItineraries() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAuthenticated = !!user;

  const {
    data: serverItineraries,
    isLoading,
    isError,
    isSuccess,
    refetch,
  } = useQuery<ServerItinerary[]>({
    queryKey: ["/api/itineraries"],
    enabled: isAuthenticated,
    staleTime: 30000,
  });

  const itineraries: UserItinerary[] = isAuthenticated && serverItineraries
    ? serverItineraries.map(serverToClient)
    : getLocalItineraries();

  const createMutation = useMutation({
    mutationFn: async (data: {
      startDate: string;
      endDate: string;
      templates: any[];
      customName?: string;
    }) => {
      if (!isAuthenticated) {
        return createLocalItinerary(
          data.startDate,
          data.endDate,
          data.templates,
          data.customName
        );
      }

      const localItinerary = createLocalItinerary(
        data.startDate,
        data.endDate,
        data.templates,
        data.customName
      );

      const response = await apiRequest("POST", "/api/itineraries", clientToServer(localItinerary));
      const serverData = await response.json();
      
      deleteLocalItinerary(localItinerary.id);
      
      return serverToClient(serverData);
    },
    onSuccess: () => {
      if (isAuthenticated) {
        queryClient.invalidateQueries({ queryKey: ["/api/itineraries"] });
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (itinerary: UserItinerary) => {
      if (!isAuthenticated) {
        saveLocalItinerary(itinerary);
        return itinerary;
      }

      const response = await apiRequest("PUT", `/api/itineraries/${itinerary.id}`, clientToServer(itinerary));
      const serverData = await response.json();
      return serverToClient(serverData);
    },
    onSuccess: () => {
      if (isAuthenticated) {
        queryClient.invalidateQueries({ queryKey: ["/api/itineraries"] });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isAuthenticated) {
        deleteLocalItinerary(id);
        return;
      }

      await apiRequest("DELETE", `/api/itineraries/${id}`);
    },
    onSuccess: () => {
      if (isAuthenticated) {
        queryClient.invalidateQueries({ queryKey: ["/api/itineraries"] });
      }
    },
  });

  const migrateLocalToServer = useMutation({
    mutationFn: async () => {
      const localItineraries = getLocalItineraries();
      if (localItineraries.length === 0) return { synced: 0 };

      const response = await apiRequest("POST", "/api/itineraries/bulk-sync", {
        itineraries: localItineraries.map(clientToServer),
      });
      
      const result = await response.json();
      
      if (result.synced > 0) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(MIGRATION_KEY, "true");
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/itineraries"] });
    },
  });

  const shouldMigrate = isAuthenticated && isSuccess && !isError;

  const getItinerary = (id: string): UserItinerary | undefined => {
    return itineraries.find((it) => it.id === id);
  };

  const saveItinerary = async (itinerary: UserItinerary) => {
    await updateMutation.mutateAsync(itinerary);
  };

  const createItinerary = async (
    startDate: string,
    endDate: string,
    templates: any[],
    customName?: string
  ): Promise<UserItinerary> => {
    return await createMutation.mutateAsync({ startDate, endDate, templates, customName });
  };

  const removeItinerary = async (id: string) => {
    await deleteMutation.mutateAsync(id);
  };

  return {
    itineraries,
    isLoading: isAuthenticated ? isLoading : false,
    isError,
    getItinerary,
    saveItinerary,
    createItinerary,
    removeItinerary,
    migrateLocalToServer,
    shouldMigrate,
    refetch,
    isAuthenticated,
    updateMutation,
    deleteMutation,
    createMutation,
  };
}
