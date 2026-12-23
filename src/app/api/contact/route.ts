import { NextResponse } from "next/server";

interface ContactSubmission {
  name?: string;
  replyTo?: string;
  scope?: string;
  budget?: string;
  message?: string;
  source?: string;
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

  const submissionId = `PHD-${Date.now().toString(36).toUpperCase()}`;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: submissionId,
          name: name.slice(0, 120),
          replyTo: replyTo.slice(0, 160),
          scope:
            typeof payload.scope === "string" ? payload.scope.slice(0, 80) : "",
          budget:
            typeof payload.budget === "string"
              ? payload.budget.slice(0, 80)
              : "",
          source:
            typeof payload.source === "string"
              ? payload.source.slice(0, 40)
              : "web",
          message: message.slice(0, 2000),
          receivedAt: new Date().toISOString(),
        }),
      });
    } catch {
      // Fall back gracefully when optional webhook endpoint is unreachable.
    }
  }

  return NextResponse.json({ ok: true, id: submissionId });
}
