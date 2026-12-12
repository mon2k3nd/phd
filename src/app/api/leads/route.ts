import { NextResponse } from "next/server";
import { readLeads, writeLeads, type ClientLead } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const leads = await readLeads();
  return NextResponse.json(
    { ok: true, leads },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ClientLead>;
    const message = String(body.message ?? "").trim().slice(0, 1200);
    const scope = String(body.scope ?? "Web / SaaS").trim().slice(0, 120);
    const stageTitle = body.stageTitle
      ? String(body.stageTitle).trim().slice(0, 120)
      : undefined;
    const contactInfo = body.contactInfo
      ? String(body.contactInfo).trim().slice(0, 200)
      : undefined;
    const source =
      body.source === "hire-form" ? "hire-form" : "iphone-contact";

    const lead: ClientLead = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      source,
      scope,
      stageTitle,
      contactInfo,
      message: message || `Quan tâm triển khai hạng mục ${scope}`,
      status: "new",
    };

    const existing = await readLeads();
    const next = [lead, ...existing].slice(0, 200);
    const persisted = await writeLeads(next);

    return NextResponse.json({ ok: true, persisted, lead });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể ghi nhận yêu cầu." },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: ClientLead["status"];
    };
    if (!body.id || !body.status) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const existing = await readLeads();
    const next = existing.map((l) =>
      l.id === body.id ? { ...l, status: body.status! } : l,
    );
    await writeLeads(next);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const existing = await readLeads();
  const next = existing.filter((l) => l.id !== id);
  await writeLeads(next);
  return NextResponse.json({ ok: true });
}
