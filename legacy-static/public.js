const SITES_KEY = "tiandaren:sites";

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function getSiteId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("site") || window.location.hostname.replace(/\.com$/i, "");
}

function renderMissingSite(root, siteId) {
  root.innerHTML = `
    <section class="missing-site">
      <div>
        <h1>${siteId ? `${siteId}.com` : "这个网站"} 还没有发布</h1>
        <p>站长需要先回到 Tiandaren 编辑器保存发布，公开页面才会出现内容。</p>
        <a href="./index.html">返回 Tiandaren</a>
      </div>
    </section>
  `;
}

const root = document.querySelector("#public-root");
const siteId = getSiteId();
const sites = readJson(SITES_KEY, {});
const site = sites[siteId];

if (!site) {
  renderMissingSite(root, siteId);
} else {
  document.title = site.domain;
  root.innerHTML = site.html;
}
