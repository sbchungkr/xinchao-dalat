import { useState, useEffect } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallPlatform = "android" | "ios" | "pc" | null;
export type BrowserType = "chrome" | "samsung" | "firefox" | "edge" | "safari" | "opera" | "other";

interface UsePwaInstallReturn {
  canInstall: boolean;
  platform: InstallPlatform;
  browserType: BrowserType;
  isInstalled: boolean;
  hasNativePrompt: boolean;
  triggerInstall: () => Promise<void>;
  dismiss: (days?: number) => void;
  dismissForWeek: () => void;
  isDismissed: boolean;
}

const DISMISS_KEY = "pwa_install_dismiss_expiry";
const INSTALLED_KEY = "pwa_installed";

function isDismissedRecently(): boolean {
  const expiry = localStorage.getItem(DISMISS_KEY);
  if (!expiry) return false;
  return Date.now() < Number(expiry);
}

function wasInstalled(): boolean {
  return localStorage.getItem(INSTALLED_KEY) === "1";
}

function detectPlatform(): InstallPlatform {
  const ua = navigator.userAgent;
  const isIOS =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  if (isIOS) return "ios";
  if (isAndroid) return "android";
  return "pc";
}

function detectBrowser(): BrowserType {
  const ua = navigator.userAgent;
  if (/SamsungBrowser/i.test(ua)) return "samsung";
  if (/Firefox/i.test(ua)) return "firefox";
  if (/OPR|Opera/i.test(ua)) return "opera";
  if (/Edg\//i.test(ua)) return "edge";
  if (/Chrome/i.test(ua)) return "chrome";
  if (/Safari/i.test(ua)) return "safari";
  return "other";
}

function isRunningStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true ||
    wasInstalled()
  );
}

function markInstalled() {
  localStorage.setItem(INSTALLED_KEY, "1");
}

export function usePwaInstall(): UsePwaInstallReturn {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isDismissed, setIsDismissed] = useState(isDismissedRecently);
  const [isInstalled, setIsInstalled] = useState(isRunningStandalone);
  const [promptChecked, setPromptChecked] = useState(false);

  const platform = detectPlatform();
  const browserType = detectBrowser();

  useEffect(() => {
    if (isInstalled) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setPromptChecked(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const onInstalled = () => {
      markInstalled();
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("appinstalled", onInstalled);

    const mq = window.matchMedia("(display-mode: standalone)");
    const onMqChange = (e: MediaQueryListEvent) => {
      if (e.matches) { markInstalled(); setIsInstalled(true); }
    };
    mq.addEventListener("change", onMqChange);

    const timer = setTimeout(() => setPromptChecked(true), 3000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", onInstalled);
      mq.removeEventListener("change", onMqChange);
      clearTimeout(timer);
    };
  }, [isInstalled]);

  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === "accepted") {
      markInstalled();
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  const dismiss = (days = 30) => {
    const expiry = Date.now() + days * 24 * 60 * 60 * 1000;
    localStorage.setItem(DISMISS_KEY, String(expiry));
    setIsDismissed(true);
  };

  const dismissForWeek = () => dismiss(7);

  const hasNativePrompt = deferredPrompt !== null;

  const canInstall =
    !isInstalled &&
    !isDismissed &&
    promptChecked &&
    (
      hasNativePrompt ||
      platform === "ios" ||
      (platform === "android" && !hasNativePrompt)
    );

  return { canInstall, platform, browserType, isInstalled, hasNativePrompt, triggerInstall, dismiss, dismissForWeek, isDismissed };
}
