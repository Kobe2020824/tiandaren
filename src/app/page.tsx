import { headers } from "next/headers";
import { EditorApp } from "@/components/EditorApp";
import { PublishedSite } from "@/components/PublishedSite";
import { parseTenantFromHost } from "@/lib/site";
import { getSite } from "@/lib/store";

type PageProps = {
  searchParams: Promise<{
    site?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const headerStore = await headers();
  const params = await searchParams;
  const tenantFromHost = parseTenantFromHost(headerStore.get("host"));
  const siteId = tenantFromHost || params.site || null;

  if (!siteId) {
    return <EditorApp />;
  }

  const site = await getSite(siteId);

  if (!site) {
    return (
      <main className="public-body">
        <section className="missing-site">
          <div>
            <h1>{siteId}.com 还没有发布</h1>
            <p>站长需要先回到 Tiandaren 编辑器保存发布，公开页面才会出现内容。</p>
            <a href="/">返回 Tiandaren</a>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="public-body">
      <PublishedSite sections={site.sections} />
    </main>
  );
}
