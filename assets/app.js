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
    ? a.capturas.map(s => `<img src="${ruta(s)}" alt="Captura de ${esc(a.nombre)}">`)
    : [1, 2, 3].map(n => `<div class="hueco">Captura ${n}</div>`);
  $("#app").innerHTML = `
  <nav><a href="${pagina("") || "./"}" aria-label="Volver">←</a><button id="compartir">Compartir</button></nav>
  <header class="cabeza">${icono(a, id)}<div><h1>${esc(a.nombre)}</h1>
    <b>${esc(TIENDA.dev)}</b><small>${esc(a.categoria)}</small></div></header>
  <div class="datos"><div><b id="nota">${media(todas)} ★</b><small id="nopiniones">${todas.length} ${todas.length === 1 ? "opinión" : "opiniones"}</small></div>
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
    <h3>Deja tu opinión</h3>
    <div class="estrellas" role="group" aria-label="Estrellas">
      ${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}" class="estrella" aria-label="${n} estrella${n > 1 ? "s" : ""}">★</button>`).join("")}
    </div>
    <input name="nombre" maxlength="40" placeholder="Tu nombre (obligatorio)" required autocomplete="nickname" aria-label="Tu nombre">
    <textarea name="texto" maxlength="600" rows="3" placeholder="Cuenta tu experiencia (opcional)" aria-label="Tu opinión"></textarea>
    <button type="submit" class="enviar">Publicar opinión</button>
  </form>
  <p id="estresena" role="status"></p>`;

  const pintar = () => {
    const vis = verTodas ? todas : todas.slice(0, 2);
    $("#nota").textContent = media(todas) + " ★";
    $("#nopiniones").textContent = todas.length + (todas.length === 1 ? " opinión" : " opiniones");
    $("#opiniones").innerHTML = `
  <div class="resumen"><strong>${media(todas)}</strong><div>${[5,4,3,2,1].map(n => `
    <div class="fila">${n}<i><s style="--w:${todas.length ? todas.filter(x => x.estrellas === n).length / todas.length : 0}"></s></i></div>`).join("")}</div></div>
  ${vis.map(x => `<article><b>${esc(x.nombre)}</b><div class="stars">${estrellas(x.estrellas)} <small>${esc(fechaTexto(x))}</small></div>
    ${x.texto ? `<p class="texto">${esc(x.texto)}</p>` : ""}</article>`).join("") || "<p>Todavía no hay opiniones.</p>"}
  ${todas.length > 2 ? `<button type="button" id="vertodas" class="vertodas">${verTodas ? "Mostrar solo las destacadas" : `Mostrar todas (${todas.length})`}</button>` : ""}`;
    requestAnimationFrame(() => { const r = $("#opiniones .resumen"); if (r) r.classList.add("visto"); });
    const b = $("#vertodas");
    if (b) b.onclick = () => { verTodas = !verTodas; pintar(); };
  };
  pintar();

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
        body: JSON.stringify({ app: id, nombre, estrellas: selEstrellas, texto: f.elements.texto.value })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { e.textContent = d.error || "No se pudo publicar."; return; }
      todas = ordenar([...todas, d.resena]);
      selEstrellas = 0; f.reset();
      estrellasBtns.forEach(x => x.classList.remove("on"));
      pintar();
      e.textContent = "Gracias, tu opinión se publicó.";
    } catch {
      e.textContent = "No se pudo enviar. Revisa tu conexión.";
    } finally {
      btn.disabled = false;
    }
  };

  if (TIENDA.resenas && !local) (async () => {
    try {
      const r = await fetch(TIENDA.resenas + "/resenas?app=" + encodeURIComponent(id), { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      const claves = new Set(todas.map(claveResena));
      let cambio = false;
      for (const x of d.resenas || []) {
        const k = claveResena(x);
        if (!claves.has(k)) { claves.add(k); todas.push(x); cambio = true; }
      }
      if (cambio) { todas = ordenar(todas); pintar(); }
    } catch {}
  })();

  $("#boton").onclick = () => descargar(a);
  $("#compartir").onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.nombre, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("#estado").textContent = "Enlace copiado"; }
    } catch {}
  };
}

let control = null, listo = null;
async function descargar(a) {
  const b = $("#boton"), e = $("#estado");
  if (control) return control.abort();
  if (listo) return guardar();
  if (a.github === "#") return void (e.textContent = "Proyecto aun en desarrollo, mantente atento.");
  if (a.github.includes("USUARIO/REPO")) return void (e.textContent = "Problemas con el enlace de descarga original");
  if (local) return directa(a);
  const origen = enGithub ? (a.archivo ? ruta(a.archivo) : "") : raiz + "descargar/" + id;
  if (!origen) return directa(a);
  control = new AbortController();
  b.classList.add("bajando"); b.textContent = "Cancelar";
  try {
    const r = await fetch(origen, { signal: control.signal });
    if (!r.ok || (r.headers.get("content-type") || "").includes("text/html")) throw new Error("falta");
    const total = +r.headers.get("content-length") || a.mb * 1048576;
    const lector = r.body.getReader(), trozos = []; let n = 0;
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      trozos.push(value); n += value.length;
      const p = Math.min(n / total, .99);
      b.style.setProperty("--p", p);
      e.textContent = `Descargando: ${Math.round(p * 100)}% (${(n / 1048576).toFixed(1)} MB)`;
    }
    listo = { url: URL.createObjectURL(new Blob(trozos, { type: "application/vnd.android.package-archive" })), nombre: a.github.split("/").pop() };
    b.style.setProperty("--p", 1); b.textContent = "Guardar otra vez";
    guardar();
  } catch (err) {
    b.textContent = "Instalar"; b.style.setProperty("--p", 0);
    if (err.message === "falta") { b.classList.remove("bajando"); control = null; return directa(a); }
    if (enGithub && err.name !== "AbortError") { b.classList.remove("bajando"); control = null; return directa(a); }
    e.textContent = err.name === "AbortError" ? "Descarga cancelada"
      : "No se pudo descargar. Revisa tu conexión o que el APK esté publicado.";
  }
  b.classList.remove("bajando"); control = null;
}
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
