"use client";

import { useMemo, useState } from "react";
import { PublishedSite } from "@/components/PublishedSite";
import { createDefaultSections, getSiteId, pad2, ROOT_DOMAIN, uid } from "@/lib/site";
import type { BlockType, EditableBlock, SiteProfile, SiteRecord, SiteSection } from "@/lib/types";

type Stage = "gate" | "setup" | "editor";

function createBlock(type: BlockType): EditableBlock {
  const baseStyles = { fontSize: 18, color: "#101828", background: "#00000000", radius: 4 };

  if (type === "heading") {
    return {
      id: uid(),
      type,
      className: "headline",
      content: "新的标题",
      styles: { ...baseStyles, fontSize: 42 },
    };
  }

  if (type === "button") {
    return {
      id: uid(),
      type,
      className: "cta",
      content: "按钮",
      styles: { ...baseStyles, color: "#ffffff", background: "#1f6feb", radius: 6 },
    };
  }

  if (type === "image") {
    return {
      id: uid(),
      type,
      className: "image-block",
      content: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80",
      styles: { ...baseStyles, radius: 8 },
    };
  }

  return {
    id: uid(),
    type: "text",
    className: "body-copy",
    content: "新的文本内容",
    styles: baseStyles,
  };
}

function buildHtml(sections: SiteSection[]) {
  return JSON.stringify(sections);
}

export function EditorApp() {
  const [stage, setStage] = useState<Stage>("gate");
  const [answer, setAnswer] = useState("");
  const [gateMessage, setGateMessage] = useState("");
  const [profileInput, setProfileInput] = useState({ initials: "", month: "", day: "" });
  const [setupMessage, setSetupMessage] = useState("");
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [site, setSite] = useState<SiteRecord | null>(null);
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState("desktop");
  const [status, setStatus] = useState("还未保存");
  const [previewOpen, setPreviewOpen] = useState(false);

  const selectedBlock = useMemo(() => {
    for (const section of sections) {
      const block = section.blocks.find((item) => item.id === selectedId);
      if (block) return block;
    }
    return null;
  }, [sections, selectedId]);

  const domain = site?.domain || (profile ? `${getSiteId(profile)}.${ROOT_DOMAIN}` : "未生成");
  const publicPath = site ? `https://${domain}` : "#";
  const localPublicPath = site ? `/?site=${site.id}` : "#";

  async function submitGate(event: React.FormEvent) {
    event.preventDefault();
    setGateMessage("");

    const response = await fetch("/api/gate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      setGateMessage(data?.message || "答案不对，不能进入。");
      return;
    }

    setStage("setup");
  }

  async function submitSetup(event: React.FormEvent) {
    event.preventDefault();
    setSetupMessage("");

    const nextProfile = {
      initials: profileInput.initials.trim(),
      month: pad2(profileInput.month),
      day: pad2(profileInput.day),
    };

    const response = await fetch("/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextProfile),
    });

    const data = (await response.json().catch(() => null)) as { site?: SiteRecord; message?: string; created?: boolean } | null;

    if (!response.ok || !data?.site) {
      setSetupMessage(data?.message || "网站创建失败，请检查信息。");
      return;
    }

    setProfile(nextProfile);
    setSite(data.site);
    setSections(data.site.sections?.length ? data.site.sections : createDefaultSections(nextProfile));
    setSelectedId(data.site.sections?.[0]?.blocks[1]?.id || null);
    setStatus(data.created ? `已创建 ${data.site.domain}，保存后发布` : `正在编辑 ${data.site.domain}`);
    setStage("editor");
  }

  function updateSelectedBlock(updater: (block: EditableBlock) => EditableBlock) {
    setSections((current) =>
      current.map((section) => ({
        ...section,
        blocks: section.blocks.map((block) => (block.id === selectedId ? updater(block) : block)),
      })),
    );
    setStatus("有未保存的修改");
  }

  function addSection() {
    const section = {
      id: uid(),
      name: `新区块 ${sections.length + 1}`,
      className: "",
      blocks: [createBlock("heading"), createBlock("text")],
    };
    setSections((current) => [...current, section]);
    setSelectedId(section.blocks[0].id);
    setStatus("有未保存的修改");
  }

  function addBlock(type: BlockType) {
    const block = createBlock(type);
    setSections((current) => {
      const next = [...current];
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, blocks: [...last.blocks, block] };
      return next;
    });
    setSelectedId(block.id);
    setStatus("有未保存的修改");
  }

  async function save() {
    if (!site) return;

    const response = await fetch(`/api/sites/${site.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections, html: buildHtml(sections) }),
    });
    const data = (await response.json().catch(() => null)) as { site?: SiteRecord; message?: string } | null;

    if (!response.ok || !data?.site) {
      setStatus(data?.message || "保存失败");
      return;
    }

    setSite(data.site);
    setStatus(`已保存到 ${data.site.domain}`);
  }

  function downloadHtml() {
    const blob = new Blob([`<!doctype html><html><body>${buildHtml(sections)}</body></html>`], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${site?.id || "tiandaren"}.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (stage === "gate") {
    return (
      <section className="entry-screen">
        <div className="entry-card">
          <div className="brand solo">
            <div className="brand-mark">T</div>
            <div>
              <h1>Tiandaren</h1>
              <p>个人内容展示网站编辑器</p>
            </div>
          </div>
          <form className="entry-form" onSubmit={submitGate}>
            <label>
              谁是世界上最帅的人？
              <input value={answer} type="password" autoComplete="off" onChange={(event) => setAnswer(event.target.value)} />
            </label>
            <p className="form-message">{gateMessage}</p>
            <button className="primary" type="submit">
              进入
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (stage === "setup") {
    return (
      <section className="entry-screen">
        <div className="entry-card">
          <div>
            <h1>创建你的专属网站</h1>
            <p>每个人都从 Tiandaren 进入编辑器，填写自己的信息后进入对应的个人网站。</p>
          </div>
          <form className="entry-form" onSubmit={submitSetup}>
            <label>
              名字拼音缩写
              <input
                value={profileInput.initials}
                type="text"
                placeholder="例如 zs"
                autoComplete="off"
                onChange={(event) => setProfileInput({ ...profileInput, initials: event.target.value })}
              />
            </label>
            <div className="date-fields">
              <label>
                月份
                <input
                  value={profileInput.month}
                  type="number"
                  min="1"
                  max="12"
                  placeholder="02"
                  onChange={(event) => setProfileInput({ ...profileInput, month: event.target.value })}
                />
              </label>
              <label>
                日期
                <input
                  value={profileInput.day}
                  type="number"
                  min="1"
                  max="31"
                  placeholder="11"
                  onChange={(event) => setProfileInput({ ...profileInput, day: event.target.value })}
                />
              </label>
            </div>
            <p className="form-message">{setupMessage}</p>
            <button className="primary" type="submit">
              进入我的网站后台
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">T</div>
            <div>
              <h1>Tiandaren</h1>
              <p>网站编辑工具</p>
            </div>
          </div>

          <div className="site-card">
            <span>专属网站</span>
            <strong>{domain}</strong>
            <a href={localPublicPath} target="_blank" rel="noreferrer">
              本地查看发布页
            </a>
            <small>线上地址：{publicPath}</small>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>页面结构</h2>
              <button className="icon-button" title="添加区块" onClick={addSection}>
                +
              </button>
            </div>
            <div className="layer-list">
              {sections.flatMap((section) =>
                section.blocks.map((block) => (
                  <button
                    className={`layer-item ${block.id === selectedId ? "active" : ""}`}
                    key={block.id}
                    onClick={() => setSelectedId(block.id)}
                  >
                    <span>{block.content.slice(0, 18) || "未命名"}</span>
                    <span className="layer-type">{block.type}</span>
                  </button>
                )),
              )}
            </div>
          </div>

          <div className="panel">
            <h2>组件</h2>
            <div className="component-grid">
              <button onClick={() => addBlock("heading")}>标题</button>
              <button onClick={() => addBlock("text")}>文本</button>
              <button onClick={() => addBlock("button")}>按钮</button>
              <button onClick={() => addBlock("image")}>图片</button>
            </div>
          </div>
        </aside>

        <main className="workspace">
          <header className="topbar">
            <div className="device-switcher" aria-label="画布尺寸">
              {["desktop", "tablet", "mobile"].map((item) => (
                <button className={device === item ? "active" : ""} key={item} onClick={() => setDevice(item)}>
                  {item === "desktop" ? "桌面" : item === "tablet" ? "平板" : "手机"}
                </button>
              ))}
            </div>
            <div className="publish-status">{status}</div>
            <div className="actions">
              <button onClick={() => setPreviewOpen(true)}>预览</button>
              <button onClick={save}>保存发布</button>
              <button className="primary" onClick={downloadHtml}>
                导出 HTML
              </button>
            </div>
          </header>

          <section className="canvas-stage">
            <div className={`canvas ${device}`} onClick={() => setSelectedId(null)}>
              <PublishedSite editable sections={sections} selectedId={selectedId} onSelect={setSelectedId} />
            </div>
          </section>
        </main>

        <aside className="inspector">
          <div className="panel inspector-panel">
            <h2>属性</h2>
            {!selectedBlock ? (
              <div className="empty-state">选择一个元素开始编辑</div>
            ) : (
              <form className="inspector-form">
                <label>
                  内容
                  <textarea
                    rows={5}
                    value={selectedBlock.content}
                    onChange={(event) => updateSelectedBlock((block) => ({ ...block, content: event.target.value }))}
                  />
                </label>
                <label>
                  字号
                  <input
                    type="range"
                    min="12"
                    max="72"
                    value={selectedBlock.styles.fontSize}
                    onChange={(event) =>
                      updateSelectedBlock((block) => ({
                        ...block,
                        styles: { ...block.styles, fontSize: Number(event.target.value) },
                      }))
                    }
                  />
                  <span>{selectedBlock.styles.fontSize}px</span>
                </label>
                <label>
                  文字颜色
                  <input
                    type="color"
                    value={selectedBlock.styles.color === "#00000000" ? "#ffffff" : selectedBlock.styles.color}
                    onChange={(event) =>
                      updateSelectedBlock((block) => ({
                        ...block,
                        styles: { ...block.styles, color: event.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  背景颜色
                  <input
                    type="color"
                    value={selectedBlock.styles.background === "#00000000" ? "#ffffff" : selectedBlock.styles.background}
                    onChange={(event) =>
                      updateSelectedBlock((block) => ({
                        ...block,
                        styles: { ...block.styles, background: event.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  圆角
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={selectedBlock.styles.radius}
                    onChange={(event) =>
                      updateSelectedBlock((block) => ({
                        ...block,
                        styles: { ...block.styles, radius: Number(event.target.value) },
                      }))
                    }
                  />
                  <span>{selectedBlock.styles.radius}px</span>
                </label>
              </form>
            )}
          </div>
        </aside>
      </div>

      {previewOpen ? (
        <dialog open>
          <div className="dialog-header">
            <strong>页面预览</strong>
            <button title="关闭" onClick={() => setPreviewOpen(false)}>
              x
            </button>
          </div>
          <div className="preview-frame">
            <PublishedSite sections={sections} />
          </div>
        </dialog>
      ) : null}
    </>
  );
}
