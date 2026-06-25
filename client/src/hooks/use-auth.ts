import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface AuthUser {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImage: string | null;
  providerType: string;
  role: string;
  tier: string;
  subscriptionStatus?: string | null;
  createdAt?: string;
  lastLoginCountry?: string | null;
}

interface AuthResponse {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

async function fetchAuthState(): Promise<AuthResponse> {
  const response = await fetch("/api/auth/me", {
    credentials: "include",
  });

  if (!response.ok) {
    return { user: null, isAuthenticated: false };
  }

  const data: AuthResponse = await response.json();
  return {
    user: data.isAuthenticated ? data.user : null,
    isAuthenticated: data.isAuthenticated,
  };
}

async function logoutApi(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok && response.status !== 401) {
    const text = (await response.text()) || response.statusText;
    throw new Error(`${response.status}: ${text}`);
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch } = useQuery<AuthResponse>({
    queryKey: ["/api/auth/me"],
    queryFn: fetchAuthState,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
  const user = data?.isAuthenticated ? data.user : null;

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onMutate: async () => {
      await queryClient.cancelQueries();
    },
    onSuccess: async () => {
      queryClient.clear();
      queryClient.setQueryData(["/api/auth/me"], { user: null, isAuthenticated: false });
      queryClient.setQueryData(["/api/auth/user"], { user: null, isAuthenticated: false });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.assign("/login");
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: () => logoutMutation.mutateAsync(),
    isLoggingOut: logoutMutation.isPending,
    refetch,
  };
}
