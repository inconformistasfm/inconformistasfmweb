/* Analítica de Inconformistas FM (Google Analytics 4)
   PARA ACTIVARLA: crea una propiedad GA4 para inconformistasfm.es y pega aquí
   tu ID de medición (empieza por G-). Mientras esté vacío, no se carga nada
   ni se envía ningún dato. Ver ANALITICA.md. */
(function () {
  var ID_GA4 = "G-CWN7FVK70K"; // <-- pega aquí tu ID, ejemplo: "G-XXXXXXXXXX"
  if (!/^G-[A-Z0-9]+$/.test(ID_GA4)) return;
  if (location.hostname !== "inconformistasfm.es" && location.hostname !== "www.inconformistasfm.es") return; // solo mide en la web real, no en vistas previas
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID_GA4;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", ID_GA4, { anonymize_ip: true });
  // Eventos útiles para saber qué trae oyentes
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a,button");
    if (!a) return;
    var href = a.getAttribute && (a.getAttribute("href") || "");
    var texto = (a.textContent || "").trim().slice(0, 60);
    if (/ivoox/i.test(href)) gtag("event", "escuchar_ivoox", { enlace: href });
    else if (/spotify/i.test(href)) gtag("event", "escuchar_spotify", { enlace: href });
    else if (/instagram|tiktok|facebook|twitter|x\.com|youtube/i.test(href)) gtag("event", "clic_red_social", { enlace: href });
    else if (/compartir/i.test(texto)) gtag("event", "compartir_programa", { pagina: location.pathname });
  });
  document.addEventListener("play", function (e) {
    if (e.target && e.target.tagName === "AUDIO") gtag("event", "escuchar_directo", { pagina: location.pathname });
  }, true);
})();
