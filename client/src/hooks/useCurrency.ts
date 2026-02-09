import { useState, useEffect, useCallback } from 'react';
import {
  ExchangeRates,
  RateDisplay,
  CurrencyAmounts,
  DEFAULT_EXCHANGE_RATES,
  EXCHANGE_RATE_API,
} from '@/lib/currency-data';

interface UseCurrencyReturn {
  exchangeRates: ExchangeRates;
  rateDisplay: RateDisplay;
  rawAmounts: CurrencyAmounts;
  displayAmounts: { usd: string; krw: string; vnd: string };
  focusedField: "usd" | "krw" | "vnd" | null;
  loading: boolean;
  lastUpdated: string;
  error: string | null;
  handleChangeText: (inputType: "usd" | "krw" | "vnd", value: string) => void;
  handleFocus: (type: "usd" | "krw" | "vnd") => void;
  handleBlur: () => void;
  getDisplayValue: (type: "usd" | "krw" | "vnd") => string;
  refetch: () => Promise<void>;
}

export function useCurrency(): UseCurrencyReturn {
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(DEFAULT_EXCHANGE_RATES);
  const [rateDisplay, setRateDisplay] = useState<RateDisplay>({
    krwPerUsd: 1475,
    vndPerKrw: 17.83,
    vndPerUsd: 26300,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const [rawAmounts, setRawAmounts] = useState<CurrencyAmounts>({
    usd: 100,
    krw: 147500,
    vnd: 2630000,
  });

  const [displayAmounts, setDisplayAmounts] = useState({
    usd: "100",
    krw: "147500",
    vnd: "2630000",
  });

  const [focusedField, setFocusedField] = useState<"usd" | "krw" | "vnd" | null>(null);

  const fetchExchangeRates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(EXCHANGE_RATE_API);
      if (!response.ok) {
        throw new Error("환율 데이터 조회 실패");
      }

      const data = await response.json();
      const krwRate = data.usd.krw;
      const vndRate = data.usd.vnd;
      const vndPerKrw = vndRate / krwRate;

      const newRates: ExchangeRates = {
        KRW_USD: 1 / krwRate,
        KRW_VND: vndPerKrw,
        USD_VND: vndRate,
      };

      setExchangeRates(newRates);
      setRateDisplay({
        krwPerUsd: Math.round(krwRate),
        vndPerKrw: Math.round(vndPerKrw * 100) / 100,
        vndPerUsd: Math.round(vndRate),
      });

      const now = new Date();
      setLastUpdated(
        now.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
      );

      setRawAmounts(prev => ({
        usd: prev.usd,
        krw: Math.round(prev.usd / newRates.KRW_USD),
        vnd: Math.round(prev.usd * newRates.USD_VND),
      }));
    } catch (err) {
      console.error("환율 데이터 조회 실패:", err);
      setError(err instanceof Error ? err.message : "환율 데이터 조회에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExchangeRates();
  }, [fetchExchangeRates]);

  const formatCurrency = (amount: number, type: "usd" | "krw" | "vnd"): string => {
    if (type === "usd") {
      return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } else if (type === "krw") {
      return Math.round(amount).toLocaleString("ko-KR");
    } else {
      return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
  };

  const getDisplayValue = useCallback((type: "usd" | "krw" | "vnd"): string => {
    if (focusedField === type) {
      return displayAmounts[type];
    }
    return formatCurrency(rawAmounts[type], type);
  }, [focusedField, displayAmounts, rawAmounts]);

  const handleChangeText = useCallback((inputType: "usd" | "krw" | "vnd", value: string) => {
    const allowMultiply = value.includes("*");
    const cleanValue = allowMultiply
      ? value.replace(/[^0-9.*]/g, "")
      : value.replace(/[^0-9.]/g, "");

    let numValue: number;
    if (allowMultiply && cleanValue.includes("*")) {
      const parts = cleanValue.split("*").map(p => parseFloat(p.trim()));
      numValue = parts.every(p => !isNaN(p)) ? parts.reduce((a, b) => a * b, 1) : (parseFloat(parts[0]?.toString() || "0") || 0);
    } else {
      numValue = parseFloat(cleanValue) || 0;
    }

    setDisplayAmounts(prev => ({ ...prev, [inputType]: cleanValue }));

    if (inputType === "usd") {
      setRawAmounts({
        usd: numValue,
        krw: Math.round(numValue / exchangeRates.KRW_USD),
        vnd: Math.round(numValue * exchangeRates.USD_VND),
      });
    } else if (inputType === "krw") {
      setRawAmounts({
        usd: numValue * exchangeRates.KRW_USD,
        krw: numValue,
        vnd: Math.round(numValue * exchangeRates.KRW_VND),
      });
    } else if (inputType === "vnd") {
      setRawAmounts({
        usd: numValue / exchangeRates.USD_VND,
        krw: Math.round(numValue / exchangeRates.KRW_VND),
        vnd: numValue,
      });
    }
  }, [exchangeRates]);

  const handleFocus = useCallback((type: "usd" | "krw" | "vnd") => {
    setFocusedField(type);
    setDisplayAmounts(prev => ({ ...prev, [type]: rawAmounts[type].toString() }));
  }, [rawAmounts]);

  const handleBlur = useCallback(() => {
    setFocusedField(null);
  }, []);

  return {
    exchangeRates,
    rateDisplay,
    rawAmounts,
    displayAmounts,
    focusedField,
    loading,
    lastUpdated,
    error,
    handleChangeText,
    handleFocus,
    handleBlur,
    getDisplayValue,
    refetch: fetchExchangeRates,
  };
}
