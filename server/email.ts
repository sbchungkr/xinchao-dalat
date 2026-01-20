import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Note: Custom domain requires verification in Resend dashboard
// Until domain is verified, use Resend's default sender
const FROM_EMAIL = process.env.RESEND_VERIFIED === 'true' 
  ? (process.env.FROM_EMAIL || 'admin@xinchao.co.kr')
  : 'Smart Tour Guide <onboarding@resend.dev>';
const APP_NAME = 'Smart Tour Guide-DN';
const REPLY_NOTE = '(발신전용) 이 이메일은 발신 전용입니다. 회신하지 마세요.';

export async function sendPasswordResetEmail(
  to: string,
  resetToken: string,
  baseUrl: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
    
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 비밀번호 재설정`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Noto Sans KR', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
            .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; }
            .warning { background-color: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${APP_NAME}</h1>
            </div>
            <div class="content">
              <h2>비밀번호 재설정 요청</h2>
              <p>안녕하세요,</p>
              <p>귀하의 계정에 대한 비밀번호 재설정 요청이 접수되었습니다.</p>
              <p>아래 버튼을 클릭하여 새 비밀번호를 설정하세요:</p>
              <p style="text-align: center;">
                <a href="${resetUrl}" class="button">비밀번호 재설정</a>
              </p>
              <p>또는 아래 링크를 브라우저에 복사하여 붙여넣으세요:</p>
              <p style="word-break: break-all; color: #2563eb;">${resetUrl}</p>
              <div class="warning">
                <strong>주의:</strong> 이 링크는 1시간 동안만 유효합니다. 
                본인이 요청하지 않은 경우 이 이메일을 무시하셔도 됩니다.
              </div>
            </div>
            <div class="footer">
              <p>${REPLY_NOTE}</p>
              <p>이 이메일은 ${APP_NAME}에서 자동으로 발송되었습니다.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend email error:', error);
      return { success: false, error: error.message };
    }

    console.log('Password reset email sent:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function sendWelcomeEmail(
  to: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 회원가입을 환영합니다!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Noto Sans KR', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${APP_NAME}</h1>
            </div>
            <div class="content">
              <h2>환영합니다, ${userName}님! 🎉</h2>
              <p>Smart Tour Guide-DN에 가입해주셔서 감사합니다.</p>
              <p>다낭 여행의 모든 정보를 한 곳에서 만나보세요:</p>
              <ul>
                <li>현지 맛집 및 레스토랑 정보</li>
                <li>인기 관광 명소</li>
                <li>숙박 시설 추천</li>
                <li>교통 정보</li>
              </ul>
              <p>즐거운 여행 되세요!</p>
            </div>
            <div class="footer">
              <p>${REPLY_NOTE}</p>
              <p>이 이메일은 ${APP_NAME}에서 자동으로 발송되었습니다.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend welcome email error:', error);
      return { success: false, error: error.message };
    }

    console.log('Welcome email sent:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function sendPasswordSetNotification(
  to: string,
  userName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `[${APP_NAME}] 비밀번호가 설정되었습니다`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Noto Sans KR', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; }
            .warning { background-color: #fee2e2; border: 1px solid #ef4444; padding: 15px; border-radius: 6px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${APP_NAME}</h1>
            </div>
            <div class="content">
              <h2>비밀번호 설정 알림</h2>
              <p>안녕하세요, ${userName}님</p>
              <p>귀하의 계정에 비밀번호가 설정되었습니다.</p>
              <p>이제 이메일과 비밀번호로 로그인하실 수 있습니다.</p>
              <div class="warning">
                <strong>주의:</strong> 본인이 요청하지 않은 경우 즉시 관리자에게 연락해주세요.
              </div>
            </div>
            <div class="footer">
              <p>${REPLY_NOTE}</p>
              <p>이 이메일은 ${APP_NAME}에서 자동으로 발송되었습니다.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend notification email error:', error);
      return { success: false, error: error.message };
    }

    console.log('Password set notification email sent:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('Failed to send password set notification:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
