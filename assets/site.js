function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!expanded);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

function localizedText(es, en, pt) {
  const language = document.documentElement.lang.slice(0, 2);
  return language === "en" ? en : language === "pt" ? pt : es;
}

function renderList(container, items, filterText = "") {
  if (!container) return;
  const normalize = (value) => String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const normalizedFilter = normalize(filterText.trim());
  const visible = items.filter((item) => normalize(`${item.name} ${item.type || ""} ${item.description}`).includes(normalizedFilter));
  container.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = localizedText("No hay resultados para ese filtro.", "No results match this filter.", "Nenhum resultado corresponde a este filtro.");
    container.append(empty);
    return;
  }
  for (const item of visible) {
    const row = document.createElement("article");
    row.className = "list-row";
    const detail = document.createElement("div");
    const name = document.createElement("strong");
    const description = document.createElement("small");
    const version = document.createElement("span");
    const type = document.createElement("span");
    name.textContent = item.name;
    description.textContent = item.description;
    version.className = "list-meta";
    version.textContent = item.version || item.minecraft || localizedText("Version variable", "Version varies", "Versão variável");
    type.className = "list-meta list-type";
    const typeLabels = {
      compatibility: localizedText("Compatibilidad", "Compatibility", "Compatibilidade"),
      "bedrock-bridge": localizedText("Puente Bedrock", "Bedrock bridge", "Ponte Bedrock"),
      anticheat: "Anti-cheat",
      "world-generation": localizedText("Mundo", "World generation", "Geração de mundo"),
      skins: "Skins",
      profiling: localizedText("Rendimiento", "Performance", "Desempenho"),
      fabric: "Fabric",
      forge: "Forge",
      neoforge: "NeoForge"
    };
    type.textContent = typeLabels[item.type || item.loader] || item.type || item.loader || "";
    detail.append(name, description);
    row.append(detail, version, type);

    if (item.bundled) {
      const bundled = document.createElement("span");
      bundled.className = "list-meta";
      bundled.textContent = localizedText("Incluido en Paper", "Included with Paper", "Incluído no Paper");
      row.append(bundled);
    } else {
      const url = item.url || item.page;
      if (url) {
        const link = document.createElement("a");
        link.href = url;
        const directDownload = /(\.jar|\.zip)$/i.test(url) || /downloads?/i.test(url);
        link.textContent = directDownload
          ? localizedText("Descargar ↗", "Download ↗", "Baixar ↗")
          : localizedText("Ver ficha ↗", "View project ↗", "Ver projeto ↗");
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        row.append(link);
      } else {
        const detailLink = document.createElement("span");
        detailLink.className = "list-meta";
        detailLink.textContent = localizedText("Detalles", "Details", "Detalhes");
        row.append(detailLink);
      }
    }
    container.append(row);
  }
}

async function loadCatalog(path, containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return [];
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error("catalog request failed");
    const items = await response.json();
    let activeType = "all";
    const render = () => {
      const byType = activeType === "all" ? items : items.filter((item) => item.type === activeType);
      renderList(container, byType, options.search?.value || "");
    };
    render();
    options.search?.addEventListener("input", render);
    options.tabs?.forEach((tab) => tab.addEventListener("click", () => {
      options.tabs.forEach((other) => other.setAttribute("aria-pressed", String(other === tab)));
      activeType = tab.dataset.filter;
      render();
    }));
    return items;
  } catch {
    container.textContent = localizedText("No se pudo cargar el catalogo.", "Could not load the catalog.", "Não foi possível carregar o catálogo.");
    return [];
  }
}

async function loadMemoryProfiles() {
  const holder = document.getElementById("memory-profiles");
  if (!holder) return;
  try {
    const response = await fetch(holder.dataset.source || "data/memory-profiles.json");
    if (!response.ok) throw new Error("profile request failed");
    const profiles = await response.json();
    for (const profile of profiles) {
      const card = document.createElement("article");
      card.className = "profile";
      const label = document.createElement("span");
      const title = document.createElement("h3");
      const heap = document.createElement("span");
      const note = document.createElement("p");
      const actions = document.createElement("div");
      actions.className = "button-row";
      label.className = "eyebrow";
      label.textContent = localizedText("Perfil sugerido", "Suggested profile", "Perfil sugerido");
      title.textContent = profile.label;
      heap.className = "memory";
      heap.textContent = localizedText(
        `RAM JVM: ${profile.xms} a ${profile.xmx}`,
        `Java heap: ${profile.xms} to ${profile.xmx}`,
        `Heap Java: ${profile.xms} a ${profile.xmx}`
      );
      note.textContent = profile.note;
      for (const file of profile.files) {
        const link = document.createElement("a");
        link.className = `button${file.platform === "windows" ? " outline" : ""}`;
        link.href = file.path;
        link.download = "";
        link.textContent = file.platform === "windows"
          ? "Windows .bat"
          : localizedText("Linux / macOS .sh", "Linux / macOS .sh", "Linux / macOS .sh");
        actions.append(link);
      }
      card.append(label, title, heap, note, actions);
      holder.append(card);
    }
  } catch {
    holder.textContent = localizedText("No se pudieron cargar los perfiles.", "Could not load the profiles.", "Não foi possível carregar os perfis.");
  }
}

async function loadScripts() {
  const source = document.querySelector("[data-script-source]");
  const output = document.getElementById("script-content");
  if (!source || !output) return;
  const link = document.getElementById("script-download");
  const root = source.dataset.scriptRoot || "scripts";
  let profile = "4gb";
  let extension = "sh";
  const updatePreview = async () => {
    const path = `${root}/start-${profile}.${extension}`;
    source.dataset.scriptSource = path;
    source.textContent = path;
    if (link) link.href = path;
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("script request failed");
      output.textContent = await response.text();
    } catch {
      output.textContent = localizedText("No se pudo cargar el script.", "Could not load the script.", "Não foi possível carregar o script.");
    }
  };
  for (const button of document.querySelectorAll("[data-preview]")) button.addEventListener("click", async () => {
    profile = button.dataset.preview;
    for (const tab of document.querySelectorAll("[data-preview]")) {
      tab.setAttribute("aria-pressed", String(tab === button));
    }
    await updatePreview();
  });
  for (const button of document.querySelectorAll("[data-platform]")) button.addEventListener("click", async () => {
    extension = button.dataset.platform;
    for (const tab of document.querySelectorAll("[data-platform]")) {
      tab.setAttribute("aria-pressed", String(tab === button));
    }
    await updatePreview();
  });
  await updatePreview();
}

setupMenu();
loadMemoryProfiles();
loadScripts();
