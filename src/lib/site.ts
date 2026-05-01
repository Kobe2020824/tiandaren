import type { SiteProfile, SiteSection } from "./types";

export const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "tiandaren.com";

export function uid() {
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function pad2(value: string | number) {
  return String(value).padStart(2, "0");
}

export function getSiteId(profile: SiteProfile) {
  return `${profile.initials}${profile.month}${profile.day}`;
}

export function getDomain(profile: SiteProfile) {
  return `${getSiteId(profile)}.${ROOT_DOMAIN}`;
}

export function parseTenantFromHost(host: string | null) {
  if (!host) return null;

  const hostname = host.split(":")[0].toLowerCase();
  const root = ROOT_DOMAIN.toLowerCase();

  if (hostname === root || hostname === `www.${root}` || hostname === "localhost" || hostname === "127.0.0.1") {
    return null;
  }

  if (hostname.endsWith(`.${root}`)) {
    const tenant = hostname.slice(0, -root.length - 1);
    return tenant || null;
  }

  return null;
}

export function isValidProfile(profile: SiteProfile) {
  const month = Number(profile.month);
  const day = Number(profile.day);
  return /^[a-z]+$/.test(profile.initials) && month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

export function createDefaultSections(profile: SiteProfile): SiteSection[] {
  const owner = profile.initials.toUpperCase();

  return [
    {
      id: uid(),
      name: "个人首页",
      className: "hero-section",
      blocks: [
        {
          id: uid(),
          type: "heading",
          className: "eyebrow",
          content: `${owner} 的个人网站`,
          styles: { fontSize: 15, color: "#a8dadc", background: "#00000000", radius: 4 },
        },
        {
          id: uid(),
          type: "heading",
          className: "headline",
          content: "把想展示的自己放在这里",
          styles: { fontSize: 56, color: "#ffffff", background: "#00000000", radius: 4 },
        },
        {
          id: uid(),
          type: "text",
          className: "body-copy",
          content: "你可以编辑标题、介绍、图片和按钮。保存后，其他人就能在你的专属网站看到发布版本。",
          styles: { fontSize: 18, color: "#ffffff", background: "#00000000", radius: 4 },
        },
        {
          id: uid(),
          type: "button",
          className: "cta",
          content: "了解我",
          styles: { fontSize: 16, color: "#101828", background: "#ffffff", radius: 6 },
        },
      ],
    },
    {
      id: uid(),
      name: "介绍区",
      className: "",
      blocks: [
        {
          id: uid(),
          type: "heading",
          className: "headline",
          content: "关于我",
          styles: { fontSize: 40, color: "#101828", background: "#00000000", radius: 4 },
        },
        {
          id: uid(),
          type: "text",
          className: "body-copy",
          content: "这里可以写你的经历、爱好、作品、联系方式，或者任何你想让别人看到的内容。",
          styles: { fontSize: 17, color: "#475467", background: "#00000000", radius: 4 },
        },
      ],
    },
  ];
}

export const exportedPageStyles = `
* { box-sizing: border-box; }
body {
  margin: 0;
  color: #101828;
  background: #ffffff;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.section {
  display: grid;
  gap: 18px;
  padding: 64px 72px;
}
.hero-section {
  min-height: 520px;
  align-content: center;
  background:
    linear-gradient(90deg, rgb(12 17 27 / 76%), rgb(12 17 27 / 18%)),
    url("https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80") center/cover;
  color: #ffffff;
}
.editable { max-width: 780px; }
.eyebrow { color: #a8dadc; font-weight: 700; }
.headline { margin: 0; line-height: 1.08; }
.body-copy { margin: 0; line-height: 1.7; }
.cta {
  width: fit-content;
  min-height: 46px;
  padding: 0 18px;
  border: 0;
  font-weight: 700;
  cursor: pointer;
}
.image-block {
  width: min(100%, 680px);
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
@media (max-width: 700px) {
  .section { padding: 44px 24px; }
}
`;
