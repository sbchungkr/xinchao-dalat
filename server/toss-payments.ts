import crypto from "crypto";

const isProduction = process.env.NODE_ENV === "production";
// API 개별 연동 테스트 키 (결제위젯 키가 아닌 Payment SDK 전용 키)
const TEST_SECRET_KEY = "test_sk_zXLkKEypNArWmo50nX3lmeaxYG5R";
const TEST_CLIENT_KEY = "test_ck_D5GePWvyJnrK0W0k6q8gLzN97Eoq";

const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY || (isProduction ? "" : TEST_SECRET_KEY);
const TOSS_CLIENT_KEY = process.env.TOSS_CLIENT_KEY || (isProduction ? "" : TEST_CLIENT_KEY);
const TOSS_API_URL = "https://api.tosspayments.com";

if (isProduction && (!process.env.TOSS_SECRET_KEY || !process.env.TOSS_CLIENT_KEY)) {
  console.warn("[TOSS PAYMENTS] Production environment detected but TOSS_SECRET_KEY or TOSS_CLIENT_KEY not set. Payments will fail.");
}

export interface TossPaymentConfirmRequest {
  paymentKey: string;
  orderId: string;
  amount: number;
}

export interface TossPaymentResponse {
  paymentKey: string;
  orderId: string;
  orderName: string;
  status: string;
  requestedAt: string;
  approvedAt: string;
  method: string;
  totalAmount: number;
  balanceAmount: number;
  suppliedAmount: number;
  vat: number;
  useEscrow: boolean;
  type: string;
  card?: {
    company: string;
    number: string;
    installmentPlanMonths: number;
    isInterestFree: boolean;
    approveNo: string;
    useCardPoint: boolean;
    cardType: string;
    ownerType: string;
    acquireStatus: string;
    receiptUrl: string;
  };
  easyPay?: {
    provider: string;
    amount: number;
    discountAmount: number;
  };
  receipt?: {
    url: string;
  };
  country: string;
  failure?: {
    code: string;
    message: string;
  };
}

export interface TossPaymentCancelRequest {
  cancelReason: string;
  cancelAmount?: number;
}

function getAuthHeader(): string {
  const encodedKey = Buffer.from(`${TOSS_SECRET_KEY}:`).toString("base64");
  return `Basic ${encodedKey}`;
}

export async function confirmPayment(
  request: TossPaymentConfirmRequest
): Promise<TossPaymentResponse> {
  const response = await fetch(`${TOSS_API_URL}/v1/payments/confirm`, {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "결제 승인에 실패했습니다.");
  }

  return data as TossPaymentResponse;
}

export async function cancelPayment(
  paymentKey: string,
  request: TossPaymentCancelRequest
): Promise<TossPaymentResponse> {
  const response = await fetch(`${TOSS_API_URL}/v1/payments/${paymentKey}/cancel`, {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "결제 취소에 실패했습니다.");
  }

  return data as TossPaymentResponse;
}

export async function getPaymentByPaymentKey(
  paymentKey: string
): Promise<TossPaymentResponse> {
  const response = await fetch(`${TOSS_API_URL}/v1/payments/${paymentKey}`, {
    method: "GET",
    headers: {
      Authorization: getAuthHeader(),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "결제 정보 조회에 실패했습니다.");
  }

  return data as TossPaymentResponse;
}

export async function getPaymentByOrderId(
  orderId: string
): Promise<TossPaymentResponse> {
  const response = await fetch(`${TOSS_API_URL}/v1/payments/orders/${orderId}`, {
    method: "GET",
    headers: {
      Authorization: getAuthHeader(),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "결제 정보 조회에 실패했습니다.");
  }

  return data as TossPaymentResponse;
}

export function generateOrderId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = crypto.randomBytes(8).toString("hex");
  return `ORDER-${timestamp}-${randomPart}`.toUpperCase();
}

export function getClientKey(): string {
  return TOSS_CLIENT_KEY;
}

export function isTestMode(): boolean {
  return TOSS_SECRET_KEY.startsWith("test_");
}

export const TossPaymentStatus = {
  READY: "READY",
  IN_PROGRESS: "IN_PROGRESS",
  WAITING_FOR_DEPOSIT: "WAITING_FOR_DEPOSIT",
  DONE: "DONE",
  CANCELED: "CANCELED",
  PARTIAL_CANCELED: "PARTIAL_CANCELED",
  ABORTED: "ABORTED",
  EXPIRED: "EXPIRED",
} as const;

export type TossPaymentStatusType = typeof TossPaymentStatus[keyof typeof TossPaymentStatus];
