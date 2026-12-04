(() => {
  const start = document.querySelector("[data-recording-start]");
  const main = document.querySelector("main#main");
  if (!start || !main) return;
  const language = document.documentElement.lang.slice(0, 2);
  const text = language === "en"
    ? { title: "Step-by-step tutorial", close: "Exit", previous: "Previous", next: "Next", full: "Fullscreen", chapter: "Step", tip: "← → navigate · F fullscreen · Esc exit" }
    : language === "pt"
      ? { title: "Tutorial passo a passo", close: "Sair", previous: "Anterior", next: "Próximo", full: "Tela cheia", chapter: "Etapa", tip: "← → avançar · F tela cheia · H ocultar controles · Esc sair" }
      : { title: "Tutorial paso a paso", close: "Salir", previous: "Anterior", next: "Siguiente", full: "Pantalla completa", chapter: "Paso", tip: "← → avanzar · F pantalla completa · Esc salir" };
  const chapters = [];
  const intro = [...main.children].filter((node) => node.matches(".eyebrow, h1, p.lead"));
  if (intro.length) chapters.push(intro);
  const fileMap = main.querySelector(".folder-map");
  if (fileMap) chapters.push([fileMap]);
  main.querySelectorAll(".steps > .step").forEach((step) => chapters.push([step]));
  [...main.children].filter((node) => node.matches("section.section") && !node.classList.contains("folder-map") && !node.querySelector(".steps")).forEach((section) => chapters.push([section]));
  if (!chapters.length) return;

  const overlay = document.createElement("div");
  overlay.className = "recording-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", text.title);
  overlay.innerHTML = `<header class="recording-header"><a class="recording-brand" href="index.html"><span class="recording-brand-mark">I</span> IKARI <span class="recording-header-title">${text.title}</span></a><span class="recording-counter" data-recording-counter></span><button class="recording-control recording-close" type="button" data-recording-close>${text.close} <kbd>Esc</kbd></button></header><div class="recording-stage"><div class="recording-content" data-recording-content tabindex="-1"></div></div><footer class="recording-footer"><span class="recording-tip">${text.tip}</span><div class="recording-progress"><span data-recording-progress></span></div><div class="recording-buttons"><button class="recording-control" type="button" data-recording-previous>${text.previous}</button><button class="recording-control recording-fullscreen" type="button" data-recording-fullscreen>${text.full} <kbd>F</kbd></button><button class="recording-control recording-next" type="button" data-recording-next>${text.next} <kbd>→</kbd></button></div></footer>`;
  document.body.append(overlay);
  const content = overlay.querySelector("[data-recording-content]");
  const counter = overlay.querySelector("[data-recording-counter]");
  const progress = overlay.querySelector("[data-recording-progress]");
  let current = 0;
  let previousFocus;
  const clearIds = (node) => { if (node.removeAttribute) node.removeAttribute("id"); node.querySelectorAll?.("[id]").forEach((child) => child.removeAttribute("id")); };
  const render = () => {
    content.replaceChildren();
    chapters[current].forEach((source) => {
      const clone = source.cloneNode(true);
      clearIds(clone);
      content.append(clone);
    });
    counter.textContent = `${text.chapter} ${String(current + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
    progress.style.width = `${((current + 1) / chapters.length) * 100}%`;
    overlay.querySelector("[data-recording-previous]").disabled = current === 0;
    overlay.querySelector("[data-recording-next]").disabled = current === chapters.length - 1;
  };
  const close = () => {
    overlay.hidden = true;
    overlay.classList.remove("clean-ui");
    document.body.classList.remove("recording-mode");
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    previousFocus?.focus();
  };
  const open = () => {
    previousFocus = document.activeElement;
    current = 0;
    render();
    overlay.hidden = false;
    document.body.classList.add("recording-mode");
    content.focus();
  };
  const move = (step) => { current = Math.max(0, Math.min(chapters.length - 1, current + step)); render(); };
  start.hidden = false;
  start.addEventListener("click", open);
  overlay.querySelector("[data-recording-close]").addEventListener("click", close);
  overlay.querySelector("[data-recording-previous]").addEventListener("click", () => move(-1));
  overlay.querySelector("[data-recording-next]").addEventListener("click", () => move(1));
  overlay.querySelector("[data-recording-fullscreen]").addEventListener("click", async () => {
    try { if (!document.fullscreenElement) await overlay.requestFullscreen(); else await document.exitFullscreen(); } catch {}
  });
  document.addEventListener("keydown", (event) => {
    if (overlay.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") { close(); return; }
    if (event.key === "ArrowRight" || event.key === "PageDown") { event.preventDefault(); move(1); }
    if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); move(-1); }
    if (event.key.toLowerCase() === "f") overlay.querySelector("[data-recording-fullscreen]").click();
    if (event.key.toLowerCase() === "h") overlay.classList.toggle("clean-ui");
  });
  if (new URLSearchParams(location.search).get("guided") === "1") open();
})();
