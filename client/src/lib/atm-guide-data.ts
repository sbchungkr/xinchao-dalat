// ATM 가이드 데이터

export type FeeStatus = 'free' | 'limited' | 'paid';
export type CardNetwork = 'master' | 'unionpay' | 'visa';

export interface TravelCard {
  id: string;
  name: string;
  subName: string;
  network: CardNetwork;
  color: string;
}

export interface BankFeeRow {
  bankId: string;
  status: FeeStatus;
}

export interface AtmStep {
  step: number;
  content: string;
}

export interface BankAtmInfo {
  id: string;
  name: string;
  network: 'master' | 'unionpay';
  steps: AtmStep[];
  withdrawLimit?: string;
  atmLocation?: string;
}

export interface CardLimits {
  atm1time: string;
  atm1day: string;
  atm1month: string;
  offline1day: string;
  offline1month: string;
  chargeLimit: string;
  autoCharge: string;
}

// 10개 트래블 카드
export const TRAVEL_GUIDE_CARDS: TravelCard[] = [
  { id: 'hana-master', name: '하나 트래블로그', subName: '마스터', network: 'master', color: '#00A651' },
  { id: 'hana-union', name: '하나 트래블로그', subName: '유니온페이', network: 'unionpay', color: '#D0021B' },
  { id: 'hana-visa', name: '하나 트래블로그', subName: '비자', network: 'visa', color: '#1A1F71' },
  { id: 'dokkaebi', name: '도깨비 트래블제로', subName: '마스터', network: 'master', color: '#6B21A8' },
  { id: 'travelwallet', name: '트래블월렛', subName: '비자', network: 'visa', color: '#0066CC' },
  { id: 'shinhan', name: '신한 SOL', subName: '마스터', network: 'master', color: '#005BAC' },
  { id: 'toss', name: '토스', subName: '마스터', network: 'master', color: '#0064FF' },
  { id: 'woori', name: '우리 위비트래블', subName: '마스터', network: 'master', color: '#00A0E3' },
  { id: 'kb', name: '국민 트래블러스', subName: '마스터', network: 'master', color: '#FFB800' },
  { id: 'nonghyup', name: '농협 트래블리', subName: '마스터', network: 'master', color: '#008C45' },
];

// 카드별 한도 정보
export const CARD_LIMITS: Record<string, CardLimits> = {
  'hana-master': {
    atm1time: '$1,000', atm1day: '$6,000', atm1month: '$10,000',
    offline1day: '$5,000', offline1month: '$10,000',
    chargeLimit: '300만원', autoCharge: '0',
  },
  'hana-union': {
    atm1time: '$1,000', atm1day: '$6,000', atm1month: '$10,000',
    offline1day: '$5,000', offline1month: '$10,000',
    chargeLimit: '300만원', autoCharge: '0',
  },
  'hana-visa': {
    atm1time: '$1,000', atm1day: '$6,000', atm1month: '$10,000',
    offline1day: '$5,000', offline1month: '$10,000',
    chargeLimit: '200만원', autoCharge: '0',
  },
  'dokkaebi': {
    atm1time: '100만원', atm1day: '600만원', atm1month: '1,000만원',
    offline1day: '600만원', offline1month: '2,000만원',
    chargeLimit: '200만원', autoCharge: '0 (부분 가능)',
  },
  'travelwallet': {
    atm1time: '$400', atm1day: '$1,000', atm1month: '$2,000',
    offline1day: '$100,000', offline1month: '$100,000',
    chargeLimit: '300만원', autoCharge: '0',
  },
  'shinhan': {
    atm1time: '$10,000', atm1day: '$10,000', atm1month: '—',
    offline1day: '$6,000', offline1month: '$20,000',
    chargeLimit: '0', autoCharge: '0',
  },
  'toss': {
    atm1time: '$1,500', atm1day: '$3,000', atm1month: '—',
    offline1day: '600만원', offline1month: '2,000만원',
    chargeLimit: '일 $5,000 / 최대 $50,000', autoCharge: '0',
  },
  'woori': {
    atm1time: '500만원', atm1day: '3,000만원', atm1month: '—',
    offline1day: '600만원', offline1month: '2,000만원',
    chargeLimit: '일 1,000만원 / 최대 1억원', autoCharge: '0',
  },
  'kb': {
    atm1time: '100만원', atm1day: '600만원', atm1month: '2,000만원',
    offline1day: '600만원', offline1month: '2,000만원',
    chargeLimit: '일 $5,000 / 최대 $50,000', autoCharge: '0',
  },
  'nonghyup': {
    atm1time: '$5,000', atm1day: '$10,000', atm1month: '—',
    offline1day: '$5,000', offline1month: '$20,000',
    chargeLimit: '200만원 / 일 $5,000 / 최대 $50,000', autoCharge: '0',
  },
};

// 10개 은행 × 10개 카드 수수료 매트릭스
// 순서: hana-master, hana-union, hana-visa, dokkaebi, travelwallet, shinhan, toss, woori, kb, nonghyup
export const FEE_MATRIX: Record<string, FeeStatus[]> = {
  'vp':      ['free',    'paid',    'free',    'free',    'limited', 'limited', 'limited', 'limited', 'limited', 'limited'],
  'exim':    ['free',    'free',    'free',    'free',    'limited', 'free',    'limited', 'limited', 'limited', 'limited'],
  'viet':    ['free',    'paid',    'free',    'free',    'limited', 'free',    'limited', 'limited', 'limited', 'limited'],
  'ocb':     ['free',    'paid',    'free',    'free',    'limited', 'limited', 'limited', 'limited', 'limited', 'limited'],
  'shinhan': ['paid',    'paid',    'free',    'paid',    'limited', 'paid',    'paid',    'paid',    'paid',    'paid'],
  'ab':      ['paid',    'paid',    'free',    'paid',    'limited', 'paid',    'paid',    'paid',    'paid',    'paid'],
  'scb':     ['free',    'paid',    'free',    'free',    'limited', 'free',    'limited', 'limited', 'limited', 'limited'],
  'bidv':    ['paid',    'free',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid'],
  'vietin':  ['paid',    'free',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid'],
  'agri':    ['paid',    'free',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid',    'paid'],
};

export const CARD_ID_ORDER = ['hana-master','hana-union','hana-visa','dokkaebi','travelwallet','shinhan','toss','woori','kb','nonghyup'];

// 은행 기본 정보
export interface BankInfo {
  id: string;
  name: string;
  network: 'master' | 'unionpay';
  withdrawInfo: string;
  atmLocation: string;
}

export const BANKS: BankInfo[] = [
  { id: 'vp',      name: 'VP BANK',      network: 'master',   withdrawInfo: 'ATM 1회 500만동 / CDM 1회 2,000만동', atmLocation: '한시장 도보 10분, 올다타운 도보 10분' },
  { id: 'exim',    name: 'EXIM BANK',    network: 'master',   withdrawInfo: '1회 3백만동 연속 출금 가능',             atmLocation: 'GO마트 도보 1분' },
  { id: 'viet',    name: 'VIET BANK',    network: 'master',   withdrawInfo: '1회 3백만동 연속 출금 가능',             atmLocation: '한시장, 호이안' },
  { id: 'ocb',     name: 'OCB BANK',     network: 'master',   withdrawInfo: '1회 3백만동 연속 출금 가능',             atmLocation: '반다 호텔 도보 9분' },
  { id: 'shinhan', name: '신한 은행',     network: 'master',   withdrawInfo: '1회 2백만동 연속 출금 가능',             atmLocation: '반다 호텔, 다낭이지 / 미케비치, 한시장, 호이안' },
  { id: 'ab',      name: 'AB BANK',      network: 'master',   withdrawInfo: '1회 2백만동 연속 출금 가능',             atmLocation: '미케비치, 한시장, 호이안' },
  { id: 'scb',     name: 'SCB BANK',     network: 'master',   withdrawInfo: '1회 2백만동 연속 출금 가능',             atmLocation: '반다 호텔 도보 4분' },
  { id: 'bidv',    name: 'BIDV BANK',    network: 'unionpay', withdrawInfo: '터치식 ATM기 500만동 가능',              atmLocation: '다낭 공항 도보 1분, 한시장 도보 1분' },
  { id: 'vietin',  name: 'VIETIN BANK',  network: 'unionpay', withdrawInfo: '1회 3백만동 연속 출금 가능',             atmLocation: '다낭 공항 청사 3층, 핑크 성당 도보 3분' },
  { id: 'agri',    name: 'AGRI BANK',    network: 'unionpay', withdrawInfo: '1회 3백만동 연속 출금 가능',             atmLocation: '한시장, 호이안, 바나나 힐 인근' },
];

// Master/Visa ATM 사용 단계
export const MASTER_ATM_STEPS: Record<string, AtmStep[]> = {
  vp: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호(4자리) 입력 후 OK 누름' },
    { step: 4, content: 'Withdrawal' },
    { step: 5, content: 'Current account' },
    { step: 6, content: '금액 선택 (10만동~500만동)' },
    { step: 7, content: '영수증 OK/NO' },
    { step: 8, content: '① 카드 수령  ② 영수증 수령  ③ 현금 수령' },
  ],
  exim: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '베트남어, 영어 같이 표시됨' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: '① Current  ② Cash Withdrawal' },
    { step: 5, content: '영수증 YES/NO' },
    { step: 6, content: '금액 선택 (10만동~200만동)' },
    { step: 7, content: '—' },
    { step: 8, content: '⚠️ 연속 출금시 NO → 카드 회수 후 재수수료 발생' },
  ],
  viet: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호(4자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: 'Cash Withdrawal' },
    { step: 5, content: 'Saving account' },
    { step: 6, content: '금액 선택 (5만동~300만동)' },
    { step: 7, content: '영수증 YES/NO' },
    { step: 8, content: '① 카드 수령  ② 현금 수령  ③ 영수증 수령' },
  ],
  ocb: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: 'Cash Withdrawal' },
    { step: 5, content: 'Saving account' },
    { step: 6, content: '금액 선택 (10만동~300만동)' },
    { step: 7, content: '영수증 YES/NO' },
    { step: 8, content: '① 현금 수령  ② 영수증 수령 / NO 선택하면 카드수령' },
  ],
  shinhan: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '자동화코너 이용시 한국어' },
    { step: 3, content: '자동화코너 이용시 주의사항 확인 버튼 누름' },
    { step: 4, content: '① 출금 버튼 누름  ② 예/아니오  ③ 예금 출금 버튼 누름' },
    { step: 5, content: '비밀번호+00(6자리) 입력 후 (+업다운화면 숫자 누름) / 최대 300만동' },
    { step: 6, content: '금액 선택 (1만원~50만원, 입다운화면 환율표시 화면 자체 숫자 입력 가능)' },
    { step: 7, content: '① 금액 확인 화면에서 YES 누름  ② 예수 화면 다시 한번 YES 누름  ③ 예금 출금 버튼 누름' },
    { step: 8, content: '① 카드 수령  ② 영수증 수령  ③ 현금 수령' },
  ],
  ab: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: '① Cash Withdrawal  ② Saving account' },
    { step: 5, content: '금액 선택 (10만동~200만동)' },
    { step: 6, content: '영수증 YES/NO' },
    { step: 7, content: '—' },
    { step: 8, content: '① 현금 수령  ② 영수증 수령 / NO 선택하면 카드수령' },
  ],
  scb: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 자동 진행' },
    { step: 4, content: '① Cash Withdrawal' },
    { step: 5, content: '금액 선택 (10만동~200만동)' },
    { step: 6, content: '영수증 YES/NO' },
    { step: 7, content: '—' },
    { step: 8, content: '① 현금 수령  ② 영수증 수령 / NO 선택하면 카드수령 / 연속 출금 가능시 YES/NO' },
  ],
};

// UnionPay ATM 사용 단계
export const UNIONPAY_ATM_STEPS: Record<string, AtmStep[]> = {
  bidv: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → 한국어' },
    { step: 3, content: '다음 선택 (카드 불법 복제 주의 내용)' },
    { step: 4, content: '비밀번호(4자리) 입력 후 녹색 ENTER 누름' },
    { step: 5, content: '① Enter 누름(수수료 안내)  ② 현금 인출  ③ 기본 계정' },
    { step: 6, content: '금액 선택 (10만동~300만동, 기타 버튼 3,000,000동 가능, 터치식 ATM기 500만동 가능)' },
    { step: 7, content: '영수증 예/아니오' },
    { step: 8, content: '① 카드 수령  ② 현금 수령' },
  ],
  vietin: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 English, 한국어, 기타 (기기마다 다름)' },
    { step: 3, content: '비밀번호+00(6자리) 녹색 NEXT/ENTER 누름 (버튼&터치식 기기마다 다름)' },
    { step: 4, content: '① Cash Withdrawal(인출)  ② Checking(예금)' },
    { step: 5, content: '금액 선택 (20만동~200만동, 기타 버튼 3,000,000동 가능)' },
    { step: 6, content: '영수증 YES/NEXT/CANCEL 또는 YES/NO 또는 예/아니오' },
    { step: 7, content: '① 현금 수령  ② 영수증 수령' },
    { step: 8, content: '연속 출금시 Continue/Exit YES/NO, 계속하려면/취소 YES/NO 선택 후 카드 수령' },
  ],
  exim: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '베트남어, 영어 같이 표시됨' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: '① Current  ② Cash Withdrawal' },
    { step: 5, content: '영수증 YES/NO' },
    { step: 6, content: '금액 선택 (10만동~300만동, 기타 버튼 3,000,000동 가능)' },
    { step: 7, content: '① 영수증 수령  ② 현금 수령' },
    { step: 8, content: 'NO 선택하면 카드수령' },
  ],
  agri: [
    { step: 0, content: '카드삽입전 화면 버튼 조작 금지' },
    { step: 1, content: '카드 삽입' },
    { step: 2, content: '언어 선택 → English' },
    { step: 3, content: '비밀번호+00(6자리) 입력 후 녹색 ENTER 누름' },
    { step: 4, content: 'Cash Withdrawal' },
    { step: 5, content: 'Default account' },
    { step: 6, content: '금액 선택 (10만동~300만동, 케레페 3,000,000동, 수동 입력 가능시 YES 선택)' },
    { step: 7, content: '영수증 YES/NO' },
    { step: 8, content: '① 카드 수령  ② 현금 수령  ③ 영수증 수령' },
  ],
};

// 참고사항
export const ATM_NOTES = [
  'O: 수수료 무료&제한, X: 수수료 있음 / 연속 출금이란? 카드를 안 뽑고 계속 사용 가능 / 카드별 ATM기 1회 한도는 위 표에서 확인 후 계속 이용 가능합니다.',
  '하나카드는 ATM기 월 700달러 이상 출금시 수수료(인출 금액의 1% + 3달러) 발생 / 트래블월렛은 ATM 월 10회 무료 사용 후 11회부터 수수료(인출 금액의 1% + 3달러) 발생',
  '트래블월렛은 ATM기 월 10회까지 무료',
  '트래블리카드는 ATM기 월 500달러 이상 금액 출금시 증금액에 2% 수수료 발생',
];
