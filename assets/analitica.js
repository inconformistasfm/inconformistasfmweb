/* Analítica de Inconformistas FM (Google Analytics 4) con consentimiento.
   - Solo mide en inconformistasfm.es (no en vistas previas).
   - No carga Google Analytics ni pone cookies hasta que la persona acepta
     en el aviso. Si rechaza, no se carga nada y no se vuelve a preguntar.
   - La elección se guarda en localStorage (sin cookies de seguimiento). */
(function () {
  var ID_GA4 = "G-CWN7FVK70K";
  if (!/^G-[A-Z0-9]+$/.test(ID_GA4)) return;
  if (location.hostname !== "inconformistasfm.es" && location.hostname !== "www.inconformistasfm.es") return;

  var CLAVE = "inconformistas-consentimiento-analitica";
  var eleccion = null;
  try { eleccion = localStorage.getItem(CLAVE); } catch (e) {}

  function cargarGA() {
    if (window.__gaCargado) return;
    window.__gaCargado = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID_GA4;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", ID_GA4, { anonymize_ip: true });
  }
  function evento(nombre, datos) {
    if (window.gtag) gtag("event", nombre, datos || {});
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a,button");
    if (!a) return;
    var href = a.getAttribute && (a.getAttribute("href") || "");
    var texto = (a.textContent || "").trim().slice(0, 60);
    if (/archive\.org/i.test(href)) evento("escuchar_archive", { enlace: href });
    else if (/ivoox/i.test(href)) evento("escuchar_ivoox", { enlace: href });
    else if (/spotify/i.test(href)) evento("escuchar_spotify", { enlace: href });
    else if (/instagram|tiktok|facebook|twitter|x\.com|youtube/i.test(href)) evento("clic_red_social", { enlace: href });
    else if (/compartir/i.test(texto)) evento("compartir_programa", { pagina: location.pathname });
  });
  document.addEventListener("play", function (e) {
    if (e.target && e.target.tagName === "AUDIO") evento("escuchar_directo", { pagina: location.pathname });
  }, true);

  function borrarCookiesGA() {
    document.cookie.split(";").forEach(function (c) {
      var nombre = c.split("=")[0].trim();
      if (/^_ga/.test(nombre)) {
        document.cookie = nombre + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        document.cookie = nombre + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.inconformistasfm.es";
      }
    });
  }
  // Botón permanente para cambiar la elección en cualquier momento
  function botonCookies() {
    if (!document.body || document.getElementById("boton-cookies")) return;
    var b = document.createElement("button");
    b.id = "boton-cookies"; b.type = "button"; b.textContent = "Cookies";
    b.setAttribute("aria-label", "Configurar cookies de analítica");
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:9998;padding:8px 14px;border-radius:999px;border:2px solid #222;background:#fff8ec;color:#222;font-weight:700;cursor:pointer;font-family:inherit";
    b.addEventListener("click", function () {
      try { localStorage.removeItem(CLAVE); } catch (e) {}
      mostrarAviso();
    });
    document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", botonCookies);
  else botonCookies();

  function mostrarAviso() {
    if (!document.body || document.getElementById("aviso-cookies")) return;
    var caja = document.createElement("div");
    caja.id = "aviso-cookies";
    caja.setAttribute("role", "dialog");
    caja.setAttribute("aria-label", "Aviso de cookies de analítica");
    caja.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#fff8ec;color:#222;border:2px solid #222;border-radius:16px;padding:16px;font-family:inherit;box-shadow:0 8px 30px rgba(0,0,0,.25)";
    caja.innerHTML =
      '<p style="margin:0 0 12px;line-height:1.45">Usamos cookies de Google Analytics para saber cuánta gente nos escucha y desde dónde llega. ' +
      'Solo se activan si aceptas. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacidad de Google</a>.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" id="cookies-aceptar" style="flex:1;min-width:130px;padding:12px;border-radius:999px;border:2px solid #222;background:#ffd23f;font-weight:700;cursor:pointer">Aceptar</button>' +
      '<button type="button" id="cookies-rechazar" style="flex:1;min-width:130px;padding:12px;border-radius:999px;border:2px solid #222;background:#fff;font-weight:700;cursor:pointer">Rechazar</button></div>';
    document.body.appendChild(caja);
    function guardar(valor) {
      try { localStorage.setItem(CLAVE, valor); } catch (e) {}
      caja.remove();
      if (valor === "aceptado") cargarGA();
      else if (window.__gaCargado) { borrarCookiesGA(); location.reload(); }
    }
    document.getElementById("cookies-aceptar").addEventListener("click", function () { guardar("aceptado"); });
    document.getElementById("cookies-rechazar").addEventListener("click", function () { guardar("rechazado"); });
  }
  if (eleccion === "aceptado") cargarGA();
  else if (eleccion !== "rechazado") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mostrarAviso);
    else mostrarAviso();
  }
})();
