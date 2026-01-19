import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Privacy() {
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
            개인정보처리방침
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="px-4 py-6 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-4">
            XinChao DaNang 개인정보처리방침
          </h2>
          
          <div className="space-y-6 text-sm text-[#666666] dark:text-[#BBBBBB]">
            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제1조 (개인정보 수집 항목)</h3>
              <p className="mb-2">
                회사는 서비스 제공을 위해 다음과 같은 개인정보를 수집합니다:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>필수 항목: 이메일 주소</li>
                <li>선택 항목: 닉네임, 프로필 사진</li>
                <li>소셜 로그인 시: 소셜 계정 ID, 이름, 프로필 이미지</li>
                <li>자동 수집 항목: 접속 IP, 브라우저 종류, 접속 일시</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제2조 (개인정보 수집 목적)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>회원 식별 및 가입 의사 확인</li>
                <li>서비스 제공 및 이용에 관한 계약 이행</li>
                <li>고객 문의 및 불만 처리</li>
                <li>서비스 개선 및 신규 서비스 개발</li>
                <li>마케팅 및 광고에 활용 (동의 시)</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제3조 (개인정보 보유 및 이용기간)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>회원 탈퇴 시까지 보유하며, 탈퇴 시 즉시 파기합니다.</li>
                <li>단, 관계법령에 의해 보존할 필요가 있는 경우 해당 기간 동안 보관합니다:
                  <ul className="list-circle pl-5 mt-1">
                    <li>계약 또는 청약철회 등에 관한 기록: 5년</li>
                    <li>대금결제 및 재화 등의 공급에 관한 기록: 5년</li>
                    <li>소비자 불만 또는 분쟁처리에 관한 기록: 3년</li>
                    <li>접속에 관한 기록: 3개월</li>
                  </ul>
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제4조 (개인정보의 제3자 제공)</h3>
              <p>
                회사는 이용자의 개인정보를 원칙적으로 외부에 제공하지 않습니다. 
                다만, 다음의 경우에는 예외로 합니다:
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-2">
                <li>이용자가 사전에 동의한 경우</li>
                <li>법령의 규정에 의거하거나, 수사 목적으로 법령에 정해진 절차와 방법에 따라 수사기관의 요구가 있는 경우</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제5조 (개인정보 파기절차 및 방법)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>파기절차: 보유기간이 경과하거나 수집 목적이 달성된 개인정보는 즉시 파기합니다.</li>
                <li>파기방법: 
                  <ul className="list-circle pl-5 mt-1">
                    <li>전자적 파일: 기술적 방법을 사용하여 복구 불가능하도록 영구 삭제</li>
                    <li>종이 문서: 분쇄기로 분쇄하거나 소각</li>
                  </ul>
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제6조 (이용자의 권리와 행사방법)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>이용자는 언제든지 자신의 개인정보를 조회하거나 수정할 수 있습니다.</li>
                <li>이용자는 언제든지 개인정보 수집 및 이용 동의를 철회할 수 있습니다.</li>
                <li>이용자는 개인정보 처리에 관한 열람, 정정, 삭제, 처리정지 요구를 할 수 있습니다.</li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제7조 (개인정보 보호책임자)</h3>
              <p>
                회사는 개인정보 처리에 관한 업무를 총괄하여 책임지고, 
                개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위해 
                아래와 같이 개인정보 보호책임자를 지정하고 있습니다:
              </p>
              <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl p-3 mt-2">
                <p>담당부서: 고객지원팀</p>
                <p>이메일: support@xinchao.co.kr</p>
              </div>
            </section>

            <section>
              <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">제8조 (쿠키의 사용)</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>회사는 이용자에게 개별적인 맞춤서비스를 제공하기 위해 쿠키(Cookie)를 사용합니다.</li>
                <li>이용자는 웹 브라우저 설정을 통해 쿠키 사용을 거부할 수 있습니다.</li>
                <li>쿠키 저장을 거부할 경우 일부 서비스 이용에 어려움이 있을 수 있습니다.</li>
              </ul>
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
