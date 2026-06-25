import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X, MapPin, Calendar, RotateCcw, ChevronRight, Loader2 } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  response?: AiResponse;
}

interface AiBusiness {
  id: string;
  name: string;
  categoryId: string;
  mainImage: string | null;
  address: string | null;
  shortId: number | null;
  businessOrigin: string;
}

interface AiResponse {
  type: "chat" | "recommend" | "itinerary" | "navigate";
  message: string;
  businesses?: AiBusiness[];
  categoryId?: string;
  origin?: string;
  nights?: number;
  days?: number;
  itinerarySuggestions?: string[];
  navigateUrl?: string;
}

const SUGGEST_CHIPS = [
  "안트엉 마사지 추천해줘 💆",
  "2박3일 커플 일정 짜줘 📅",
  "점심메뉴 추천해줘 🍽️",
  "달랏 필수 관광지는? 🗺️",
];

export function AiChatWidget() {
  const { primaryColor } = useTheme();
  const [, setLocation] = useLocation();

  // ─── 풀스크린 모달 상태 ───
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ─── 인라인 검색창 상태 ───
  const [inlineInput, setInlineInput] = useState("");
  const [inlineLoading, setInlineLoading] = useState(false);
  const [inlineResult, setInlineResult] = useState<AiResponse | null>(null);
  const [inlineQuery, setInlineQuery] = useState("");
  const inlineInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  // ─── 모달 내 메시지 전송 ───
  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: AiResponse = await res.json();
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: data.message, response: data },
      ]);
    } catch (err) {
      console.error("AI chat error:", err);
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "죄송해요, 잠시 후 다시 시도해주세요. 🙏" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── 인라인 전송: 모달 없이 API 직접 호출 ───
  const handleInlineSubmit = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || inlineLoading) return;

    setInlineInput("");
    setInlineResult(null);
    setInlineQuery(trimmed);
    setInlineLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: trimmed }],
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: AiResponse = await res.json();

      if (data.type === "recommend" && (data.businesses?.length ?? 0) > 0) {
        // recommend 타입 + 업소 있음 → 인라인으로 카드 표시
        setInlineResult(data);
      } else {
        // 다른 타입 → 모달 열고 결과 표시
        const userMsg: ChatMessage = { role: "user", content: trimmed };
        const assistantMsg: ChatMessage = { role: "assistant", content: data.message, response: data };
        setMessages([userMsg, assistantMsg]);
        setIsOpen(true);
      }
    } catch (err) {
      console.error("Inline AI error:", err);
      setInlineResult({ type: "chat", message: "죄송해요, 잠시 후 다시 시도해주세요. 🙏" });
    } finally {
      setInlineLoading(false);
    }
  };

  // 칩 클릭 → 인라인 전송
  const handleChipClick = (chip: string) => {
    handleInlineSubmit(chip);
  };

  // 모달 열고 현재 인라인 대화 이어가기
  const openModalWithContext = () => {
    if (inlineQuery && inlineResult) {
      const userMsg: ChatMessage = { role: "user", content: inlineQuery };
      const assistantMsg: ChatMessage = { role: "assistant", content: inlineResult.message, response: inlineResult };
      setMessages([userMsg, assistantMsg]);
    }
    setIsOpen(true);
  };

  const handleKeyDownInline = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleInlineSubmit(inlineInput);
    }
  };

  const handleKeyDownModal = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleNavigate = (url: string, categoryId?: string) => {
    setIsOpen(false);
    if (categoryId) {
      sessionStorage.setItem("ai_expand_category", categoryId);
    }
    setLocation(url || "/places");
  };

  const displayedBusinesses = inlineResult?.businesses?.slice(0, 3) ?? [];

  return (
    <>
      {/* ─── 홈 인라인 위젯 ─── */}
      <div
        className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-sm overflow-hidden"
        style={{ border: `1px solid ${primaryColor}30` }}
      >
        {/* 헤더 */}
        <div
          className="flex items-center gap-2 px-3 py-2"
          style={{ backgroundColor: `${primaryColor}12` }}
        >
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-bold" style={{ color: primaryColor }}>
            AI 여행 도우미
          </span>
          <span className="text-[11px] text-[#999] dark:text-[#666]">· 업소추천 · 일정생성 · 여행정보</span>
        </div>

        {/* 입력창 */}
        <div className="flex items-center gap-2 px-3 py-2.5">
          <input
            ref={inlineInputRef}
            value={inlineInput}
            onChange={e => setInlineInput(e.target.value)}
            onKeyDown={handleKeyDownInline}
            placeholder="달랏 여행에 대해 뭐든 물어보세요..."
            className="flex-1 bg-[#F5F5F5] dark:bg-[#1A1A1A] rounded-xl px-3 py-2 text-sm text-[#1A1A1A] dark:text-[#ECEDEE] placeholder-[#BBB] dark:placeholder-[#555] focus:outline-none"
            disabled={inlineLoading}
            data-testid="input-ai-inline"
          />
          <button
            onClick={() => handleInlineSubmit(inlineInput)}
            disabled={!inlineInput.trim() || inlineLoading}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all active:scale-90 disabled:opacity-35"
            style={{ backgroundColor: primaryColor }}
            data-testid="button-ai-inline-send"
          >
            {inlineLoading
              ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
              : <Send className="w-3.5 h-3.5 text-white" />
            }
          </button>
        </div>

        {/* 예제 칩 (결과 없을 때만) */}
        {!inlineResult && !inlineLoading && (
          <div className="flex gap-1.5 px-3 pb-3 overflow-x-auto scrollbar-hide">
            {SUGGEST_CHIPS.map(chip => (
              <button
                key={chip}
                onClick={() => handleChipClick(chip)}
                className="text-[11px] whitespace-nowrap px-2.5 py-1.5 rounded-full bg-[#F5F5F5] dark:bg-[#1A1A1A] text-[#555] dark:text-[#AAA] hover:bg-[#EEE] dark:hover:bg-[#333] transition-colors flex-shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* 로딩 인디케이터 */}
        {inlineLoading && (
          <div className="px-3 pb-3 flex items-center gap-2">
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full animate-bounce"
                  style={{ backgroundColor: primaryColor, animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <span className="text-xs text-[#999]">AI가 검색 중...</span>
          </div>
        )}

        {/* 인라인 결과: recommend 업소카드 */}
        {inlineResult && inlineResult.type === "recommend" && displayedBusinesses.length > 0 && (
          <div className="px-3 pb-3">
            {/* 질문 요약 + 다시 검색 */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-[#888] dark:text-[#666] truncate max-w-[70%]">
                "{inlineQuery}"
              </span>
              <button
                onClick={() => { setInlineResult(null); setInlineQuery(""); }}
                className="text-[11px] text-[#BBB] dark:text-[#555] flex items-center gap-0.5 hover:text-[#999]"
              >
                <RotateCcw className="w-2.5 h-2.5" /> 다시
              </button>
            </div>

            {/* 업소 카드 가로 스크롤 (3개) */}
            <div className="grid grid-cols-3 gap-2">
              {displayedBusinesses.map(biz => (
                <button
                  key={biz.id}
                  onClick={() => setLocation(biz.shortId ? `/places/${biz.shortId}` : `/places`)}
                  className="bg-[#F8F8F8] dark:bg-[#1A1A1A] rounded-xl overflow-hidden text-left active:scale-[0.96] transition-all"
                >
                  <div className="aspect-square overflow-hidden bg-[#E8E8E8] dark:bg-[#2A2A2A]">
                    {biz.mainImage ? (
                      <img src={biz.mainImage} alt={biz.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-[#CCC]" />
                      </div>
                    )}
                  </div>
                  <div className="px-1.5 py-1.5">
                    <p className="text-[10px] font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-2 leading-tight">{biz.name}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* AI 메시지 + 더보기 */}
            <div className="mt-2 flex items-start justify-between gap-2">
              <p className="text-[11px] text-[#666] dark:text-[#999] line-clamp-2 flex-1">{inlineResult.message}</p>
              <button
                onClick={openModalWithContext}
                className="flex-shrink-0 flex items-center gap-0.5 text-[11px] font-semibold whitespace-nowrap"
                style={{ color: primaryColor }}
              >
                더보기 <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* 인라인 결과: 오류/기타 메시지 (recommend 아닌 경우는 모달로 가지만 오류는 여기서) */}
        {inlineResult && inlineResult.type === "chat" && !inlineResult.businesses?.length && (
          <div className="px-3 pb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-[#888] dark:text-[#666] truncate max-w-[70%]">"{inlineQuery}"</span>
              <button
                onClick={() => { setInlineResult(null); setInlineQuery(""); }}
                className="text-[11px] text-[#BBB] dark:text-[#555] flex items-center gap-0.5"
              >
                <RotateCcw className="w-2.5 h-2.5" /> 다시
              </button>
            </div>
            <p className="text-xs text-[#444] dark:text-[#BBB] leading-relaxed">{inlineResult.message}</p>
          </div>
        )}
      </div>

      {/* ─── 풀스크린 채팅 모달 ─── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#F8F9FA] dark:bg-[#1A1A1A]">
          {/* 헤더 */}
          <div
            className="flex items-center gap-3 px-4 py-3 shadow-sm flex-shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-white text-base leading-tight">AI 여행 도우미</p>
              <p className="text-white/70 text-[11px]">씬짜오 달랏 · 업소추천 · 일정생성</p>
            </div>
            <button
              onClick={() => { setMessages([]); setInput(""); }}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              title="대화 초기화"
            >
              <RotateCcw className="w-3.5 h-3.5 text-white" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              data-testid="button-ai-chat-close"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* 메시지 영역 */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-10 gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] text-base">안녕하세요! 👋</p>
                  <p className="text-sm text-[#666] dark:text-[#999] mt-1">달랏 여행에 대해 뭐든 물어보세요</p>
                </div>
                <div className="flex flex-col gap-2 w-full max-w-sm">
                  {SUGGEST_CHIPS.map(chip => (
                    <button
                      key={chip}
                      onClick={() => sendMessage(chip)}
                      className="text-sm text-left px-4 py-2.5 rounded-xl bg-white dark:bg-[#2A2C2E] shadow-sm hover:shadow-md transition-all border border-[#E8E8E8] dark:border-[#3A3C3E] text-[#1A1A1A] dark:text-[#ECEDEE]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "text-white rounded-br-sm"
                      : "bg-white dark:bg-[#2A2C2E] text-[#1A1A1A] dark:text-[#ECEDEE] shadow-sm rounded-bl-sm"
                  }`}
                  style={msg.role === "user" ? { backgroundColor: primaryColor } : {}}
                >
                  {msg.content}
                </div>

                {/* recommend: 업소 카드 */}
                {msg.role === "assistant" && msg.response?.type === "recommend" && (msg.response.businesses?.length ?? 0) > 0 && (
                  <div className="w-full max-w-[95%]">
                    <div className="grid grid-cols-3 gap-2">
                      {msg.response!.businesses!.slice(0, 3).map(biz => (
                        <button
                          key={biz.id}
                          onClick={() => setLocation(biz.shortId ? `/places/${biz.shortId}` : `/places`)}
                          className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all text-left active:scale-[0.97]"
                        >
                          <div className="aspect-square overflow-hidden bg-[#E0E0E0] dark:bg-[#3A3C3E]">
                            {biz.mainImage ? (
                              <img src={biz.mainImage} alt={biz.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <MapPin className="w-4 h-4 text-[#BBB]" />
                              </div>
                            )}
                          </div>
                          <div className="px-1.5 py-1.5">
                            <p className="text-[10px] font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-2 leading-tight">{biz.name}</p>
                            {biz.address && (
                              <p className="text-[9px] text-[#999] line-clamp-1 mt-0.5">{biz.address}</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                    {(msg.response!.businesses!.length > 3 || msg.response?.categoryId) && (
                      <button
                        onClick={() => handleNavigate("/places", msg.response?.categoryId)}
                        className="mt-2 w-full py-2 rounded-xl text-xs font-semibold text-center"
                        style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
                      >
                        전체 목록 보기 →
                      </button>
                    )}
                  </div>
                )}

                {/* itinerary: 일정 제안 */}
                {msg.role === "assistant" && msg.response?.type === "itinerary" && (msg.response.itinerarySuggestions?.length ?? 0) > 0 && (
                  <div className="w-full max-w-[95%] bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm overflow-hidden">
                    <div className="px-3 py-2 flex items-center gap-2 border-b border-[#F0F0F0] dark:border-[#3A3C3E]">
                      <Calendar className="w-3.5 h-3.5 flex-shrink-0" style={{ color: primaryColor }} />
                      <span className="text-xs font-bold" style={{ color: primaryColor }}>
                        {msg.response.nights}박{msg.response.days}일 추천 일정
                      </span>
                    </div>
                    <div className="p-3 space-y-1.5">
                      {msg.response.itinerarySuggestions!.map((day, i) => (
                        <p key={i} className="text-xs text-[#444] dark:text-[#BBBBBB] leading-relaxed">{day}</p>
                      ))}
                    </div>
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => { setIsOpen(false); setLocation("/itinerary"); }}
                        className="w-full py-2 rounded-xl text-xs font-semibold text-center"
                        style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
                      >
                        일정표에서 편집하기 →
                      </button>
                    </div>
                  </div>
                )}

                {/* navigate: 이동 버튼 */}
                {msg.role === "assistant" && msg.response?.type === "navigate" && msg.response.navigateUrl && (
                  <button
                    onClick={() => handleNavigate(msg.response!.navigateUrl!, msg.response?.categoryId)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm active:scale-[0.97] transition-all"
                    style={{ backgroundColor: primaryColor, color: "#fff" }}
                  >
                    바로 가기 →
                  </button>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full animate-bounce"
                        style={{ backgroundColor: primaryColor, animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#999]">AI가 생각 중...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 입력창 */}
          <div className="flex-shrink-0 px-4 py-3 bg-white dark:bg-[#2A2C2E] border-t border-[#F0F0F0] dark:border-[#3A3C3E]">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDownModal}
                placeholder="달랏 여행에 대해 뭐든 물어보세요..."
                className="flex-1 bg-[#F5F5F5] dark:bg-[#1A1A1A] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] dark:text-[#ECEDEE] placeholder-[#BBB] dark:placeholder-[#555] focus:outline-none"
                disabled={isLoading}
                data-testid="input-ai-chat"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all active:scale-90 disabled:opacity-40"
                style={{ backgroundColor: primaryColor }}
                data-testid="button-ai-chat-send"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
