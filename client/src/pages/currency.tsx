import { useState } from "react";
import { DollarSign, ChevronLeft, ArrowRightLeft, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Currency() {
  const exchangeRate = 19.5;
  const [krwAmount, setKrwAmount] = useState<string>("10000");
  const [vndAmount, setVndAmount] = useState<string>("");
  const [isKrwToVnd, setIsKrwToVnd] = useState(true);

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

  const toggleDirection = () => {
    setIsKrwToVnd(!isKrwToVnd);
  };

  const quickAmounts = [10000, 50000, 100000, 500000, 1000000];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#4CAF50] to-[#66BB6A] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
                환율 계산기
              </h1>
              <p className="text-white/90 text-sm">
                원화 ↔ 동 환율 계산
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#4CAF50]" />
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
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]">₩</span>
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
              onClick={toggleDirection}
              className="rounded-full bg-[#4CAF50]/10"
              data-testid="button-toggle"
            >
              <ArrowRightLeft className="w-5 h-5 text-[#4CAF50] rotate-90" />
            </Button>
          </div>

          <div className="p-4 bg-[#F8F9FA] dark:bg-[#353739]">
            <label className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-2 block">
              베트남 동 (VND)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]">₫</span>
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

        <div className="mb-4">
          <h3 className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-2">빠른 계산</h3>
          <div className="flex flex-wrap gap-2">
            {quickAmounts.map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                className="rounded-full border-[#4CAF50] text-[#4CAF50]"
                onClick={() => handleKrwChange(amount.toString())}
                data-testid={`button-quick-${amount}`}
              >
                {amount.toLocaleString()}원
              </Button>
            ))}
          </div>
        </div>

        <div className="bg-[#4CAF50]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">환전 팁</h3>
          <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-2">
            <li>• 공항보다 시내 환전소가 더 유리해요</li>
            <li>• 달러로 환전 후 현지에서 동으로 바꾸면 더 좋은 환율</li>
            <li>• 한시장, 골드센터 근처 환전소 추천</li>
            <li>• 큰 금액은 호텔에서 환전 가능</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
