const $ = s => document.querySelector(s);
const id = document.body.dataset.app;
const raiz = document.body.dataset.raiz || "";
const local = location.protocol === "file:";
const enGithub = /(^|\.)github\.io$/i.test(location.hostname);
const ruta = p => /^(https?:|data:)/.test(p) ? p : raiz + p.replace(/^\//, "");
const pagina = p => raiz + p + (local ? "index.html" : "");
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icono = (a, k) => `<div class="icono" style="--c:${a.color};view-transition-name:icono-${k}">${
  a.icono ? `<img src="${ruta(a.icono)}" alt="">` : esc(a.nombre[0])}</div>`;
const media = r => r.length ? (r.reduce((s, x) => s + x.estrellas, 0) / r.length).toFixed(1) : "–";
const estrellas = n => "★".repeat(n) + "☆".repeat(5 - n);
const tsResena = r => {
  if (r.creado) { const t = Date.parse(r.creado); if (!isNaN(t)) return t; }
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r.fecha || "");
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0;
};
const ordenar = l => l.slice().sort((a, b) => b.estrellas - a.estrellas || tsResena(b) - tsResena(a));
const fechaTexto = r => r.fecha || (r.creado ? new Date(r.creado).toLocaleDateString("es-ES") : "");
const claveResena = x => x.nombre + "|" + x.estrellas + "|" + (x.texto || "");
const RESPUESTAS = {
  onespot: [{
    id: 12,
    nombre: "Robert",
    creado: "2026-12-23T19:11:43.880-04:00",
    autor: "jgto",
    rol: "Desarrollador",
    html: `En los <b>últimos parches</b> se corrige grandemente esto; se intenta limpiar las etiquetas de las canciones para que queden lo más limpias posibles y el motor las detecte bien (por ejemplo, ahora limpia algo así como <b>Bad_BunnyVEVO - 120 (Video Oficial) (MP3_160K)</b> y lo deja más limpio como <b>Bad Bunny - 120</b>), lo que permite que se detecte la canción original. Y <b>(IMPORTANTE)</b>: si tienes los <b>3 interruptores en Ajustes activados</b> de corrección de canciones y estás conectado a internet (mientras más estable la conexión, más rápido), la canción <b>automáticamente corregirá tanto portada como título y todos sus datos</b>. También tienes la opción de <b>revertirlo en "Detalles"</b> si lo deseas. Cualquier cosa <b>escríbemelo por IG</b>. <b>También revisa que tengas la app actualizada</b>.`,
    enlace: { texto: "Escríbeme por Instagram", url: "https://www.instagram.com/_.jgto" }
  }]
};
const coincideRespuesta = (x, r) => (x.id && Number(x.id) === r.id) || (x.nombre === r.nombre && x.creado === r.creado);
const respuestaDe = x => (RESPUESTAS[id] || []).find(r => coincideRespuesta(x, r));
const htmlRespuesta = x => {
  const r = respuestaDe(x);
  if (!r) return "";
  return `<div class="respuesta"><div class="respuesta-cabeza"><b>${esc(r.autor)}</b><small>${esc(r.rol)}</small></div><p>${r.html}</p>${r.enlace ? `<a class="respuesta-enlace" href="${esc(r.enlace.url)}" target="_blank" rel="noopener noreferrer">${esc(r.enlace.texto)}</a>` : ""}</div>`;
};
const datosDispositivo = () => ({
  ua: navigator.userAgent,
  idioma: navigator.language,
  plataforma: navigator.platform,
  zona: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone,
  nucleos: navigator.hardwareConcurrency,
  memoria: navigator.deviceMemory,
  pantalla: [screen.width, screen.height, window.devicePixelRatio || 1],
  tactil: navigator.maxTouchPoints > 0
});
const sesion = (() => {
  const clave = "sc_sesion";
  try {
    const ahora = Date.now();
    const guardada = JSON.parse(sessionStorage.getItem(clave) || "null");
    if (guardada && guardada.id && ahora - guardada.ts < 1800000) {
      sessionStorage.setItem(clave, JSON.stringify({ id: guardada.id, ts: ahora }));
      return guardada.id;
    }
    const nueva = (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : ahora.toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(clave, JSON.stringify({ id: nueva, ts: ahora }));
    return nueva;
  } catch {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
})();
const appEvento = id || "inicio";
const cuerpoEvento = (tipo, detalle) => JSON.stringify({
  tipo, app: appEvento, sesion,
  detalle: detalle || {},
  dispositivo: datosDispositivo()
});
function evento(tipo, detalle) {
  if (!TIENDA.resenas || local) return;
  try {
    fetch(TIENDA.resenas + "/evento", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: cuerpoEvento(tipo, detalle),
      keepalive: true
    }).catch(() => {});
  } catch {}
}
function eventoBeacon(tipo, detalle) {
  if (!TIENDA.resenas || local) return;
  try {
    const cuerpo = cuerpoEvento(tipo, detalle);
    if (navigator.sendBeacon && navigator.sendBeacon(TIENDA.resenas + "/evento", new Blob([cuerpo], { type: "text/plain;charset=UTF-8" }))) return;
    fetch(TIENDA.resenas + "/evento", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: cuerpo,
      keepalive: true
    }).catch(() => {});
  } catch {}
}
evento("visita", { ruta: location.pathname, referente: document.referrer || "" });

if (!id) inicio(); else ficha(APPS[id]);

function inicio() {
  $("#app").innerHTML = `
  <header class="hero"><h1>${esc(TIENDA.nombre)}</h1><p>${esc(TIENDA.info)}</p></header>
  <section class="lista">${Object.entries(APPS).map(([k, a]) => `
    <a class="tarjeta" href="${pagina(k + "/")}" style="--c:${a.color}">
      ${icono(a, k)}<div><h2>${esc(a.nombre)}</h2><p>${esc(a.corta)}</p>
      <small>${esc(a.categoria)}, ${a.mb} MB</small></div></a>`).join("")}</section>`;
  document.querySelectorAll(".tarjeta").forEach(t => {
    t.onpointermove = e => {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.transform = `perspective(600px) rotateY(${(x - .5) * 10}deg) rotateX(${(.5 - y) * 10}deg)`;
      t.style.setProperty("--x", x * 100 + "%"); t.style.setProperty("--y", y * 100 + "%");
    };
    t.onpointerleave = t.onpointercancel = () => t.style.transform = "";
  });
}

function ficha(a) {
  document.title = a.nombre;
  document.body.style.setProperty("--c", a.color);
  let todas = ordenar(a.reviews.map(x => ({ ...x })));
  let verTodas = false, selEstrellas = 0;
  const shots = a.capturas.length
    ? a.capturas.map(s => `<img src="${ruta(s)}" alt="Captura de ${esc(a.nombre)}" loading="lazy" decoding="async">`)
    : [1, 2, 3].map(n => `<div class="hueco">Captura ${n}</div>`);
  $("#app").innerHTML = `
  <nav><a href="${pagina("") || "./"}" aria-label="Volver">←</a><button id="compartir">Compartir</button></nav>
  <header class="cabeza">${icono(a, id)}<div><h1>${esc(a.nombre)}</h1>
    <b>${esc(TIENDA.dev)}</b><small>${esc(a.categoria)}</small></div></header>
  <div class="datos"><div><b id="nota">${media(todas)} ★</b></div>
    <div><b>${a.mb} MB</b><small>Tamaño</small></div><div><b>${esc(a.version)}</b><small>Versión</small></div></div>
  <button id="boton" class="instalar">Instalar</button>
  <p id="estado" role="status"></p>
  <div class="capturas">${shots.join("")}</div>
  <h2>Acerca de esta app</h2><p class="texto">${esc(a.descripcion)}</p>
  <h2>Novedades</h2><p class="texto">${esc(a.novedades)}</p>
  <h2>Información</h2><p>Actualizado: ${esc(a.actualizado)}<br>Requiere Android ${esc(a.android)}</p>
  <h2>Opiniones</h2>
  <div id="opiniones"></div>
  <form id="formresena" class="resena">
    <h3>Deja una reseña</h3>
    <div class="estrellas" role="group" aria-label="Estrellas">
      ${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}" class="estrella" aria-label="${n} estrella${n > 1 ? "s" : ""}">★</button>`).join("")}
    </div>
    <input name="nombre" maxlength="40" placeholder="Tu nombre (obligatorio)" required autocomplete="nickname" aria-label="Tu nombre">
    <textarea name="texto" maxlength="600" rows="3" placeholder="Comenta algo (opcional)" aria-label="Tu opinión"></textarea>
    <button type="submit" class="enviar">Publicar opinión</button>
  </form>
  <p id="estresena" role="status"></p>
  ${id === "onespot" ? `<div class="uptodown"><a href="https://onespot.uptodown.com/android" title="Descargar OneSpot" target="_blank" rel="noopener noreferrer"><img src="https://stc.utdstc.com/img/mediakit/download-aao-big-w.png" alt="Descargar OneSpot" width="172" height="61" decoding="async"></a></div>` : ""}`;

  const pintar = () => {
    const vis = verTodas ? todas : todas.slice(0, 2);
    $("#nota").textContent = media(todas) + " ★";
    $("#opiniones").innerHTML = `
  <div class="resumen"><strong>${media(todas)}</strong><div>${[5,4,3,2,1].map(n => `
    <div class="fila">${n}<i><s style="--w:${todas.length ? todas.filter(x => x.estrellas === n).length / todas.length : 0}"></s></i></div>`).join("")}</div></div>
  ${vis.map(x => `<article><b>${esc(x.nombre)}</b><div class="stars">${estrellas(x.estrellas)} <small>${esc(fechaTexto(x))}</small></div>
    ${x.texto ? `<p class="texto">${esc(x.texto)}</p>` : ""}${htmlRespuesta(x)}</article>`).join("") || "<p>Todavía no hay opiniones.</p>"}
  ${todas.length > 2 ? `<button type="button" id="vertodas" class="vertodas">${verTodas ? "Mostrar solo las destacadas" : `Mostrar todas (${todas.length})`}</button>` : ""}`;
    requestAnimationFrame(() => { const r = $("#opiniones .resumen"); if (r) r.classList.add("visto"); });
    const b = $("#vertodas");
    if (b) b.onclick = () => { verTodas = !verTodas; pintar(); };
  };
  pintar();

  const guardarCache = () => { try { localStorage.setItem("sc_resenas_" + id, JSON.stringify(todas)); } catch {} };
  const leerCache = () => { try { const l = JSON.parse(localStorage.getItem("sc_resenas_" + id) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
  const sumarResenas = lista => {
    const claves = new Set(todas.map(claveResena));
    let cambio = false;
    for (const x of lista || []) {
      if (!x || (x.app && x.app !== id)) continue;
      const k = claveResena(x);
      if (!claves.has(k)) { claves.add(k); todas.push(x); cambio = true; }
    }
    if (cambio) { todas = ordenar(todas); pintar(); }
  };
  sumarResenas(leerCache());

  const estrellasBtns = document.querySelectorAll(".estrella");
  estrellasBtns.forEach(b => b.onclick = () => {
    selEstrellas = +b.dataset.n;
    estrellasBtns.forEach(x => x.classList.toggle("on", +x.dataset.n <= selEstrellas));
  });

  $("#formresena").onsubmit = async ev => {
    ev.preventDefault();
    const e = $("#estresena"), f = ev.target;
    const nombre = f.elements.nombre.value.trim();
    if (!nombre) return void (e.textContent = "Escribe tu nombre para publicar.");
    if (!selEstrellas) return void (e.textContent = "Elige de 1 a 5 estrellas.");
    if (!TIENDA.resenas) return void (e.textContent = "Las opiniones no están disponibles ahora.");
    const btn = f.querySelector(".enviar");
    btn.disabled = true; e.textContent = "Publicando...";
    try {
      const r = await fetch(TIENDA.resenas + "/resenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ app: id, nombre, estrellas: selEstrellas, texto: f.elements.texto.value, dispositivo: datosDispositivo() })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { e.textContent = d.error || "No se pudo publicar."; return; }
      todas = ordenar([...todas, d.resena]);
      selEstrellas = 0; f.reset();
      estrellasBtns.forEach(x => x.classList.remove("on"));
      pintar();
      guardarCache();
      e.textContent = "Gracias, tu opinión se publicó.";
    } catch {
      e.textContent = "No se pudo enviar. Revisa tu conexión.";
    } finally {
      btn.disabled = false;
    }
  };

  if (TIENDA.resenas && !local) (async () => {
    const ctl = new AbortController();
    const tiempo = setTimeout(() => ctl.abort(), 5000);
    try {
      const r = await fetch(TIENDA.resenas + "/resenas?app=" + encodeURIComponent(id), { cache: "no-store", signal: ctl.signal });
      clearTimeout(tiempo);
      if (!r.ok) throw new Error("http");
      const d = await r.json();
      sumarResenas(d.resenas || []);
      guardarCache();
    } catch {
      clearTimeout(tiempo);
      try {
        const r = await fetch(ruta("assets/resenas.json?v=46"), { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        sumarResenas((d.resenas || []).filter(x => x.app === id));
        guardarCache();
      } catch {}
    }
  })();

  $("#boton").onclick = () => descargar(a);
  $("#compartir").onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.nombre, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("#estado").textContent = "Enlace copiado"; }
    } catch {}
  };
  if (id === "onespot") setTimeout(() => avisoNuevaVersion(a), 450);
}

let control = null, listo = null, descarga = null;

const detalleDescarga = (d, extra) => ({
  origen: d.origen,
  archivo: d.archivo,
  bytes: d.bytes,
  total: d.total || 0,
  porcentaje: d.total ? Math.min(100, Math.round(d.bytes / d.total * 100)) : 0,
  duracion_ms: Math.round(performance.now() - d.inicio),
  ...extra
});

async function descargar(a) {
  const b = $("#boton"), e = $("#estado");
  if (control) return control.abort();
  if (listo) return guardar();
  if (a.github === "#") return void (e.textContent = "Proyecto aun en desarrollo, mantente atento.");
  if (a.github.includes("USUARIO/REPO")) return void (e.textContent = "Problemas con el enlace de descarga original");
  if (local) return directa(a);
  const origen = enGithub ? (a.archivo ? ruta(a.archivo) : "") : raiz + "descargar/" + id;
  const archivo = (a.archivo || a.github).split("/").pop();
  if (!origen) {
    eventoBeacon("descarga_directa", { motivo: "sin_archivo_local", archivo });
    return directa(a);
  }
  const ctl = new AbortController();
  control = ctl;
  const d = {
    inicio: performance.now(), bytes: 0, total: 0, estimado: false,
    origen: enGithub ? "github" : "espejo", archivo, leyendo: false, cerrada: false
  };
  descarga = d;
  evento("inicio_descarga", { origen: d.origen, archivo });
  b.classList.add("bajando"); b.textContent = "Cancelar";
  let termino = false;
  try {
    const r = await fetch(origen, { signal: ctl.signal });
    if (!r.ok) {
      const x = new Error("HTTP " + r.status);
      x.motivo = "http"; x.http = r.status; x.estado_http = r.statusText || "";
      throw x;
    }
    const tipoContenido = r.headers.get("content-type") || "";
    if (tipoContenido.includes("text/html")) {
      const x = new Error("El servidor devolvio HTML en vez del APK");
      x.motivo = "respuesta_html"; x.http = r.status; x.content_type = tipoContenido;
      throw x;
    }
    if (!r.body) {
      const x = new Error("Respuesta sin cuerpo");
      x.motivo = "sin_cuerpo"; x.http = r.status;
      throw x;
    }
    const largo = +r.headers.get("content-length") || 0;
    d.total = largo || a.mb * 1048576;
    d.estimado = !largo;
    const lector = r.body.getReader(), trozos = [];
    d.leyendo = true;
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      trozos.push(value); d.bytes += value.length;
      const p = Math.min(d.bytes / d.total, .99);
      b.style.setProperty("--p", p);
      e.textContent = `Descargando: ${Math.round(p * 100)}% (${(d.bytes / 1048576).toFixed(1)} MB)`;
    }
    d.leyendo = false;
    let url;
    try {
      url = URL.createObjectURL(new Blob(trozos, { type: "application/vnd.android.package-archive" }));
    } catch (x) {
      const y = new Error(x && x.message ? x.message : "No se pudo preparar el archivo");
      y.motivo = "memoria"; y.nombre_error = x && x.name ? x.name : "Error";
      throw y;
    }
    termino = true;
    descarga = null; control = null;
    listo = { url, nombre: archivo };
    evento("descarga_completa", detalleDescarga(d, { porcentaje: 100, estimado: d.estimado }));
    b.style.setProperty("--p", 1); b.textContent = "Guardar otra vez";
    guardar();
    setTimeout(() => avisoInstalar(a), 500);
  } catch (err) {
    if (d.cerrada) return;
    descarga = null; control = null;
    b.classList.remove("bajando"); b.textContent = "Instalar"; b.style.setProperty("--p", 0);
    const mensaje = String(err && err.message || err || "Error desconocido").slice(0, 200);
    const nombreError = String(err && err.name || "Error");
    const motivo = String(err && err.motivo || "red");
    if (err && err.name === "AbortError") {
      evento("descarga_cancelada", detalleDescarga(d, { motivo: "usuario", mensaje: "Cancelada por el usuario" }));
      e.textContent = "Descarga cancelada";
      return;
    }
    const extra = { motivo, mensaje, nombre_error: nombreError };
    if (err && err.http) extra.http = err.http;
    if (err && err.estado_http) extra.estado_http = String(err.estado_http).slice(0, 80);
    if (err && err.content_type) extra.content_type = String(err.content_type).slice(0, 120);
    if (d.leyendo) evento("descarga_interrumpida", detalleDescarga(d, extra));
    else evento("descarga_error", detalleDescarga(d, extra));
    const respaldo = enGithub || motivo === "http" || motivo === "respuesta_html" || motivo === "sin_cuerpo";
    if (respaldo) {
      eventoBeacon("descarga_directa", {
        motivo, archivo, origen: d.origen,
        duracion_ms: Math.round(performance.now() - d.inicio),
        bytes: d.bytes, total: d.total || 0
      });
      return directa(a);
    }
    e.textContent = "No se pudo descargar. Revisa tu conexión o que el APK esté publicado.";
  }
  if (termino) b.classList.remove("bajando");
}
window.addEventListener("pagehide", () => {
  if (!descarga) return;
  descarga.cerrada = true;
  eventoBeacon("descarga_interrumpida", detalleDescarga(descarga, {
    motivo: "pagina_cerrada", mensaje: "La pagina se cerro o cambio durante la descarga"
  }));
  descarga = null;
});
function directa(a) {
  $("#estado").textContent = "Descargando. Mira el progreso en el navegador, una vez terminado puedes instalar.";
  location.href = a.github;
}
function guardar() {
  const l = document.createElement("a");
  l.href = listo.url; l.download = listo.nombre; l.click();
  $("#estado").textContent = /Android/i.test(navigator.userAgent)
    ? "Descarga lista. Toca «Abrir» en el aviso del navegador para instalar."
    : "Descarga lista. Pasa el APK a un teléfono Android para instalarlo.";
}
function avisoInstalar(a) {
  const viejo = $("#avisoinstalar");
  if (viejo) viejo.remove();
  const m = document.createElement("div");
  m.id = "avisoinstalar";
  m.className = "aviso";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-labelledby", "avisotitulo");
  m.innerHTML = `<div class="aviso-caja">
    <h3 id="avisotitulo">Instalar ${esc(a.nombre)}</h3>
    <p>Al abrir el APK puede aparecer este aviso de Google Play Protect. Es normal porque la app no está en Play Store aún y la app es reciente.</p>
    <div class="aviso-pasos">
      <figure><img src="${ruta("assets/opt/aviso-playprotect-1.webp?v=2")}" alt="Aviso de Google Play Protect con el botón Más detalles" loading="lazy" decoding="async"><figcaption><b>1.</b> Toca «Más detalles»</figcaption></figure>
      <figure><img src="${ruta("assets/opt/aviso-playprotect-2.webp?v=2")}" alt="Aviso de Google Play Protect con la opción Instalar de todas formas" loading="lazy" decoding="async"><figcaption><b>2.</b> Toca «Instalar de todas formas»</figcaption></figure>
    </div>
    <p>Después toca «Instalar» y listo.</p>
    <button type="button" class="cerrar-aviso">Entendido</button>
  </div>`;
  document.body.appendChild(m);
  const cerrar = () => m.remove();
  m.querySelector(".cerrar-aviso").onclick = cerrar;
  m.addEventListener("click", ev => { if (ev.target === m) cerrar(); });
  const tecla = ev => { if (ev.key === "Escape") { cerrar(); document.removeEventListener("keydown", tecla); } };
  document.addEventListener("keydown", tecla);
  m.querySelector(".cerrar-aviso").focus();
}

function avisoNuevaVersion(a) {
  const viejo = $("#avisonueva");
  if (viejo) viejo.remove();
  const m = document.createElement("div");
  m.id = "avisonueva";
  m.className = "novedad-fondo";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-labelledby", "novedadtitulo");
  m.innerHTML = `
    <img class="novedad-flotante novedad-flotante-1" src="${ruta("assets/opt/onespot_popup_1.webp")}" alt="" aria-hidden="true" width="360" height="713" decoding="async">
    <img class="novedad-flotante novedad-flotante-2" src="${ruta("assets/opt/onespot_popup_2.webp")}" alt="" aria-hidden="true" width="360" height="308" decoding="async">
    <img class="novedad-flotante novedad-flotante-3" src="${ruta("assets/opt/onespot_popup_3.webp")}" alt="" aria-hidden="true" width="360" height="738" decoding="async">
    <div class="novedad-caja" tabindex="-1">
    <div class="novedad-hero">
      <button type="button" class="novedad-x" aria-label="Cerrar aviso">×</button>
      <div class="novedad-icono"><img src="${ruta(a.icono || "assets/opt/onespot.webp")}" alt=""></div>
      <span class="novedad-etiqueta">${esc(a.nombre)} ${esc(a.version)}</span>${a.version === "2.0" || a.version === "2.1" ? '<span class="novedad-final">Versión Final</span>' : ""}
      <h2 id="novedadtitulo">Nueva Versión!!</h2>
      <div class="novedad-modos"><b>Presentando...</b><span>"OneSpot Stories"</span></div>
      <p>Parche con múltiples correcciones y mejoras, entre ellas:</p>
    </div>
    <div class="novedad-cuerpo">
      <ul class="novedad-lista">
        <li><span class="novedad-check" aria-hidden="true">✓</span><div><b>Mejoras en:</b><br>Recap Semanal.<br>OneSpot Stories (fuentes BRAT incluidas).<br>Modo Sueño.<br>Lyrics Cards.<br>Corrección de canciones automática (carátulas, títulos, artistas).<br>DJ Automático.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Ahora <b>OneSpot Stories</b> permite cargar <b>videos</b> también.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>¿Cansado de ir a Instagram para ponerle a tu foto la letra de una canción por encima? Con esta nueva actualización, ahora en canciones con <b>letras sincronizadas</b> tienes la opción de hacerlo <b>tú mismo</b> <b>desde el icono en el reproductor (a la izquierda de los 3 puntos)</b>, y además con muchos <b>estilos distintos y populares</b>. <b>¡Pruébalo tú mismo ya!</b></div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Ahora puedes activar <b>3 tipos de visualizaciones</b> que modifican la barra de progreso de la canción para que vaya al ritmo de la música. Actívalo en los <b>3 puntos del reproductor</b>, en <b>"Visualizador"</b>.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se amplió aún más la <b>limpieza de nombres</b> en canciones, la cual ahora limpia bien los <b>títulos de VidMate, Snaptube y otras apps</b>, quedando limpios y estéticos.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se mejoró la <b>optimización</b> de la aplicación.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se mejoró la <b>descarga de letras</b> de la aplicación (ahora usa <b>3 servicios más como respaldo</b> por si fallan).</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se mejoraron los <b>arneses de seguridad</b> para evitar <b>falsos positivos de títulos</b>.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se mejoraron los <b>detalles visuales</b> de la aplicación.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Se optimizaron las <b>animaciones a 60 fps</b>.</div></li>
        <li><span class="novedad-check" aria-hidden="true">✓</span><div>Y <b>varias mejoras más</b>.</div></li>
      </ul>
      <p class="novedad-cierre">Todo para brindarte una biblioteca musical <b>limpia y estética visualmente</b>.</p>
    </div>
    <div class="novedad-pie">
      <button type="button" class="novedad-cerrar">Entendido</button>
    </div>
  </div>`;
  const anterior = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  document.body.appendChild(m);
  const cerrar = () => {
    m.remove();
    document.body.style.overflow = anterior;
    document.removeEventListener("keydown", tecla);
  };
  const tecla = ev => {
    if (ev.key === "Escape") { cerrar(); return; }
    if (ev.key !== "Tab") return;
    const focos = [...m.querySelectorAll("button")].filter(x => !x.disabled);
    if (!focos.length) return;
    const primero = focos[0], ultimo = focos[focos.length - 1];
    if (ev.shiftKey && (document.activeElement === primero || document.activeElement === caja)) { ev.preventDefault(); ultimo.focus(); }
    else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primero.focus(); }
  };
  const caja = m.querySelector(".novedad-caja");
  m.querySelector(".novedad-x").onclick = cerrar;
  m.querySelector(".novedad-cerrar").onclick = cerrar;
  m.addEventListener("click", ev => { if (ev.target === m) cerrar(); });
  document.addEventListener("keydown", tecla);
  caja.focus({ preventScroll: true });
}

function animar() {
  const bloques = document.querySelectorAll(
    ".hero h1, .hero p, .tarjeta, .cabeza>div:last-child, .datos>div, .instalar, .capturas>*, main>h2, main>h2+p, .resumen, article");
  const ojo = new IntersectionObserver(vistos => {
    let turno = 0;
    vistos.filter(v => v.isIntersecting).forEach(v => {
      const el = v.target;
      el.style.animationDelay = turno++ * 90 + "ms";
      el.classList.replace("espera", el.dataset.efecto);
      ojo.unobserve(el);
    });
  });
  bloques.forEach((el, i) => {
    el.dataset.efecto = el.matches(".instalar, .hero p, main>h2+p") ? "fundido" : i % 2 ? "der" : "izq";
    el.classList.add("espera");
    ojo.observe(el);
  });
}
animar();
