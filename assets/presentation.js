(() => {
  const requestedLanguage = new URLSearchParams(location.search).get("lang");
  const language = ["es", "en", "pt"].includes(requestedLanguage) ? requestedLanguage : "es";
  document.documentElement.lang = language;
  const words = {
    es: { strapline: "IDEAS CURIOSAS · PROYECTOS REALES", exit: "Salir de la presentación ↗", kicker1: "Proyectos · Guías · Comunidad", title1: "Un rincón para crear, probar y compartir.", body1: "Ikari convierte la curiosidad en herramientas y guías claras. Empieza por Minecraft y descubre qué puedes construir.", tag1: "SERVIDORES", tag2: "PLUGINS Y MODS", tag3: "HECHO CON CURIOSIDAD", kicker2: "01 · Un comienzo ordenado", title2: "Cada proyecto empieza con una buena base.", body2: "Una carpeta clara, la versión correcta y los archivos en su sitio hacen que el primer arranque sea mucho más sencillo.", kicker3: "02 · Herramientas para avanzar", title3: "Lo necesario, sin perderse entre pestañas.", body3: "Recursos pensados para resolver una tarea concreta y volver a lo divertido: crear.", card1: "Servidores", cardbody1: "Perfiles de memoria y lanzadores para cada sistema.", card2: "Mods y plugins", cardbody2: "Catálogos y compatibilidad para elegir mejor.", card3: "Nexo local", cardbody3: "Un panel privado para administrar Paper.", kicker4: "03 · Aprender a tu ritmo", title4: "Guías claras. Pasos pequeños. Más confianza.", body4: "Desde preparar Java hasta revisar la EULA: cada paso explica qué hacer y qué comprobar antes de continuar.", tutorial: "Explorar el tutorial ↗", kicker5: "Tu siguiente paso empieza aquí", title5: "¿Qué te gustaría crear?", body5: "Explora Ikari, prueba una herramienta y comparte lo que estás construyendo. La comunidad está para acompañarte.", home: "Descubrir los proyectos ↗", next: "Siguiente →", fullscreen: "Pantalla completa ⛶", hint: "← → AVANZAR · ESPACIO · H CONTROLES" },
    en: { strapline: "CURIOUS IDEAS · REAL PROJECTS", exit: "Exit presentation ↗", kicker1: "Projects · Guides · Community", title1: "A place to create, explore and share.", body1: "Ikari turns curiosity into helpful tools and clear guides. Start with Minecraft and see what you can build.", tag1: "SERVERS", tag2: "PLUGINS & MODS", tag3: "MADE WITH CURIOSITY", kicker2: "01 · A clear start", title2: "Every project starts with a solid setup.", body2: "A tidy folder, the right version and files in the right place make that first launch much easier.", kicker3: "02 · Tools to keep moving", title3: "What you need, without losing track.", body3: "Resources built to help you solve one task and get back to the fun part: creating.", card1: "Servers", cardbody1: "Memory profiles and launchers for each system.", card2: "Mods & plugins", cardbody2: "Catalogs and compatibility details to help you choose.", card3: "Nexo local", cardbody3: "A private panel for managing Paper.", kicker4: "03 · Learn at your pace", title4: "Clear guides. Small steps. More confidence.", body4: "From setting up Java to reviewing the EULA, each step explains what to do and what to check before moving on.", tutorial: "Explore the tutorial ↗", kicker5: "Your next step starts here", title5: "What would you like to create?", body5: "Explore Ikari, try a tool and share what you are building. The community is here to help along the way.", home: "Explore the projects ↗", next: "Next →", fullscreen: "Fullscreen ⛶", hint: "← → NAVIGATE · SPACE · H HIDE UI" },
    pt: { strapline: "IDEIAS CURIOSAS · PROJETOS REAIS", exit: "Sair da apresentação ↗", kicker1: "Projetos · Guias · Comunidade", title1: "Um lugar para criar, explorar e compartilhar.", body1: "A Ikari transforma curiosidade em ferramentas úteis e guias claros. Comece por Minecraft e veja o que pode construir.", tag1: "SERVIDORES", tag2: "PLUGINS E MODS", tag3: "FEITO COM CURIOSIDADE", kicker2: "01 · Um começo organizado", title2: "Todo projeto começa com uma boa base.", body2: "Uma pasta organizada, a versão certa e os arquivos no lugar tornam o primeiro início muito mais simples.", kicker3: "02 · Ferramentas para seguir em frente", title3: "O que você precisa, sem se perder.", body3: "Recursos pensados para resolver uma tarefa e voltar à parte divertida: criar.", card1: "Servidores", cardbody1: "Perfis de memória e scripts para cada sistema.", card2: "Mods e plugins", cardbody2: "Catálogos e compatibilidade para escolher melhor.", card3: "Nexo local", cardbody3: "Um painel privado para administrar o Paper.", kicker4: "03 · Aprenda no seu ritmo", title4: "Guias claros. Passos pequenos. Mais confiança.", body4: "De preparar o Java a revisar a EULA: cada etapa explica o que fazer e o que conferir antes de continuar.", tutorial: "Explorar o tutorial ↗", kicker5: "Seu próximo passo começa aqui", title5: "O que você gostaria de criar?", body5: "Explore a Ikari, experimente uma ferramenta e compartilhe o que está criando. A comunidade está aqui para ajudar.", home: "Conhecer os projetos ↗", next: "Próximo →", fullscreen: "Tela cheia ⛶", hint: "← → NAVEGAR · ESPAÇO · H OCULTAR" }
  }[language];
  document.querySelectorAll("[data-copy]").forEach((node) => { const key = node.dataset.copy; if (words[key]) node.textContent = words[key]; });
  const homePath = language === "en" ? "en/index.html" : language === "pt" ? "pt/index.html" : "index.html";
  document.querySelectorAll("[data-home]").forEach((link) => { link.href = homePath; });
  const tutorial = document.querySelector("[data-tutorial]");
  if (tutorial) tutorial.href = language === "en" ? "en/tutorial.html" : language === "pt" ? "pt/tutorial.html" : "tutorial.html";
  document.querySelector(".presentation-deck")?.setAttribute("aria-label", language === "en" ? "Ikari presentation" : language === "pt" ? "Apresentação da Ikari" : "Presentación de Ikari");
  document.querySelector(".presentation-controls")?.setAttribute("aria-label", language === "en" ? "Presentation controls" : language === "pt" ? "Controles da apresentação" : "Controles de presentación");
  document.querySelector('[data-deck="previous"]')?.setAttribute("aria-label", language === "en" ? "Previous slide" : language === "pt" ? "Slide anterior" : "Diapositiva anterior");
  document.querySelector('[data-deck="next"]')?.setAttribute("aria-label", language === "en" ? "Next slide" : language === "pt" ? "Próximo slide" : "Siguiente diapositiva");
  const slides = [...document.querySelectorAll("[data-slide]")];
  if (!slides.length) return;
  const previous = document.querySelector('[data-deck="previous"]');
  const next = document.querySelector('[data-deck="next"]');
  const counter = document.querySelector("[data-deck-counter]");
  const progress = document.querySelector("[data-deck-progress]");
  const dots = document.querySelector("[data-deck-dots]");
  const lang = language;
  const copy = lang === "en" ? { previous: "Previous", next: "Next", full: "Fullscreen", exit: "Exit fullscreen" } : lang === "pt" ? { previous: "Anterior", next: "Próximo", full: "Tela cheia", exit: "Sair da tela cheia" } : { previous: "Anterior", next: "Siguiente", full: "Pantalla completa", exit: "Salir de pantalla completa" };
  let current = 0;
  const go = (index) => {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    if (counter) counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    if (progress) progress.style.width = `${((current + 1) / slides.length) * 100}%`;
    if (previous) previous.disabled = current === 0;
    if (next) next.disabled = current === slides.length - 1;
    dots?.querySelectorAll("button").forEach((dot, i) => dot.setAttribute("aria-current", i === current ? "step" : "false"));
  };
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch { document.querySelector('[data-deck="fullscreen"]').title = lang === "en" ? "Fullscreen is unavailable in this browser" : lang === "pt" ? "Tela cheia indisponível neste navegador" : "Pantalla completa no disponible en este navegador"; }
  };
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "deck-dot";
    dot.setAttribute("aria-label", lang === "en" ? `Go to slide ${i + 1}` : lang === "pt" ? `Ir para o slide ${i + 1}` : `Ir a la diapositiva ${i + 1}`);
    dot.addEventListener("click", () => go(i));
    dots?.append(dot);
  });
  previous?.addEventListener("click", () => go(current - 1));
  next?.addEventListener("click", () => go(current + 1));
  document.querySelector('[data-deck="fullscreen"]')?.addEventListener("click", toggleFullscreen);
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    if (["ArrowRight", "PageDown", " "].includes(event.key)) { event.preventDefault(); go(current + 1); }
    if (["ArrowLeft", "PageUp"].includes(event.key)) { event.preventDefault(); go(current - 1); }
    if (event.key === "Home") go(0);
    if (event.key === "End") go(slides.length - 1);
    if (event.key.toLowerCase() === "f") toggleFullscreen();
    if (event.key.toLowerCase() === "h") document.body.classList.toggle("deck-clean");
  });
  go(0);
})();
