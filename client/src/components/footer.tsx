import { MapPin, Shield, Clock, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="bg-muted/50 border-t border-border" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary text-primary-foreground">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-bold" data-testid="text-footer-brand">Smart Tour Guide</span>
                <span className="text-xs text-muted-foreground block">DN 2.0</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4" data-testid="text-footer-description">
              달랏 여행의 모든 것을 한눈에. 최고의 여행 경험을 제공합니다.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Facebook 페이지 방문" data-testid="button-social-facebook">
                <Facebook className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Instagram 페이지 방문" data-testid="button-social-instagram">
                <Instagram className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Youtube 채널 방문" data-testid="button-social-youtube">
                <Youtube className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4" data-testid="text-footer-about-title">회사 소개</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-about-service">서비스 소개</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-about-terms">이용약관</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-about-privacy">개인정보처리방침</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-about-careers">채용 정보</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4" data-testid="text-footer-support-title">고객 지원</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/guide" className="hover:text-foreground transition-colors" data-testid="link-support-guide">앱 사용 가이드</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-support-faq">자주 묻는 질문</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-support-refund">예약 취소/환불</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors" data-testid="link-support-insurance">여행 보험</a></li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span data-testid="text-support-email">support@smarttourguide.kr</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span data-testid="text-support-phone">1588-0000</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4" data-testid="text-footer-newsletter-title">뉴스레터 구독</h3>
            <p className="text-sm text-muted-foreground mb-4">
              최신 여행 정보와 특별 혜택을 받아보세요.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="이메일 주소"
                className="flex-1"
                data-testid="input-newsletter-email"
              />
              <Button data-testid="button-newsletter-subscribe">구독</Button>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap justify-center gap-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span data-testid="text-trust-safe">안전한 예약</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4 text-primary" />
              <span data-testid="text-trust-support">24/7 고객 지원</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="w-4 h-4 text-primary" />
              <span data-testid="text-trust-korean">한국어 상담</span>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground" data-testid="text-copyright">
            © 2024 Smart Tour Guide-DN 2.0. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
