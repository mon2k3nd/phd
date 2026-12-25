import { NextResponse } from "next/server";

interface ContactSubmission {
  name?: string;
  replyTo?: string;
  scope?: string;
  budget?: string;
  message?: string;
  source?: string;
}

function formatNotificationText(data: {
  id: string;
  name: string;
  replyTo: string;
  scope: string;
  budget: string;
  source: string;
  message: string;
  receivedAt: string;
}): string {
  const lines = [
    `[PHD Developer] Yêu cầu mới #${data.id}`,
    `Nguồn: ${data.source}`,
    `Người gửi: ${data.name}`,
    `Liên hệ: ${data.replyTo}`,
  ];
  if (data.scope) lines.push(`Chủ đề: ${data.scope}`);
  if (data.budget) lines.push(`Ngân sách: ${data.budget}`);
  lines.push(`Nội dung:\n${data.message}`);
  lines.push(`Thời gian: ${data.receivedAt}`);
  return lines.join("\n");
}

function isDiscordWebhookUrl(url: string): boolean {
  return /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\//i.test(
    url,
  );
}

export async function POST(req: Request) {
  let payload: ContactSubmission;
  try {
    payload = (await req.json()) as ContactSubmission;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dữ liệu không hợp lệ." },
      { status: 400 },
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const replyTo =
    typeof payload.replyTo === "string" ? payload.replyTo.trim() : "";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";

  if (!name || !replyTo || message.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Vui lòng điền đầy đủ thông tin và nội dung." },
      { status: 400 },
    );
  }

  const submission = {
    id: `PHD-${Date.now().toString(36).toUpperCase()}`,
    name: name.slice(0, 120),
    replyTo: replyTo.slice(0, 160),
    scope: typeof payload.scope === "string" ? payload.scope.slice(0, 80) : "",
    budget:
      typeof payload.budget === "string" ? payload.budget.slice(0, 80) : "",
    source:
      typeof payload.source === "string" ? payload.source.slice(0, 40) : "web",
    message: message.slice(0, 2000),
    receivedAt: new Date().toISOString(),
  };

  const deliveries: Promise<unknown>[] = [];

  // 1. Optional Telegram Bot delivery (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID)
  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    deliveries.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: formatNotificationText(submission),
          disable_web_page_preview: true,
        }),
      }).catch(() => {}),
    );
  }

  // 2. Optional Discord or generic JSON webhook (CONTACT_WEBHOOK_URL)
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    const body = isDiscordWebhookUrl(webhookUrl)
      ? JSON.stringify({
          content: formatNotificationText(submission).slice(0, 1950),
        })
      : JSON.stringify(submission);

    deliveries.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }).catch(() => {}),
    );
  }

  if (deliveries.length > 0) {
    await Promise.allSettled(deliveries);
  }

  return NextResponse.json({ ok: true, id: submission.id });
}
