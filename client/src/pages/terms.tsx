import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Terms() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A]">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#2A2C2E]/80 backdrop-blur-xl border-b border-[#E0E0E0]/50 dark:border-[#404244]/50">
        <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
          <button
            onClick={() => setLocation("/login")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-[#1A1A1A] dark:text-[#ECEDEE]" />
          </button>
          <h1 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
            이용약관
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-6 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4">
            XinChao DaNang 서비스 이용약관
          </h2>
          
          <div className="space-y-6 text-sm text-[#666666] dark:text-[#BBBBBB]">
            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제1조 (목적)</h3>
              <p>
                이 약관은 XinChao DaNang(이하 "회사")이 제공하는 다낭 여행 정보 서비스(이하 "서비스")의 
                이용과 관련하여 회사와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제2조 (정의)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>"서비스"란 회사가 제공하는 다낭 여행 정보, 업소 정보, 쿠폰, 커뮤니티 등 관련 서비스를 의미합니다.</li>
                <li>"이용자"란 이 약관에 따라 회사가 제공하는 서비스를 이용하는 회원 및 비회원을 말합니다.</li>
                <li>"회원"이란 회사에 개인정보를 제공하여 회원등록을 한 자로서 서비스를 이용하는 자를 말합니다.</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제3조 (서비스 이용)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>서비스는 연중무휴, 1일 24시간 제공함을 원칙으로 합니다.</li>
                <li>회사는 서비스 개선을 위해 사전 공지 후 서비스를 일시 중단할 수 있습니다.</li>
                <li>이용자는 서비스를 개인적 용도로만 사용해야 하며, 상업적 목적으로 사용할 수 없습니다.</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제4조 (회원가입)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>이용자는 회사가 정한 양식에 따라 회원정보를 기입한 후 약관에 동의함으로써 회원가입을 신청합니다.</li>
                <li>회사는 다음에 해당하는 경우 회원가입을 거절할 수 있습니다:
                  <ul className="list-circle pl-5 mt-1">
                    <li>실명이 아니거나 타인의 명의를 이용한 경우</li>
                    <li>허위 정보를 기재하거나 필수 정보를 기재하지 않은 경우</li>
                    <li>기타 회사가 정한 이용신청 요건을 충족하지 못하는 경우</li>
                  </ul>
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제5조 (회원 탈퇴 및 자격 상실)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>회원은 언제든지 서비스 내에서 탈퇴를 요청할 수 있으며, 회사는 즉시 처리합니다.</li>
                <li>회사는 다음에 해당하는 회원에 대해 사전 통보 없이 자격을 제한하거나 정지시킬 수 있습니다:
                  <ul className="list-circle pl-5 mt-1">
                    <li>가입 신청 시 허위 내용을 등록한 경우</li>
                    <li>다른 이용자의 서비스 이용을 방해하는 경우</li>
                    <li>법령 또는 약관을 위반하는 경우</li>
                  </ul>
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제6조 (면책조항)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>회사는 천재지변, 전쟁, 기간통신사업자의 서비스 중지 등 불가항력으로 서비스를 제공할 수 없는 경우 책임이 면제됩니다.</li>
                <li>회사는 이용자의 귀책사유로 인한 서비스 이용 장애에 대해 책임지지 않습니다.</li>
                <li>회사는 이용자가 서비스에 게재한 정보, 자료, 사실의 신뢰도, 정확성 등에 대해 책임지지 않습니다.</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제7조 (분쟁해결)</h3>
              <p>
                서비스 이용으로 발생한 분쟁에 대해 소송이 제기되는 경우 회사의 본사 소재지를 관할하는 법원을 
                관할법원으로 합니다.
              </p>
            </section>

            <section className="pt-4 border-t border-[#E0E0E0] dark:border-[#404244]">
              <p className="text-xs text-[#999999] dark:text-[#777777]">
                시행일: 2025년 1월 1일
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
