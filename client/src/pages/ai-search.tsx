import { useState, useRef, useEffect } from "react";
import { Search, Sparkles, Send, Loader2, Crown, ArrowLeft, User, Bot, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/components/theme-provider";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface SearchResponse {
  query: string;
  answer: string;
  isPremium: boolean;
  timestamp: string;
}

export default function AISearch() {
  const { primaryColor } = useTheme();
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  const isLoggedIn = !!user;
  const isPremium = user?.tier === 'premium' || 
                   (user?.subscriptionStatus === 'active' && 
                    user?.subscriptionExpiresAt && 
                    new Date(user.subscriptionExpiresAt) > new Date());
  
  const searchMutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      const response = await apiRequest("POST", "/api/ai-search", { query: searchQuery });
      return response.json() as Promise<SearchResponse>;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.answer,
        timestamp: new Date(data.timestamp),
      }]);
    },
    onError: (error: any) => {
      const errorMessage = error.message?.includes("401") 
        ? "로그인이 필요합니다. 로그인 후 다시 시도해주세요."
        : error.message || "AI 검색 중 오류가 발생했습니다.";
      
      setMessages(prev => [...prev, {
        role: "assistant",
        content: errorMessage,
        timestamp: new Date(),
      }]);
    },
  });
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!query.trim()) return;
    
    if (!isLoggedIn) {
      setMessages(prev => [...prev, 
        {
          role: "user",
          content: query,
          timestamp: new Date(),
        },
        {
          role: "assistant",
          content: "AI 검색을 이용하려면 로그인이 필요합니다. 로그인 페이지로 이동해주세요.",
          timestamp: new Date(),
        }
      ]);
      setQuery("");
      return;
    }
    
    setMessages(prev => [...prev, {
      role: "user",
      content: query,
      timestamp: new Date(),
    }]);
    
    searchMutation.mutate(query);
    setQuery("");
  };
  
  const suggestedQueries = [
    "다낭에서 맛있는 쌀국수 맛집 추천해줘",
    "미케비치 근처 마사지샵 알려줘",
    "바나힐 가는 방법이 뭐야?",
    "다낭에서 한국 음식 먹을 수 있는 곳",
  ];
  
  const handleSuggestedQuery = (suggested: string) => {
    setQuery(suggested);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-50 bg-white dark:bg-[#1A1A1A] border-b">
        <div className="flex items-center h-14 px-4">
          <button 
            onClick={() => setLocation("/")}
            className="mr-3"
            data-testid="button-back"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: primaryColor }}
            >
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">AI 검색</h1>
              <p className="text-xs text-muted-foreground">다낭 여행 AI 어시스턴트</p>
            </div>
          </div>
          {isPremium && (
            <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30">
              <Crown className="h-3 w-3 text-amber-500" />
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">프리미엄</span>
            </div>
          )}
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto p-4 pb-32">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
            <div 
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: `${primaryColor}20` }}
            >
              <Sparkles className="h-8 w-8" style={{ color: primaryColor }} />
            </div>
            <h2 className="text-xl font-bold mb-2">다낭 여행 AI 검색</h2>
            <p className="text-sm text-muted-foreground text-center mb-6 max-w-sm">
              다낭 여행에 대해 무엇이든 물어보세요!<br />
              맛집, 명소, 교통, 숙소 등 다양한 정보를 제공합니다.
            </p>
            
            {!isLoggedIn && (
              <Card className="p-4 mb-6 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-700 dark:text-amber-400">로그인이 필요합니다</p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                      AI 검색 기능은 로그인 후 이용할 수 있습니다.
                    </p>
                    <Link href="/login">
                      <Button 
                        size="sm" 
                        className="mt-2"
                        style={{ backgroundColor: primaryColor }}
                        data-testid="button-login"
                      >
                        로그인하기
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            )}
            
            <div className="w-full max-w-md space-y-2">
              <p className="text-xs text-muted-foreground text-center mb-3">추천 질문</p>
              {suggestedQueries.map((suggested, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedQuery(suggested)}
                  className="w-full p-3 text-left text-sm rounded-lg border hover-elevate active-elevate-2 transition-colors"
                  data-testid={`button-suggested-${index}`}
                >
                  <span className="text-muted-foreground">{suggested}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`flex items-start gap-2 max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.role === "user" 
                        ? "bg-gray-200 dark:bg-gray-700" 
                        : ""
                    }`}
                    style={message.role === "assistant" ? { backgroundColor: `${primaryColor}20` } : {}}
                  >
                    {message.role === "user" ? (
                      <User className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                    ) : (
                      <Bot className="h-4 w-4" style={{ color: primaryColor }} />
                    )}
                  </div>
                  <div 
                    className={`p-3 rounded-2xl ${
                      message.role === "user" 
                        ? "rounded-tr-sm text-white" 
                        : "rounded-tl-sm bg-gray-100 dark:bg-gray-800"
                    }`}
                    style={message.role === "user" ? { backgroundColor: primaryColor } : {}}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.role === "user" 
                        ? "text-white/70" 
                        : "text-muted-foreground"
                    }`}>
                      {message.timestamp.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {searchMutation.isPending && (
              <div className="flex justify-start">
                <div className="flex items-start gap-2 max-w-[85%]">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${primaryColor}20` }}
                  >
                    <Bot className="h-4 w-4" style={{ color: primaryColor }} />
                  </div>
                  <div className="p-3 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-800">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" style={{ color: primaryColor }} />
                      <span className="text-sm text-muted-foreground">답변 생성 중...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      
      <div className="fixed bottom-16 left-0 right-0 bg-white dark:bg-[#1A1A1A] border-t p-4">
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="다낭 여행에 대해 물어보세요..."
                className="pl-10 pr-4 h-11"
                disabled={searchMutation.isPending}
                data-testid="input-ai-search"
              />
            </div>
            <Button
              type="submit"
              size="icon"
              className="h-11 w-11"
              style={{ backgroundColor: primaryColor }}
              disabled={!query.trim() || searchMutation.isPending}
              data-testid="button-ai-search-submit"
            >
              {searchMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
          {!isPremium && isLoggedIn && (
            <p className="text-xs text-center text-muted-foreground mt-2">
              프리미엄 회원은 더 많은 콘텐츠를 검색할 수 있습니다
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
