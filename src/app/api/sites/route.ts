import { NextResponse } from "next/server";
import { createDefaultSections, getDomain, getSiteId, isValidProfile, pad2 } from "@/lib/site";
import { getSite, saveSite } from "@/lib/store";
import type { SiteProfile, SiteRecord } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Partial<SiteProfile> | null;
  const profile = {
    initials: body?.initials?.trim() || "",
    month: pad2(body?.month || ""),
    day: pad2(body?.day || ""),
  };

  if (!isValidProfile(profile)) {
    return NextResponse.json({ message: "请填写小写拼音缩写和有效生日。" }, { status: 400 });
  }

  const siteId = getSiteId(profile);
  const existing = await getSite(siteId);

  if (existing) {
    return NextResponse.json({ site: existing, created: false });
  }

  const sections = createDefaultSections(profile);
  const site: SiteRecord = {
    id: siteId,
    domain: getDomain(profile),
    profile,
    sections,
    html: "",
    updatedAt: new Date().toISOString(),
  };

  await saveSite(site);
  return NextResponse.json({ site, created: true });
}
