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
  const R = a.reviews;
  const shots = a.capturas.length
    ? a.capturas.map(s => `<img src="${ruta(s)}" alt="Captura de ${esc(a.nombre)}">`)
    : [1, 2, 3].map(n => `<div class="hueco">Captura ${n}</div>`);
  $("#app").innerHTML = `
  <nav><a href="${pagina("") || "./"}" aria-label="Volver">←</a><button id="compartir">Compartir</button></nav>
  <header class="cabeza">${icono(a, id)}<div><h1>${esc(a.nombre)}</h1>
    <b>${esc(TIENDA.dev)}</b><small>${esc(a.categoria)}</small></div></header>
  <div class="datos"><div><b>${media(R)} ★</b><small>${R.length} opiniones</small></div>
    <div><b>${a.mb} MB</b><small>Tamaño</small></div><div><b>${esc(a.version)}</b><small>Versión</small></div></div>
  <button id="boton" class="instalar">Instalar</button>
  <p id="estado" role="status"></p>
  <div class="capturas">${shots.join("")}</div>
  <h2>Acerca de esta app</h2><p class="texto">${esc(a.descripcion)}</p>
  <h2>Novedades</h2><p class="texto">${esc(a.novedades)}</p>
  <h2>Información</h2><p>Actualizado: ${esc(a.actualizado)}<br>Requiere Android ${esc(a.android)}</p>
  <h2>Opiniones</h2>
  <div class="resumen"><strong>${media(R)}</strong><div>${[5,4,3,2,1].map(n => `
    <div class="fila">${n}<i><s style="--w:${R.length ? R.filter(x => x.estrellas === n).length / R.length : 0}"></s></i></div>`).join("")}</div></div>
  ${R.map(x => `<article><b>${esc(x.nombre)}</b><div class="stars">${estrellas(x.estrellas)} <small>${esc(x.fecha)}</small></div>
    <p>${esc(x.texto)}</p></article>`).join("") || "<p>Todavía no hay opiniones.</p>"}`;

  $("#boton").onclick = () => descargar(a);
  $("#compartir").onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.nombre, url: location.href });
      else { await navigator.clipboard.writeText(location.href); $("#estado").textContent = "Enlace copiado"; }
    } catch {}
  };
  const ver = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("visto")));
  ver.observe($(".resumen"));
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
