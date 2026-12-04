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

function setupLanguagePrompt() {
  const languageNav = document.querySelector(".language-switch");
  if (!languageNav || document.querySelector(".language-prompt")) return;

  const language = document.documentElement.lang.slice(0, 2);
  const current = language === "en" ? "en" : language === "pt" ? "pt" : "es";
  const copy = {
    es: { title: "¿En qué idioma quieres ver Ikari?", hint: "Puedes cambiarlo más tarde desde el encabezado.", continue: "Seguir en español", trigger: "Idioma" },
    en: { title: "Which language would you like to use?", hint: "You can change it later from the header.", continue: "Continue in English", trigger: "Language" },
    pt: { title: "Em qual idioma você quer ver a Ikari?", hint: "Você pode mudar depois pelo cabeçalho.", continue: "Continuar em português", trigger: "Idioma" }
  }[current];
  const names = { es: "Español", en: "English", pt: "Português" };
  const pageName = location.pathname.split("/").pop();
  const isHomePage = !pageName || pageName === "index.html";
  const suffix = `${location.search}${location.hash}`;
  const languagePaths = new Map(
    Array.from(languageNav.querySelectorAll("a[lang]"), (link) => [link.lang.slice(0, 2), link.getAttribute("href")])
  );
  const pathFor = (target) => {
    const relativePath = languagePaths.get(target);
    if (!relativePath) return location.href;
    const targetUrl = new URL(relativePath, location.href);
    if (location.search) targetUrl.search = location.search;
    if (location.hash) targetUrl.hash = location.hash;
    return targetUrl.href;
  };
  const saveLanguage = (value) => {
    try { localStorage.setItem("ikari-language", value); } catch {}
  };

  const trigger = document.createElement("button");
  trigger.className = "language-trigger";
  trigger.type = "button";
  trigger.textContent = `${current.toUpperCase()}⌄`;
  trigger.setAttribute("aria-label", `${copy.trigger}: ${names[current]}`);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "language-prompt-dialog");
  trigger.setAttribute("aria-expanded", "false");
  languageNav.before(trigger);
  languageNav.classList.add("language-switch-enhanced");

  const dialog = document.createElement("dialog");
  dialog.className = "language-prompt";
  dialog.id = "language-prompt-dialog";
  dialog.setAttribute("aria-labelledby", "language-prompt-title");
  const heading = document.createElement("h2");
  heading.id = "language-prompt-title";
  heading.textContent = copy.title;
  const hint = document.createElement("p");
  hint.textContent = copy.hint;
  const options = document.createElement("div");
  options.className = "language-options";
  for (const target of ["es", "en", "pt"]) {
    const link = document.createElement("a");
    link.className = `language-option${target === current ? " is-current" : ""}`;
    link.href = pathFor(target);
    link.lang = target;
    const name = document.createElement("span");
    const code = document.createElement("small");
    name.textContent = names[target];
    code.textContent = target.toUpperCase();
    link.append(name, code);
    link.addEventListener("click", () => saveLanguage(target));
    options.append(link);
  }
  const close = document.createElement("button");
  close.className = "language-continue";
  close.type = "button";
  close.textContent = copy.continue;
  close.addEventListener("click", () => {
    saveLanguage(current);
    dialog.close();
  });
  dialog.append(heading, hint, options, close);
  document.body.append(dialog);

  trigger.addEventListener("click", () => {
    dialog.showModal();
    trigger.setAttribute("aria-expanded", "true");
  });
  dialog.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    try {
      if (!localStorage.getItem("ikari-language")) saveLanguage(current);
    } catch {}
  });
  try {
    if (isHomePage && !localStorage.getItem("ikari-language")) {
      dialog.showModal();
      trigger.setAttribute("aria-expanded", "true");
    }
  } catch {}
}

function localizedText(es, en, pt) {
  const language = document.documentElement.lang.slice(0, 2);
  return language === "en" ? en : language === "pt" ? pt : es;
}

function setupAdBlockNotice() {
  // A local-only bait element checks whether common ad-blocking rules hide it.
  // No network requests, cookies, or personal information are used.
  const bait = document.createElement("div");
  bait.className = "adsbox ad-placement";
  bait.setAttribute("aria-hidden", "true");
  Object.assign(bait.style, { position: "absolute", left: "-10000px", width: "10px", height: "10px" });
  document.body.append(bait);
  requestAnimationFrame(() => {
    const blocked = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
    bait.remove();
    if (!blocked) return;
    try { if (sessionStorage.getItem("ikari-adblock-notice-dismissed") === "1") return; } catch {}

    const language = document.documentElement.lang.slice(0, 2);
    const copy = language === "en"
      ? { message: "💜 IkariTech is a free project. If you use an ad blocker, consider allowing ads on this page. Advertising helps maintain the services and build new tools. Thanks for supporting the project!", close: "Dismiss" }
      : language === "pt"
        ? { message: "💜 IkariTech é um projeto gratuito. Se você usa um bloqueador de anúncios, considere permitir anúncios nesta página. A publicidade ajuda a manter os serviços e criar novas ferramentas. Obrigado por apoiar o projeto!", close: "Fechar" }
        : { message: "💜 IkariTech es un proyecto gratuito. Si utilizas un bloqueador de anuncios, considera permitir la publicidad en esta página. La publicidad ayuda a mantener los servicios y desarrollar nuevas herramientas. ¡Gracias por apoyar el proyecto!", close: "Cerrar" };

    const notice = document.createElement("aside");
    notice.className = "adblock-notice";
    notice.setAttribute("aria-label", language === "en" ? "Support IkariTech" : language === "pt" ? "Apoie a IkariTech" : "Apoya a IkariTech");
    const text = document.createElement("p");
    text.textContent = copy.message;
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = copy.close;
    close.addEventListener("click", () => {
      notice.remove();
      try { sessionStorage.setItem("ikari-adblock-notice-dismissed", "1"); } catch {}
    });
    notice.append(text, close);
    document.body.append(notice);
  });
}

function setupTutorialShortcut() {
  let lastOAt = 0;
  const tutorialLink = document.querySelector('.site-nav a[href*="tutorial.html"], .hero-actions a[href*="tutorial.html"]');
  const tutorialUrl = new URL(tutorialLink?.getAttribute("href") || "tutorial.html", document.baseURI);
  const startGuidedTutorial = () => {
    const start = document.querySelector("[data-recording-start]");
    if (start && !start.hidden) start.click();
    else {
      tutorialUrl.searchParams.set("guided", "1");
      location.href = tutorialUrl.href;
    }
  };

  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
    const key = event.key?.toLowerCase();
    if (event.code === "KeyO" || key === "o") { lastOAt = Date.now(); return; }
    if ((event.code === "KeyP" || key === "p") && !event.repeat && lastOAt > 0 && Date.now() - lastOAt <= 2500) {
      event.preventDefault();
      lastOAt = 0;
      startGuidedTutorial();
    }
  }, true);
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
    if (!Array.isArray(items)) throw new Error("catalog format invalid");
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
    const failure = document.createElement("div");
    failure.className = "notice";
    failure.textContent = localizedText(
      location.protocol === "file:"
        ? "Abre el sitio desde GitHub Pages o un servidor local; los catálogos no cargan desde file://."
        : "No se pudo cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.",
      location.protocol === "file:"
        ? "Open the site through GitHub Pages or a local web server; catalogs cannot load from file://."
        : "The catalog could not load. Check your connection and try again.",
      location.protocol === "file:"
        ? "Abra o site pelo GitHub Pages ou por um servidor local; os catálogos não carregam por file://."
        : "Não foi possível carregar o catálogo. Confira sua conexão e tente novamente."
    );
    const dataLink = document.createElement("a");
    dataLink.href = path;
    dataLink.textContent = localizedText("Abrir los datos del catálogo (JSON)", "Open the catalog data (JSON)", "Abrir os dados do catálogo (JSON)");
    dataLink.style.display = "inline-block";
    dataLink.style.marginTop = "8px";
    failure.append(document.createElement("br"), dataLink);
    if (location.protocol !== "file:") {
      const retry = document.createElement("button");
      retry.className = "button outline";
      retry.type = "button";
      retry.style.marginTop = "10px";
      retry.textContent = localizedText("Intentar de nuevo", "Try again", "Tentar novamente");
      retry.addEventListener("click", () => loadCatalog(path, containerId, options));
      failure.append(document.createElement("br"), retry);
    }
    container.replaceChildren(failure);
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
    if (!Array.isArray(profiles)) throw new Error("profiles format invalid");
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
setupLanguagePrompt();
setupAdBlockNotice();
setupTutorialShortcut();
loadMemoryProfiles();
loadScripts();
