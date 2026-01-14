import { useState, useCallback } from "react";
import { useAuth } from "./use-auth";

export function useRequireAuth() {
  const { user, isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginMessage, setLoginMessage] = useState<string | undefined>();

  const requireAuth = useCallback(
    (callback: () => void, message?: string) => {
      if (isAuthenticated && user) {
        callback();
      } else {
        setLoginMessage(message);
        setShowLoginModal(true);
      }
    },
    [isAuthenticated, user]
  );

  const closeLoginModal = useCallback(() => {
    setShowLoginModal(false);
    setLoginMessage(undefined);
  }, []);

  return {
    requireAuth,
    showLoginModal,
    loginMessage,
    closeLoginModal,
    isAuthenticated,
    user,
  };
}
