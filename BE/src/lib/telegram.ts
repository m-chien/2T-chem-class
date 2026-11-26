/**
 * Gửi thông báo tức thì về Telegram của Cô Thảo khi có học sinh/phụ huynh gửi form tư vấn
 * hoặc đặt câu hỏi bài tập mới. Không làm gián đoạn request nếu chưa cấu hình token.
 */
export async function notifyTelegram(message: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML",
        }),
      },
    );
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.warn("Telegram notify non-200:", res.status, txt);
    }
  } catch (err) {
    console.warn("Telegram notify error:", err);
  }
}
