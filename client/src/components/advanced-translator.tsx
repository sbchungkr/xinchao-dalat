import { useState, useRef, useEffect } from "react";
import { Loader2, Volume2, Languages, User, Users, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface AdvancedTranslatorProps {
  onClose?: () => void;
}

export function AdvancedTranslator({ onClose }: AdvancedTranslatorProps) {
  const { toast } = useToast();
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [myGender, setMyGender] = useState<string>(() => {
    return localStorage.getItem("translator-my-gender") || "male";
  });
  const [targetGender, setTargetGender] = useState<string>(() => {
    return localStorage.getItem("translator-target-gender") || "male";
  });
  const [targetRelation, setTargetRelation] = useState<string>(() => {
    return localStorage.getItem("translator-target-relation") || "friend";
  });
  const [isTranslating, setIsTranslating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    localStorage.setItem("translator-my-gender", myGender);
  }, [myGender]);

  useEffect(() => {
    localStorage.setItem("translator-target-gender", targetGender);
  }, [targetGender]);

  useEffect(() => {
    localStorage.setItem("translator-target-relation", targetRelation);
  }, [targetRelation]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      toast({ title: "텍스트를 입력해주세요.", variant: "destructive" });
      return;
    }

    if (inputText.length > 500) {
      toast({ title: "500자 이하로 입력해주세요.", variant: "destructive" });
      return;
    }

    setIsTranslating(true);
    try {
      const response = await fetch("/api/translate-context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          myGender,
          targetGender,
          targetRelation,
        }),
      });

      if (!response.ok) throw new Error("Translation failed");

      const data = await response.json();
      setTranslatedText(data.translatedText);
    } catch (error) {
      console.error("Translation error:", error);
      toast({ title: "번역에 실패했습니다.", variant: "destructive" });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeak = async () => {
    if (!translatedText) return;

    setIsPlaying(true);
    try {
      const voice = myGender === "male" ? "echo" : "nova";
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: translatedText, voice }),
      });

      if (!response.ok) throw new Error("TTS failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      audioUrlRef.current = audioUrl;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = null;
        }
        audioRef.current = null;
      };

      audio.onerror = () => {
        setIsPlaying(false);
        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
          audioUrlRef.current = null;
        }
        audioRef.current = null;
      };

      await audio.play();
    } catch (error) {
      console.error("TTS error:", error);
      setIsPlaying(false);
      toast({ title: "음성 재생에 실패했습니다.", variant: "destructive" });
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "복사에 실패했습니다.", variant: "destructive" });
    }
  };

  const relationOptions = [
    { value: "elder", label: "연장자 (손윗사람)", description: "존경을 표하는 공손한 말투" },
    { value: "friend", label: "친구/동급", description: "편안하고 친근한 말투" },
    { value: "younger", label: "연하 (손아랫사람)", description: "친근하고 부드러운 말투" },
    { value: "formal", label: "공식적 상황", description: "격식 있고 정중한 말투" },
  ];

  return (
    <div className="space-y-4" data-testid="advanced-translator">
      <div className="grid gap-2" style={{ gridTemplateColumns: '80px 80px 1fr' }}>
        <div className="space-y-2">
          <Label className="flex items-center gap-1 text-xs font-medium">
            <User className="w-3 h-3" />
            내 성별
          </Label>
          <Select value={myGender} onValueChange={setMyGender}>
            <SelectTrigger data-testid="select-my-gender" className="border-0 bg-muted/50 text-xs h-9 px-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">남자</SelectItem>
              <SelectItem value="female">여자</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1 text-xs font-medium">
            <User className="w-3 h-3" />
            상대방 성별
          </Label>
          <Select value={targetGender} onValueChange={setTargetGender}>
            <SelectTrigger data-testid="select-target-gender" className="border-0 bg-muted/50 text-xs h-9 px-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">남자</SelectItem>
              <SelectItem value="female">여자</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1 text-xs font-medium pl-2">
            <Users className="w-3 h-3" />
            관계
          </Label>
          <Select value={targetRelation} onValueChange={setTargetRelation}>
            <SelectTrigger data-testid="select-target-relation" className="border-0 bg-muted/50 text-xs h-9 px-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {relationOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">한국어 입력</Label>
        <Textarea
          data-testid="input-korean-text"
          placeholder="번역할 한국어 텍스트를 입력하세요..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="min-h-[70px] resize-none border-0 bg-muted/50"
          maxLength={500}
        />
      </div>

      <Button
        data-testid="button-translate"
        onClick={handleTranslate}
        disabled={isTranslating || !inputText.trim()}
        className="w-full border-0 -mt-2"
      >
        {isTranslating ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            번역 중...
          </>
        ) : (
          <>
            <Languages className="w-4 h-4 mr-2" />
            베트남어로 번역
          </>
        )}
      </Button>

      {translatedText && (
        <div className="space-y-2 -mt-2">
          <Label className="text-sm font-medium">베트남어 번역</Label>
          <Card className="p-4 bg-primary/5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-lg font-medium flex-1" data-testid="text-translated">
                {translatedText}
              </p>
              <Button
                data-testid="button-copy-translation"
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                className="shrink-0 h-8 w-8"
                title="복사"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
              <Button
                data-testid="button-speak"
                variant="ghost"
                size="icon"
                onClick={handleSpeak}
                disabled={isPlaying}
                className="shrink-0 h-8 w-8"
              >
                {isPlaying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
