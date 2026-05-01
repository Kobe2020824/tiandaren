import { NextResponse } from "next/server";
import { getSite, saveSite } from "@/lib/store";
import type { SiteSection } from "@/lib/types";

type RouteContext = {
  params: Promise<{
    siteId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { siteId } = await context.params;
  const site = await getSite(siteId);

  if (!site) {
    return NextResponse.json({ message: "站点还没有创建。" }, { status: 404 });
  }

  return NextResponse.json({ site });
}

export async function PUT(request: Request, context: RouteContext) {
  const { siteId } = await context.params;
  const existing = await getSite(siteId);

  if (!existing) {
    return NextResponse.json({ message: "站点还没有创建。" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as { sections?: SiteSection[]; html?: string } | null;

  if (!body?.sections || !Array.isArray(body.sections)) {
    return NextResponse.json({ message: "缺少可保存的网站内容。" }, { status: 400 });
  }

  const site = await saveSite({
    ...existing,
    sections: body.sections,
    html: body.html || "",
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ site });
}
