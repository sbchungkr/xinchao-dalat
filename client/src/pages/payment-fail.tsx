import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentFailPage() {
  const [, setLocation] = useLocation();
  const [errorCode, setErrorCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setErrorCode(params.get("code") || "UNKNOWN");
    setErrorMessage(params.get("message") || "결제에 실패했습니다.");
  }, []);

  const getErrorDescription = (code: string) => {
    const errorDescriptions: Record<string, string> = {
      PAY_PROCESS_CANCELED: "결제가 취소되었습니다.",
      PAY_PROCESS_ABORTED: "결제가 중단되었습니다.",
      REJECT_CARD_COMPANY: "카드사에서 결제를 거부했습니다.",
      EXCEED_MAX_PAYMENT_AMOUNT: "최대 결제 금액을 초과했습니다.",
      INVALID_CARD_NUMBER: "카드 번호가 올바르지 않습니다.",
      INVALID_CARD_EXPIRATION: "카드 유효기간이 올바르지 않습니다.",
      INVALID_CARD_INSTALLMENT: "할부 개월 수가 올바르지 않습니다.",
      NOT_SUPPORTED_CARD: "지원하지 않는 카드입니다.",
      UNKNOWN: "알 수 없는 오류가 발생했습니다.",
    };
    return errorDescriptions[code] || errorMessage;
  };

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <XCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
          <CardTitle className="text-2xl">결제 실패</CardTitle>
          <CardDescription>{getErrorDescription(errorCode)}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/50 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground">오류 코드</p>
            <p className="font-mono text-sm">{errorCode}</p>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button className="w-full" onClick={() => setLocation("/payment")} data-testid="button-retry">
            다시 결제하기
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setLocation("/")} data-testid="button-home">
            홈으로 돌아가기
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
