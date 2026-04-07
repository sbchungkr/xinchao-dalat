type MobileOS = 'ios' | 'android' | 'other';

interface AppConfig {
  name: string;
  iosScheme?: string;
  androidScheme?: string;
  iosStoreUrl: string;
  androidStoreUrl: string;
  webFallback?: string;
}

export const APP_CONFIGS: Record<string, AppConfig> = {
  googleLens: {
    name: 'Google Lens',
    iosScheme: 'googlelens://',
    androidScheme: 'intent://lens#Intent;package=com.google.ar.lens;scheme=google;end',
    iosStoreUrl: 'https://apps.apple.com/app/google/id284815942',
    androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.google.ar.lens',
    webFallback: 'https://lens.google.com'
  },
  papago: {
    name: 'Papago',
    iosScheme: 'papago://image-translate',
    androidScheme: 'intent://image-translate#Intent;package=com.naver.labs.translator;scheme=papago;end',
    iosStoreUrl: 'https://apps.apple.com/app/naver-papago-ai-translator/id1147874819',
    androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.naver.labs.translator',
    webFallback: 'https://papago.naver.com'
  },
  appleLiveText: {
    name: 'Apple Live Text',
    iosStoreUrl: 'https://support.apple.com/ko-kr/HT212630',
    androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.google.ar.lens',
    webFallback: 'https://support.apple.com/ko-kr/HT212630'
  }
};

export function detectMobileOS(): MobileOS {
  const ua = navigator.userAgent;
  
  if (/iPad|iPhone|iPod/.test(ua) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  
  if (/android/i.test(ua)) {
    return 'android';
  }
  
  return 'other';
}

export function openAppOrStore(appKey: keyof typeof APP_CONFIGS): void {
  const config = APP_CONFIGS[appKey];
  if (!config) return;

  const os = detectMobileOS();
  
  if (os === 'ios') {
    if (config.iosScheme) {
      tryOpenAppWithFallback(config.iosScheme, config.iosStoreUrl);
    } else {
      window.open(config.iosStoreUrl, '_blank', 'noopener,noreferrer');
    }
  } else if (os === 'android') {
    if (config.androidScheme) {
      tryOpenAppWithFallback(config.androidScheme, config.androidStoreUrl);
    } else {
      window.open(config.androidStoreUrl, '_blank', 'noopener,noreferrer');
    }
  } else {
    window.open(config.webFallback || config.iosStoreUrl, '_blank', 'noopener,noreferrer');
  }
}

function tryOpenAppWithFallback(appScheme: string, storeUrl: string): void {
  let appOpened = false;
  
  const visibilityHandler = () => {
    if (document.hidden) {
      appOpened = true;
    }
  };
  
  document.addEventListener('visibilitychange', visibilityHandler);
  
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.src = appScheme;
  document.body.appendChild(iframe);
  
  setTimeout(() => {
    document.removeEventListener('visibilitychange', visibilityHandler);
    document.body.removeChild(iframe);
    
    if (!appOpened) {
      window.open(storeUrl, '_blank', 'noopener,noreferrer');
    }
  }, 1500);
}

export function getStoreUrl(appKey: keyof typeof APP_CONFIGS): string {
  const config = APP_CONFIGS[appKey];
  if (!config) return '';
  
  const os = detectMobileOS();
  
  if (os === 'ios') {
    return config.iosStoreUrl;
  } else if (os === 'android') {
    return config.androidStoreUrl;
  }
  
  return config.webFallback || config.iosStoreUrl;
}
