import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const APP_NAME = "XinChao Dalat";
const FROM_EMAIL =
  process.env.RESEND_VERIFIED === "true"
    ? process.env.FROM_EMAIL || "admin@xinchao.co.kr"
    : "XinChao Dalat <onboarding@resend.dev>";

function baseEmailHtml(title: string, body: string) {
  return `
    <!doctype html>
    <html lang="ko">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          body { margin: 0; font-family: Arial, 'Noto Sans KR', sans-serif; color: #1f2937; background: #f3f4f6; }
          .wrap { max-width: 600px; margin: 0 auto; padding: 24px; }
          .card { background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb; }
          .header { padding: 24px; background: #0f766e; color: #ffffff; }
          .content { padding: 28px 24px; line-height: 1.7; }
          .button { display: inline-block; padding: 12px 22px; background: #0f766e; color: #ffffff !important; border-radius: 12px; text-decoration: none; font-weight: 700; }
          .muted { color: #6b7280; font-size: 13px; }
          .footer { padding: 18px 24px; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="card">
            <div class="header">
              <h1 style="margin:0;font-size:22px;">${APP_NAME}</h1>
            </div>
            <div class="content">
              <h2 style="margin-top:0;">${title}</h2>
              ${body}
            </div>
            <div class="footer">
              이 메일은 발신 전용입니다. 요청하지 않은 메일이라면 무시해주세요.
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
}

export async function sendPasswordResetEmail(
  to: string,
  resetToken: string,
  baseUrl: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!resend) {
      return { success: false, error: "RESEND_API_KEY is not configured." };
    }

    const resetUrl = `${baseUrl.replace(/\/$/, "")}/reset-password?token=${resetToken}`;
    const html = baseEmailHtml(
      "비밀번호 재설정",
      `
        <p>비밀번호 재설정을 요청하셨습니다.</p>
        <p>아래 버튼을 눌러 새 비밀번호를 설정해주세요. 링크는 1시간 동안 유효합니다.</p>
        <p style="text-align:center;margin:28px 0;">
          <a href="${resetUrl}" class="button">비밀번호 재설정하기</a>
        </p>
        <p class="muted">버튼이 열리지 않으면 아래 주소를 브라우저에 붙여넣어주세요.</p>
        <p class="muted" style="word-break:break-all;">${resetUrl}</p>
      `
    );

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 비밀번호 재설정 안내`,
      html,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown email error" };
  }
}

export async function sendWelcomeEmail(
  to: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!resend) {
      return { success: false, error: "RESEND_API_KEY is not configured." };
    }

    const html = baseEmailHtml(
      "회원가입을 환영합니다",
      `
        <p>${userName}님, XinChao Dalat에 가입해주셔서 감사합니다.</p>
        <p>저장목록, 체크리스트, 여행 일정 등 개인화 기능을 바로 이용하실 수 있습니다.</p>
      `
    );

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 회원가입을 환영합니다`,
      html,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown email error" };
  }
}

export async function sendPasswordSetNotification(
  to: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!resend) {
      return { success: false, error: "RESEND_API_KEY is not configured." };
    }

    const html = baseEmailHtml(
      "비밀번호가 설정되었습니다",
      `
        <p>${userName}님의 계정 비밀번호가 설정 또는 변경되었습니다.</p>
        <p>본인이 요청하지 않았다면 즉시 관리자에게 문의해주세요.</p>
      `
    );

    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 비밀번호 설정 안내`,
      html,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unknown email error" };
  }
}
