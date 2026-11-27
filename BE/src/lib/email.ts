/**
 * Lightweight transactional email helper using Resend HTTP API (zero npm dependencies).
 * Free tier: 3,000 emails / month (resend.com).
 * Env vars:
 * - RESEND_API_KEY
 * - EMAIL_FROM (vd: "2T Chem Class <noreply@2tchemclass.vn>" hoặc "2T Chem Class <onboarding@resend.dev>")
 */

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; provider: "resend" | "unconfigured"; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() || "2T Chem Class <onboarding@resend.dev>";

  if (!apiKey) {
    return { sent: false, provider: "unconfigured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error("Resend email error:", res.status, txt);
      return { sent: false, provider: "resend", error: txt };
    }

    return { sent: true, provider: "resend" };
  } catch (err) {
    console.error("Resend email exception:", err);
    return {
      sent: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function sendPasswordResetEmail(
  email: string,
  fullName: string,
  otpCode: string,
) {
  return sendTransactionalEmail({
    to: email,
    subject: `[2T Chem Class] Mã xác thực đặt lại mật khẩu: ${otpCode}`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #FCF9F7; border: 1px solid #F0D5DC; border-radius: 16px; padding: 24px; color: #3B232B;">
        <p style="font-size: 13px; font-weight: 700; color: #BE4B66; margin: 0;">2T CHEM CLASS – CÔ HUỲNH THỊ THU THẢO</p>
        <h2 style="margin: 8px 0 12px; font-size: 20px;">Đặt lại mật khẩu học viên</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #593D46;">
          Chào <strong>${fullName}</strong>, bạn vừa yêu cầu đặt lại mật khẩu tài khoản học tập tại 2T Chem Class. Mã xác thực 6 số của bạn là:
        </p>
        <div style="margin: 20px 0; padding: 14px; background: #FFFDFB; border: 1px dashed #BE4B66; border-radius: 12px; text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #BE4B66;">
          ${otpCode}
        </div>
        <p style="font-size: 13px; color: #593D46;">
          Mã có hiệu lực trong <strong>15 phút</strong>. Nếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua email này.
        </p>
      </div>
    `,
  });
}
