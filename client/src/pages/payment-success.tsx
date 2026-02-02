import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, Receipt, ExternalLink, ArrowRight, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

export default function PaymentSuccessPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [paymentResult, setPaymentResult] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const confirmMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/payments/confirm", data);
      return response.json();
    },
    onSuccess: (data) => {
      setPaymentResult(data);
      setStatus("success");
    },
    onError: (error: any) => {
      setErrorMessage(error.message || "결제 승인에 실패했습니다.");
      setStatus("error");
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentKey = params.get("paymentKey");
    const orderId = params.get("orderId");

    if (!paymentKey || !orderId) {
      setErrorMessage("결제 정보가 올바르지 않습니다.");
      setStatus("error");
      return;
    }

    confirmMutation.mutate({
      paymentKey,
      orderId,
    });
  }, []);

  if (status === "loading") {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Loader2 className="w-16 h-16 mx-auto animate-spin text-primary mb-4" />
            <CardTitle>결제 처리 중</CardTitle>
            <CardDescription>잠시만 기다려주세요...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
            <CardTitle>결제 오류</CardTitle>
            <CardDescription>{errorMessage}</CardDescription>
          </CardHeader>
          <CardFooter className="justify-center gap-2">
            <Button variant="outline" onClick={() => setLocation("/payment")} data-testid="button-retry">
              다시 시도
            </Button>
            <Button onClick={() => setLocation("/")} data-testid="button-home">
              홈으로
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
          <CardTitle className="text-2xl">결제 완료</CardTitle>
          <CardDescription>결제가 성공적으로 완료되었습니다</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">주문번호</span>
              <span className="font-mono">{paymentResult?.payment?.providerOrderId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">결제금액</span>
              <span className="font-semibold">{paymentResult?.payment?.amount?.toLocaleString()}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">결제일시</span>
              <span>{new Date(paymentResult?.payment?.paidAt).toLocaleString("ko-KR")}</span>
            </div>
            {paymentResult?.adPurchase && (
              <>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">광고 유형</span>
                    <span>{paymentResult.adPurchase.adType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">광고 기간</span>
                    <span>{paymentResult.adPurchase.duration}일</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">시작일</span>
                    <span>{new Date(paymentResult.adPurchase.startDate).toLocaleDateString("ko-KR")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">종료일</span>
                    <span>{new Date(paymentResult.adPurchase.endDate).toLocaleDateString("ko-KR")}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {paymentResult?.receipt && (
            <a 
              href={paymentResult.receipt} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
              data-testid="link-receipt"
            >
              <Receipt className="w-4 h-4" />
              영수증 보기
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </CardContent>
        <CardFooter className="flex-col gap-2">
          {paymentResult?.adPurchase && (
            <Button className="w-full" onClick={() => setLocation("/my-business")} data-testid="button-my-business">
              내 광고 관리
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
          <Button variant="outline" className="w-full" onClick={() => setLocation("/")} data-testid="button-home">
            홈으로 돌아가기
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
