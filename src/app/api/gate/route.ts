import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { answer?: string } | null;
  const expected = process.env.GATE_PASSWORD || "添哥";

  if (body?.answer?.trim() !== expected) {
    return NextResponse.json({ ok: false, message: "答案不对，不能进入。" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
