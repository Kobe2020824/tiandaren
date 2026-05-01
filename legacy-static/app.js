const LAST_PROFILE_KEY = "tiandaren:lastProfile";
const SITES_KEY = "tiandaren:sites";
const PASSWORD_ANSWER = "添哥";

function uid() {
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createDefaultSections(profile) {
  const owner = profile?.initials?.toUpperCase() || "TA";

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

const exportedPageStyles = `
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

const state = {
  profile: null,
  selectedId: null,
  sections: [],
};

const gateScreen = document.querySelector("#gate-screen");
const setupScreen = document.querySelector("#setup-screen");
const editorScreen = document.querySelector("#editor-screen");
const gateForm = document.querySelector("#gate-form");
const gateMessage = document.querySelector("#gate-message");
const passwordAnswer = document.querySelector("#password-answer");
const setupForm = document.querySelector("#setup-form");
const setupMessage = document.querySelector("#setup-message");
const nameInitials = document.querySelector("#name-initials");
const birthMonth = document.querySelector("#birth-month");
const birthDay = document.querySelector("#birth-day");
const siteDomain = document.querySelector("#site-domain");
const publicLink = document.querySelector("#public-link");
const publishStatus = document.querySelector("#publish-status");
const canvas = document.querySelector("#canvas");
const layerList = document.querySelector("#layer-list");
const inspectorForm = document.querySelector("#inspector-form");
const emptyState = document.querySelector("#empty-state");
const contentField = document.querySelector("#field-content");
const fontSizeField = document.querySelector("#field-font-size");
const fontSizeValue = document.querySelector("#font-size-value");
const colorField = document.querySelector("#field-color");
const backgroundField = document.querySelector("#field-background");
const radiusField = document.querySelector("#field-radius");
const radiusValue = document.querySelector("#radius-value");
const previewDialog = document.querySelector("#preview-dialog");
const previewFrame = document.querySelector("#preview-frame");

function createBlock(type) {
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
      content:
        "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80",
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

function showScreen(screen) {
  gateScreen.classList.toggle("hidden", screen !== "gate");
  setupScreen.classList.toggle("hidden", screen !== "setup");
  editorScreen.classList.toggle("hidden", screen !== "editor");
}

function getSiteId(profile) {
  return `${profile.initials}${profile.month}${profile.day}`;
}

function getDomain(profile) {
  return `${getSiteId(profile)}.com`;
}

function getPublicHref(profile) {
  return `./public.html?site=${encodeURIComponent(getSiteId(profile))}`;
}

function loadSiteForProfile(profile) {
  const sites = readJson(SITES_KEY, {});
  const siteId = getSiteId(profile);
  state.sections = sites[siteId]?.sections || createDefaultSections(profile);
  state.selectedId = state.sections[0]?.blocks[1]?.id || null;
  return Boolean(sites[siteId]);
}

function startEditor(profile) {
  state.profile = profile;
  writeJson(LAST_PROFILE_KEY, profile);
  const hasExistingSite = loadSiteForProfile(profile);
  siteDomain.textContent = getDomain(profile);
  publicLink.href = getPublicHref(profile);
  publicLink.textContent = `打开 ${getDomain(profile)}`;
  publishStatus.textContent = hasExistingSite
    ? `正在编辑 ${getDomain(profile)}`
    : `已创建 ${getDomain(profile)}，保存后发布`;
  showScreen("editor");
  render();
}

function getSelectedBlock() {
  for (const section of state.sections) {
    const block = section.blocks.find((item) => item.id === state.selectedId);
    if (block) return block;
  }
  return null;
}

function renderBlock(block) {
  const elementType =
    block.type === "heading" ? "h2" : block.type === "button" ? "button" : block.type === "image" ? "img" : "p";
  const element = document.createElement(elementType);
  element.className = `editable ${block.className || ""}`.trim();
  element.dataset.id = block.id;

  if (block.type === "image") {
    element.src = block.content;
    element.alt = "";
  } else {
    element.textContent = block.content;
  }

  element.style.fontSize = `${block.styles.fontSize}px`;
  element.style.color = block.styles.color;
  element.style.backgroundColor = block.styles.background;
  element.style.borderRadius = `${block.styles.radius}px`;

  if (block.id === state.selectedId) {
    element.classList.add("selected");
  }

  element.addEventListener("click", (event) => {
    event.stopPropagation();
    selectBlock(block.id);
  });

  return element;
}

function renderCanvas() {
  canvas.innerHTML = "";

  state.sections.forEach((section) => {
    const sectionElement = document.createElement("section");
    sectionElement.className = `section ${section.className}`.trim();
    section.blocks.forEach((block) => sectionElement.appendChild(renderBlock(block)));
    canvas.appendChild(sectionElement);
  });
}

function renderLayers() {
  layerList.innerHTML = "";

  state.sections.forEach((section) => {
    section.blocks.forEach((block) => {
      const button = document.createElement("button");
      button.className = `layer-item ${block.id === state.selectedId ? "active" : ""}`;
      button.innerHTML = `<span>${block.content.slice(0, 18) || "未命名"}</span><span class="layer-type">${block.type}</span>`;
      button.addEventListener("click", () => selectBlock(block.id));
      layerList.appendChild(button);
    });
  });
}

function normalizeColor(value) {
  if (!value || value === "#00000000" || value === "transparent") {
    return "#ffffff";
  }
  return value;
}

function renderInspector() {
  const block = getSelectedBlock();
  emptyState.classList.toggle("hidden", Boolean(block));
  inspectorForm.classList.toggle("hidden", !block);

  if (!block) return;

  contentField.value = block.content;
  fontSizeField.value = block.styles.fontSize;
  fontSizeValue.textContent = `${block.styles.fontSize}px`;
  colorField.value = normalizeColor(block.styles.color);
  backgroundField.value = normalizeColor(block.styles.background);
  radiusField.value = block.styles.radius;
  radiusValue.textContent = `${block.styles.radius}px`;
}

function selectBlock(id) {
  state.selectedId = id;
  render();
}

function render() {
  renderCanvas();
  renderLayers();
  renderInspector();
}

function updateSelectedBlock(updater) {
  const block = getSelectedBlock();
  if (!block) return;
  updater(block);
  publishStatus.textContent = "有未保存的修改";
  render();
}

function getCleanCanvasHtml() {
  const cleanCanvas = canvas.cloneNode(true);
  cleanCanvas.querySelectorAll(".selected").forEach((node) => node.classList.remove("selected"));
  cleanCanvas.querySelectorAll("[data-id]").forEach((node) => node.removeAttribute("data-id"));
  return cleanCanvas.innerHTML;
}

function getExportHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${getDomain(state.profile)}</title>
  <style>${exportedPageStyles}</style>
</head>
<body>
${getCleanCanvasHtml()}
</body>
</html>`;
}

function saveSite() {
  if (!state.profile) return;
  const sites = readJson(SITES_KEY, {});
  const siteId = getSiteId(state.profile);
  sites[siteId] = {
    domain: getDomain(state.profile),
    profile: state.profile,
    sections: state.sections,
    html: getCleanCanvasHtml(),
    updatedAt: new Date().toISOString(),
  };
  writeJson(SITES_KEY, sites);
  publishStatus.textContent = `已保存到 ${getDomain(state.profile)}`;
}

gateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const answer = passwordAnswer.value.trim();

  if (answer !== PASSWORD_ANSWER) {
    gateMessage.textContent = "答案不对，不能进入。";
    return;
  }

  gateMessage.textContent = "";
  const lastProfile = readJson(LAST_PROFILE_KEY, null);
  nameInitials.value = lastProfile?.initials || "";
  birthMonth.value = lastProfile?.month || "";
  birthDay.value = lastProfile?.day || "";
  showScreen("setup");
});

setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const initials = nameInitials.value.trim();
  const month = Number(birthMonth.value);
  const day = Number(birthDay.value);

  if (!/^[a-z]+$/.test(initials)) {
    setupMessage.textContent = "拼音缩写必须是小写英文字母，例如 zs。";
    return;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    setupMessage.textContent = "生日只需要填写有效的月份和日期。";
    return;
  }

  const profile = {
    initials,
    month: pad2(month),
    day: pad2(day),
  };
  setupMessage.textContent = "";
  startEditor(profile);
  saveSite();
});

document.querySelector("#add-section").addEventListener("click", () => {
  const section = {
    id: uid(),
    name: `新区块 ${state.sections.length + 1}`,
    className: "",
    blocks: [createBlock("heading"), createBlock("text")],
  };
  state.sections.push(section);
  state.selectedId = section.blocks[0].id;
  publishStatus.textContent = "有未保存的修改";
  render();
});

document.querySelectorAll("[data-add]").forEach((button) => {
  button.addEventListener("click", () => {
    const targetSection = state.sections.at(-1);
    const block = createBlock(button.dataset.add);
    targetSection.blocks.push(block);
    state.selectedId = block.id;
    publishStatus.textContent = "有未保存的修改";
    render();
  });
});

document.querySelectorAll("[data-device]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-device]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    canvas.className = `canvas ${button.dataset.device}`;
  });
});

contentField.addEventListener("input", () => {
  updateSelectedBlock((block) => {
    block.content = contentField.value;
  });
});

fontSizeField.addEventListener("input", () => {
  updateSelectedBlock((block) => {
    block.styles.fontSize = Number(fontSizeField.value);
  });
});

colorField.addEventListener("input", () => {
  updateSelectedBlock((block) => {
    block.styles.color = colorField.value;
  });
});

backgroundField.addEventListener("input", () => {
  updateSelectedBlock((block) => {
    block.styles.background = backgroundField.value;
  });
});

radiusField.addEventListener("input", () => {
  updateSelectedBlock((block) => {
    block.styles.radius = Number(radiusField.value);
  });
});

document.querySelector("#preview-button").addEventListener("click", () => {
  previewFrame.srcdoc = getExportHtml();
  previewDialog.showModal();
});

document.querySelector("#close-preview").addEventListener("click", () => {
  previewDialog.close();
});

document.querySelector("#save-button").addEventListener("click", saveSite);

document.querySelector("#export-button").addEventListener("click", () => {
  const blob = new Blob([getExportHtml()], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${getSiteId(state.profile)}.html`;
  link.click();
  URL.revokeObjectURL(url);
});

canvas.addEventListener("click", () => {
  state.selectedId = null;
  render();
});

showScreen("gate");
