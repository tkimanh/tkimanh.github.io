/**
 * Suivi d'audience du portfolio avec Umami.
 * Aucun script ni événement n'est chargé tant que websiteId est vide.
 */
(function () {
  const config = window.PORTFOLIO_ANALYTICS || {};
  if (!config.websiteId || !config.scriptUrl || window.location.hostname !== config.domain) return;

  const pendingEvents = [];
  const track = (name, data) => {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(name, data);
    } else {
      pendingEvents.push([name, data]);
    }
  };

  const script = document.createElement("script");
  script.defer = true;
  script.src = config.scriptUrl;
  script.dataset.websiteId = config.websiteId;
  script.dataset.domains = config.domain;
  script.dataset.doNotTrack = "true";
  script.dataset.excludeSearch = "true";
  script.addEventListener("load", () => {
    while (pendingEvents.length && window.umami && typeof window.umami.track === "function") {
      const [name, data] = pendingEvents.shift();
      window.umami.track(name, data);
    }
  });
  document.head.appendChild(script);

  // Mesure les profondeurs de lecture une seule fois par chargement de page.
  const milestones = [25, 50, 75, 90];
  const sent = new Set();
  let scheduled = false;

  const measureScroll = () => {
    scheduled = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const depth = Math.min(100, Math.round((window.scrollY / scrollable) * 100));

    milestones.forEach((milestone) => {
      if (depth >= milestone && !sent.has(milestone)) {
        sent.add(milestone);
        track("Scroll depth", { percent: milestone });
      }
    });
  };

  window.addEventListener("scroll", () => {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(measureScroll);
    }
  }, { passive: true });

  window.addEventListener("pageshow", measureScroll);
})();
