// SmartGuide DaNang v2.0 - 번역기 훅
// React + Vite 웹앱용

import { useState, useCallback } from 'react';
import { SAMPLE_TRANSLATIONS, TRANSLATE_API } from './translator-data';

type Language = "ko" | "vi";

interface UseTranslatorReturn {
  inputText: string;
  translatedText: string;
  isTranslating: boolean;
  fromLang: Language;
  error: string | null;
  setInputText: (text: string) => void;
  translate: () => Promise<void>;
  swapLanguages: () => void;
  clearInput: () => void;
}

export function useTranslator(): UseTranslatorReturn {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [fromLang, setFromLang] = useState<Language>("ko");
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(async () => {
    if (!inputText.trim()) return;

    setIsTranslating(true);
    setError(null);

    try {
      const sourceLang = fromLang === "ko" ? "ko" : "vi";
      const targetLang = fromLang === "ko" ? "vi" : "ko";

      const response = await fetch(
        `${TRANSLATE_API}?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(inputText.trim())}`
      );

      if (!response.ok) {
        throw new Error("Translation failed");
      }

      const data = await response.json();
      const translatedResult = data[0]
        ?.map((item: string[]) => item[0])
        ?.join("") || "";

      setTranslatedText(translatedResult);
    } catch (err) {
      console.error("Translation error:", err);
      
      // 폴백: 샘플 번역 사용
      const fallback = SAMPLE_TRANSLATIONS[inputText.trim()];
      if (fromLang === "ko" && fallback) {
        setTranslatedText(fallback);
      } else {
        const reverseTranslations = Object.entries(SAMPLE_TRANSLATIONS)
          .find(([_, vi]) => vi === inputText.trim());
        setTranslatedText(reverseTranslations ? reverseTranslations[0] : `[번역 실패: ${inputText}]`);
      }
    } finally {
      setIsTranslating(false);
    }
  }, [inputText, fromLang]);

  const swapLanguages = useCallback(() => {
    setFromLang(prev => prev === "ko" ? "vi" : "ko");
    setInputText(translatedText);
    setTranslatedText(inputText);
  }, [inputText, translatedText]);

  const clearInput = useCallback(() => {
    setInputText("");
    setTranslatedText("");
    setError(null);
  }, []);

  return {
    inputText,
    translatedText,
    isTranslating,
    fromLang,
    error,
    setInputText,
    translate,
    swapLanguages,
    clearInput,
  };
}
