import { QuicksandGowunDodum } from "./QuicksandGowunDodum";
import { ComfortaaJua } from "./ComfortaaJua";
import { PoppinsNotoSans } from "./PoppinsNotoSans";
import { NunitoBlackHan } from "./NunitoBlackHan";
import { PacificoGaegu } from "./PacificoGaegu";

export function AllFiveCompare() {
  const items = [
    { Comp: QuicksandGowunDodum, key: "1", label: "1. Quicksand + Gowun Dodum" },
    { Comp: ComfortaaJua, key: "2", label: "2. Comfortaa + Jua" },
    { Comp: PoppinsNotoSans, key: "3", label: "3. Poppins + Noto Sans KR" },
    { Comp: NunitoBlackHan, key: "4", label: "4. Nunito + Black Han Sans" },
    { Comp: PacificoGaegu, key: "5", label: "5. Pacifico + Gaegu" },
  ];
  return (
    <div className="min-h-screen bg-white p-6">
      <h1 className="text-2xl font-bold text-center mb-6">
        헤더 폰트 5종 비교 (5초마다 회전)
      </h1>
      <div className="flex flex-col gap-5 max-w-[680px] mx-auto">
        {items.map(({ Comp, key, label }) => (
          <div key={key} className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-2 bg-gray-50 border-b border-gray-100 text-sm font-semibold text-gray-700">
              {label}
            </div>
            <div className="h-[320px]">
              <Comp />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
