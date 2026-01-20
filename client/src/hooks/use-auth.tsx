import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImage: string | null;
  providerType: string;
  role: "general" | "business" | "exchange" | "subadmin" | "admin";
  tier: "guest" | "free" | "premium";
  subscriptionStatus: string | null;
  createdAt: string;
  lastLoginCountry: string | null;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isGuest: boolean;
  isFree: boolean;
  isPremium: boolean;
  isAdmin: boolean;
  isSubAdmin: boolean;
  isBusiness: boolean;
  isExchange: boolean;
  canAccessFeature: (feature: string) => boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithKakao: () => Promise<void>;
  logout: () => Promise<void>;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Feature access map based on tier
const tierFeatures: Record<string, string[]> = {
  guest: ["view_list", "view_partial_detail"],
  free: ["view_list", "view_detail", "my_list", "coupon_download"],
  premium: ["view_list", "view_detail", "my_list", "coupon_download", "ad_free", "premium_info"],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  
  const { data, isLoading, refetch } = useQuery<{ user: User | null; isAuthenticated: boolean }>({
    queryKey: ["/api/auth/me"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/me"], { user: null, isAuthenticated: false });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  const user = data?.user ?? null;
  const isAuthenticated = data?.isAuthenticated ?? false;

  const tier = user?.tier || "guest";
  const role = user?.role || "general";

  const canAccessFeature = (feature: string): boolean => {
    const allowedFeatures = tierFeatures[tier] || tierFeatures.guest;
    return allowedFeatures.includes(feature);
  };

  const loginWithGoogle = async () => {
    window.location.href = "/api/auth/google";
  };

  const loginWithKakao = async () => {
    window.location.href = "/api/auth/kakao";
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    isGuest: !isAuthenticated || tier === "guest",
    isFree: tier === "free",
    isPremium: tier === "premium" || role === "admin" || role === "subadmin",
    isAdmin: role === "admin",
    isSubAdmin: role === "subadmin",
    isBusiness: role === "business",
    isExchange: role === "exchange",
    canAccessFeature,
    loginWithGoogle,
    loginWithKakao,
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    refetch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook for tracking analytics events
export function useAnalytics() {
  const { user } = useAuth();

  const trackEvent = async (eventType: string, placeId?: string, metadata?: Record<string, any>) => {
    try {
      await apiRequest("POST", "/api/analytics/event", {
        eventType,
        placeId,
        metadata,
      });
    } catch (error) {
      console.error("Failed to track event:", error);
    }
  };

  const trackCouponUsage = async (placeId: string, alertId: string) => {
    if (!user) return;
    
    try {
      await apiRequest("POST", "/api/analytics/coupon", {
        placeId,
        alertId,
      });
    } catch (error) {
      console.error("Failed to track coupon usage:", error);
    }
  };

  return {
    trackEvent,
    trackCouponUsage,
  };
}
