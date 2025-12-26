import { useState } from "react";
import { CreditCard, ArrowRightLeft, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Currency() {
  const { primaryColor } = useTheme();
  const exchangeRate = 19.5;
  const [krwAmount, setKrwAmount] = useState<string>("10000");
  const [vndAmount, setVndAmount] = useState<string>("");

  const handleKrwChange = (value: string) => {
    const numValue = value.replace(/[^0-9]/g, "");
    setKrwAmount(numValue);
    if (numValue) {
      const vnd = Math.round(parseFloat(numValue) * exchangeRate);
      setVndAmount(vnd.toLocaleString());
    } else {
      setVndAmount("");
    }
  };

  const handleVndChange = (value: string) => {
    const numValue = value.replace(/[^0-9]/g, "");
    setVndAmount(numValue);
    if (numValue) {
      const krw = Math.round(parseFloat(numValue) / exchangeRate);
      setKrwAmount(krw.toLocaleString());
    } else {
      setKrwAmount("");
    }
  };

  const quickAmounts = [10000, 50000, 100000, 500000, 1000000];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="환율/환전/ATM"
        subtitle="원화 ↔ 동 환율 계산"
        icon={CreditCard}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" style={{ color: primaryColor }} />
              <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">실시간 환율</span>
            </div>
            <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
              1원 = {exchangeRate}동
            </span>
          </div>
          <p className="text-xs text-[#999999]">
            * 실제 환전 시 환율은 다를 수 있습니다
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden mb-4">
          <div className="p-4">
            <label className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-2 block">
              한국 원화 (KRW)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]">W</span>
              <Input
                type="text"
                value={krwAmount}
                onChange={(e) => handleKrwChange(e.target.value)}
                className="pl-8 pr-4 h-12 text-lg font-semibold border-[#E0E0E0] dark:border-[#404244]"
                placeholder="금액 입력"
                data-testid="input-krw"
              />
            </div>
          </div>

          <div className="flex justify-center py-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              style={{ backgroundColor: `${primaryColor}20` }}
              data-testid="button-toggle"
            >
              <ArrowRightLeft className="w-5 h-5 rotate-90" style={{ color: primaryColor }} />
            </Button>
          </div>

          <div className="p-4 bg-[#F8F9FA] dark:bg-[#353739]">
            <label className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-2 block">
              베트남 동 (VND)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]">d</span>
              <Input
                type="text"
                value={vndAmount || (krwAmount ? Math.round(parseFloat(krwAmount.replace(/,/g, "")) * exchangeRate).toLocaleString() : "")}
                onChange={(e) => handleVndChange(e.target.value)}
                className="pl-8 pr-4 h-12 text-lg font-semibold border-[#E0E0E0] dark:border-[#404244] bg-white dark:bg-[#2A2C2E]"
                placeholder="금액 입력"
                data-testid="input-vnd"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h3 className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-3">빠른 환전</h3>
          <div className="flex flex-wrap gap-2">
            {quickAmounts.map((amount) => (
              <button
                key={amount}
                onClick={() => handleKrwChange(amount.toString())}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ 
                  backgroundColor: `${primaryColor}15`,
                  color: primaryColor
                }}
                data-testid={`quick-${amount}`}
              >
                {amount.toLocaleString()}원
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">환전 팁</h3>
          <ul className="space-y-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
            <li className="flex items-start gap-2">
              <span style={{ color: primaryColor }}>•</span>
              <span>다낭 공항 환전소보다 시내 환전소가 환율이 좋습니다</span>
            </li>
            <li className="flex items-start gap-2">
              <span style={{ color: primaryColor }}>•</span>
              <span>달러로 환전 후 현지에서 동으로 재환전하는 것을 추천</span>
            </li>
            <li className="flex items-start gap-2">
              <span style={{ color: primaryColor }}>•</span>
              <span>ATM 출금 시 현지 통화(VND) 선택 권장</span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
