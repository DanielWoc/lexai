/* =====================================================================
   LexAi · PERFIL ADMINISTRADOR
   ---------------------------------------------------------------------
   En la pantalla de entrada hay dos perfiles: Visitante (siete claves) y
   Administrador (una clave única). Con el perfil Administrador:
   · Mantener presionada una pieza y arrastrarla la cambia de lugar.
   · Al arrastrar aparece abajo el borrador: soltarla ahí la elimina.
   · ★ destaca un afiche junto al estreno o elige el video de estreno.
   · «Subir» en cada sección agrega afiches, videos, cápsulas y noticias.
   Cada cambio se publica al instante en GitHub.

   La clave de administrador cifra la autorización de GitHub
   (PBKDF2 + AES-GCM); solo el resultado cifrado está en admin-llave.json.
   ===================================================================== */
(function(){
  "use strict";
  var REPO = "DanielWoc/lexai", RUTA = "contenido.js", RAMA = "main", LLAVE = "admin-llave.json";
  var API = "https://api.github.com/repos/" + REPO;
  var CRUDO = "https://raw.githubusercontent.com/" + REPO + "/" + RAMA + "/";
  var KB = "lexai.borrador", KT = "lexai.admin.sesion", KS = "lexai.admin.scroll", KA = "lexai.admin.aviso";
  var ITER = 600000;
  var $ = function(id){ return document.getElementById(id); };
  var B = null, token = "";
  try { token = sessionStorage.getItem(KT) || ""; B = JSON.parse(sessionStorage.getItem(KB) || "null"); } catch (e) {}
  if (!token || !B || !B.datos) B = null;

  /* ---------- utilidades ---------- */
  var enc = new TextEncoder(), dec = new TextDecoder();
  function aB64(bytes){ var bin = ""; for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }
  function deB64(s){ var bin = atob(String(s).replace(/\s/g, "")), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  function guardar(){ sessionStorage.setItem(KB, JSON.stringify(B)); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function gh(ruta, opciones){
    opciones = opciones || {};
    var h = { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" };
    if (opciones.body) h["Content-Type"] = "application/json";
    return fetch(API + ruta, { method: opciones.method || "GET", headers: h, body: opciones.body, cache: "no-store" });
  }
  /* Error con el código y el motivo exacto que da GitHub, y el paso en que ocurrió */
  async function fallo(r, paso){
    var detalle = ""; try { detalle = (await r.json()).message || ""; } catch (x) {}
    var e = new Error("GitHub " + r.status + (detalle ? ": " + detalle : ""));
    e.status = r.status; e.detalle = detalle; e.paso = paso || ""; return e;
  }
  async function api(ruta, metodo, cuerpo, paso){
    var r = await gh(ruta, { method: metodo || "GET", body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    if (!r.ok) throw await fallo(r, paso);
    return r.json();
  }
  function separar(txt){
    var k = txt.lastIndexOf("window.LEXAI =");
    if (k < 0) throw new Error("El archivo de contenido no tiene el formato esperado.");
    var j = txt.slice(k + 14).trim();
    if (j.slice(-1) === ";") j = j.slice(0, -1);
    return { cab: txt.slice(0, k), datos: JSON.parse(j) };
  }
  function textoContenido(datos){ return B.cab + "window.LEXAI = " + JSON.stringify(datos, null, 2) + ";\n"; }
  function recargar(aviso){
    if (aviso) sessionStorage.setItem(KA, aviso);
    sessionStorage.setItem(KS, JSON.stringify({ y: window.scrollY, h: location.hash }));
    location.reload();
  }
  function mensajeError(e){
    if (e instanceof TypeError) return "Se cortó la conexión con GitHub. Revisá tu internet e intentá de nuevo.";
    if (!e || !e.status) return (e && e.message) || "No hubo conexión con GitHub. Revisá tu internet e intentá de nuevo.";
    var d = e.detalle || "", paso = e.paso ? " al " + e.paso : "";
    if (e.status === 401) return "La autorización de GitHub venció o fue revocada. Activá de nuevo el perfil de administrador con una autorización nueva.";
    if (e.status === 403 && /rate limit|abuse|secondary/i.test(d)) return "GitHub pidió una pausa por exceso de solicitudes. Esperá un minuto e intentá de nuevo.";
    if (e.status === 403 || e.status === 404) return "La autorización de GitHub no permite escribir en el repositorio lexai.";
    if (e.status === 409) return "El contenido cambió desde otro lugar. Recargá la página e intentá de nuevo.";
    if (e.status === 413 || /too large/i.test(d)) return "GitHub rechazó el archivo por su tamaño" + paso + ".";
    if (e.status === 422) return "GitHub rechazó el cambio" + paso + (d ? " («" + d + "»)" : "") + ". Recargá la página e intentá de nuevo.";
    return "GitHub no respondió (código " + e.status + ")" + paso + ". Intentá de nuevo en unos minutos.";
  }
  async function clave(contrasena, sal){
    var base = await crypto.subtle.importKey("raw", enc.encode(contrasena), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function cifrar(texto, contrasena){
    var sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var k = await clave(contrasena, sal);
    var c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, enc.encode(texto)));
    return { v: 1, iteraciones: ITER, sal: aB64(sal), iv: aB64(iv), datos: aB64(c) };
  }
  async function descifrar(obj, contrasena){
    ITER = obj.iteraciones || ITER;
    var k = await clave(contrasena, deB64(obj.sal));
    return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: deB64(obj.iv) }, k, deB64(obj.datos)));
  }

  /* ---------- contenido vigente en GitHub ---------- */
  async function cargarDesdeGitHub(){
    var f = await gh("/contents/" + RUTA + "?ref=" + RAMA);
    if (f.status === 401) throw new Error("La autorización de GitHub venció o fue revocada. Activá de nuevo el perfil de administrador con una autorización nueva.");
    if (f.status === 403 || f.status === 404) throw new Error("La autorización de GitHub no tiene acceso al repositorio lexai. Al crearla, elegí «Only select repositories» → lexai.");
    if (!f.ok) throw new Error("GitHub no respondió (" + f.status + "). Intentá de nuevo en unos minutos.");
    tomarRemoto(await f.json());
  }
  /* Si el contenido cambió desde otro lugar, «Deshacer» ya no sería seguro */
  function tomarRemoto(j){
    var partes = separar(dec.decode(deB64(j.content)));
    var previo = B && B.sha === j.sha ? B.previo : null;
    B = { sha: j.sha, cab: partes.cab, datos: partes.datos, previo: previo };
    guardar();
  }
  function iniciarSesion(t){ token = t; sessionStorage.setItem(KT, t); }
  function cerrarSesion(){ sessionStorage.removeItem(KT); sessionStorage.removeItem(KB); token = ""; B = null; }

  /* ---------- pantalla de entrada: pestañas y formularios ---------- */
  var tabVis = $("tabVis"), tabAdm = $("tabAdm");
  function perfil(adm){
    tabVis.setAttribute("aria-selected", String(!adm)); tabAdm.setAttribute("aria-selected", String(adm));
    $("puertaForm").hidden = adm; $("panelAdm").hidden = !adm;
    mostrarAct(false);
    setTimeout(function(){ try { (adm ? $("admClave") : $("puertaClave")).focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  function mostrarAct(si){
    $("admLogin").hidden = si; $("admAct").hidden = !si;
    $("admErr").textContent = ""; $("actErr").textContent = "";
    if (si) setTimeout(function(){ $("actClave").focus(); }, 30);
  }
  if (tabVis && tabAdm){
    tabVis.addEventListener("click", function(){ perfil(false); });
    tabAdm.addEventListener("click", function(){ perfil(true); });
    $("admMostrarAct").addEventListener("click", function(){ mostrarAct(true); });
    $("actVolver").addEventListener("click", function(){ mostrarAct(false); });
    $("admVer").addEventListener("click", function(){
      var i = $("admClave"), m = i.type === "password"; i.type = m ? "text" : "password";
      this.textContent = m ? "Ocultar" : "Mostrar"; this.setAttribute("aria-pressed", String(m)); i.focus();
    });
    var fallos = 0, bloqueo = 0;
    $("admLogin").addEventListener("submit", async function(e){
      e.preventDefault();
      var err = $("admErr"), bt = $("admEntrarBtn"), c = $("admClave").value;
      if (Date.now() < bloqueo){ err.textContent = "Demasiados intentos. Esperá " + Math.ceil((bloqueo - Date.now()) / 1000) + " segundos."; return; }
      if (!c){ err.textContent = "Escribí tu clave de administrador."; return; }
      bt.disabled = true; bt.textContent = "Verificando…"; err.textContent = "";
      try {
        var r = await fetch(LLAVE + "?v=" + Date.now(), { cache: "no-store" });
        if (r.status === 404) throw new Error("El perfil de administrador todavía no está activado. Tocá «Primera vez: activar el perfil de administrador».");
        if (!r.ok) throw new Error("No se pudo verificar la clave (" + r.status + "). Intentá de nuevo.");
        var obj = await r.json(), t;
        try { t = await descifrar(obj, c); }
        catch (x) { fallos++; if (fallos >= 5){ fallos = 0; bloqueo = Date.now() + 30000; } throw new Error("La clave de administrador no es correcta."); }
        iniciarSesion(t);
        await cargarDesdeGitHub();
        $("admClave").value = "";
        recargar("Bienvenido, administrador. Mantené presionada una pieza para moverla o arrastrala al borrador para eliminarla.");
      } catch (x) {
        if (token && !B) cerrarSesion();
        err.textContent = x.message || "No hubo conexión. Revisá tu internet e intentá de nuevo.";
      }
      bt.disabled = false; bt.textContent = "Entrar como administrador";
    });
    $("admAct").addEventListener("submit", async function(e){
      e.preventDefault();
      var err = $("actErr"), bt = $("actBtn");
      var c1 = $("actClave").value, c2 = $("actClave2").value, t = $("actLlave").value.trim();
      if (c1.length < 10){ err.textContent = "La clave de administrador debe tener al menos 10 caracteres."; return; }
      if (c1 !== c2){ err.textContent = "Las dos claves no coinciden."; return; }
      if (!t){ err.textContent = "Pegá la autorización de GitHub."; return; }
      bt.disabled = true; bt.textContent = "Activando…"; err.textContent = "";
      try {
        iniciarSesion(t);
        await cargarDesdeGitHub();
        var obj = await cifrar(t, c1);
        var previo = await gh("/contents/" + LLAVE + "?ref=" + RAMA), sha;
        if (previo.ok) sha = (await previo.json()).sha;
        var cuerpo = { message: "Activa el perfil de administrador de LexAi", content: aB64(enc.encode(JSON.stringify(obj, null, 2) + "\n")), branch: RAMA };
        if (sha) cuerpo.sha = sha;
        var r = await gh("/contents/" + LLAVE, { method: "PUT", body: JSON.stringify(cuerpo) });
        if (r.status === 403 || r.status === 404) throw new Error("La autorización de GitHub no permite escribir. Al crearla, en «Contents» elegí «Read and write».");
        if (!r.ok) throw new Error("No se pudo guardar la activación (" + r.status + "). Intentá de nuevo.");
        $("actClave").value = $("actClave2").value = $("actLlave").value = "";
        recargar("Perfil de administrador activado. Desde ahora entrás solo con tu clave, en cualquier dispositivo.");
      } catch (x) {
        cerrarSesion();
        err.textContent = x.message || "No hubo conexión con GitHub. Revisá tu internet e intentá de nuevo.";
      }
      bt.disabled = false; bt.textContent = "Activar perfil de administrador";
    });
  }

  /* Salir: cierra también la sesión de administrador */
  document.addEventListener("click", function(e){
    if (e.target.closest && e.target.closest("[data-salir]") && token){ cerrarSesion(); setTimeout(function(){ location.reload(); }, 60); }
  });

  if (!B) return restaurarScroll();

  /* =================== PERFIL ADMINISTRADOR ACTIVO =================== */
  var NOMBRE = { videos: "Video", afiches: "Afiche", capsulas: "Cápsula", noticiasLegales: "Noticia" };
  var ocupado = false;

  /* Las piezas recién subidas tardan un minuto en estar en el sitio publicado:
     mientras tanto, el administrador las ve directamente desde GitHub. */
  document.addEventListener("error", function(e){
    var t = e.target; if (!t || !t.getAttribute) return;
    var s = t.getAttribute("src") || "";
    if ((t.tagName === "IMG" || t.tagName === "VIDEO") && /^medios\//.test(s) && !t.dataset.crudo){ t.dataset.crudo = "1"; t.src = CRUDO + s; }
  }, true);

  function bloquear(si, texto){
    ocupado = si; document.body.classList.toggle("admOcupado", si);
    if (texto) estado(texto);
  }
  async function publicarDatos(d, mensaje){
    var r = await gh("/contents/" + RUTA, { method: "PUT", body: JSON.stringify({ message: mensaje, content: aB64(enc.encode(textoContenido(d))), sha: B.sha, branch: RAMA }) });
    if (r.ok){ B.sha = (await r.json()).content.sha; return; }
    throw await fallo(r, "guardar el cambio");
  }
  /* Cada cambio es una operación sobre los datos. Si GitHub avisa que el contenido
     cambió mientras tanto (por ejemplo, terminó la conversión de un video), se toma
     la versión vigente y la operación se repite sola. */
  async function ejecutar(op){
    if (ocupado) return;
    bloquear(true, "Publicando…");
    for (var intento = 0; intento < 3; intento++){
      var antes = JSON.stringify(B.datos), d = copia(), r = op(d);
      if (!r){ bloquear(false, intento ? "Ese cambio ya no era necesario: el contenido se había actualizado." : ""); return; }
      if (r.datos) d = r.datos;
      try {
        await publicarDatos(d, r.mensaje + " desde el perfil administrador");
        B.datos = d; B.previo = r.sinDeshacer ? null : antes; guardar();
        return recargar(r.aviso);
      } catch (e) {
        if (e.status !== 409 && e.status !== 422) return bloquear(false, mensajeError(e));
        try { await cargarDesdeGitHub(); } catch (x) { return bloquear(false, mensajeError(x)); }
        if (r.datos) return recargar("El contenido se había actualizado desde otro lugar y ya no se puede deshacer. Se cargó la versión vigente.");
      }
    }
    recargar("El contenido estaba cambiando desde otro lugar. Ya se cargó la versión vigente: repetí el cambio.");
  }
  function copia(){ return JSON.parse(JSON.stringify(B.datos)); }
  function buscar(L, id){ for (var k = 0; k < L.length; k++) if (L[k].id === id) return k; return -1; }

  function eliminar(tipo, id){
    ejecutar(function(d){
      var L = d[tipo] || [], i = buscar(L, id);
      if (i < 0) return null;
      var t = L[i].titulo; L.splice(i, 1);
      if (tipo === "videos" && d.estreno === id) d.estreno = L.length ? L[0].id : "";
      return { mensaje: "Elimina «" + t + "»", aviso: "Se eliminó «" + t + "». Si fue un error, tocá «Deshacer»." };
    });
  }
  /* Nuevo orden: las piezas visibles ocupan, en el orden arrastrado, los lugares que ya tenían */
  function reordenar(grid){
    var porTipo = {};
    grid.querySelectorAll("[data-tipo][data-id]").forEach(function(el){ (porTipo[el.dataset.tipo] = porTipo[el.dataset.tipo] || []).push(el.dataset.id); });
    ejecutar(function(d){
      var cambio = false;
      Object.keys(porTipo).forEach(function(tipo){
        var L = d[tipo] || [], porId = {}, lugares = [], ids;
        L.forEach(function(x){ porId[x.id] = x; });
        ids = porTipo[tipo].filter(function(id){ return porId[id]; });
        var visibles = {}; ids.forEach(function(id){ visibles[id] = 1; });
        L.forEach(function(x, i){ if (visibles[x.id]) lugares.push(i); });
        ids.forEach(function(id, k){ if (L[lugares[k]].id !== id){ cambio = true; L[lugares[k]] = porId[id]; } });
      });
      return cambio ? { mensaje: "Reordena el contenido", aviso: "Nuevo orden guardado." } : null;
    });
  }
  function estrella(tipo, id){
    ejecutar(function(d){
      var L = d[tipo] || [], i = buscar(L, id);
      if (i < 0) return null;
      var t = L[i].titulo;
      if (tipo === "videos"){
        if (d.estreno === id) return null;
        d.estreno = id; return { mensaje: "Elige «" + t + "» como video de estreno", aviso: "«" + t + "» es ahora el video de estreno." };
      }
      if (L[i].destacado){ delete L[i].destacado; return { mensaje: "Quita de destacados «" + t + "»", aviso: "«" + t + "» ya no está destacado." }; }
      var dest = L.filter(function(x){ return x.destacado; });
      var aviso = "«" + t + "» quedó destacado junto al estreno.";
      if (dest.length >= 2){ delete dest[dest.length - 1].destacado; aviso += " «" + dest[dest.length - 1].titulo + "» dejó su lugar."; }
      L[i].destacado = true;
      return { mensaje: "Destaca «" + t + "»", aviso: aviso };
    });
  }

  /* ---------- estrella sobre afiches y videos ---------- */
  var ICO_ESTRELLA = '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  function decorar(){
    document.querySelectorAll("[data-tipo][data-id]").forEach(function(el){
      el.classList.add("adm-on");
      var tipo = el.dataset.tipo, id = el.dataset.id;
      if ((tipo !== "afiches" && tipo !== "videos") || el.querySelector(".adm")) return;
      var L = B.datos[tipo] || [], i = buscar(L, id); if (i < 0) return;
      if (tipo === "videos" && (L[i].procesando || L[i].falla)){
        var c = document.createElement("span"); c.className = "admConv" + (L[i].falla ? " mal" : "");
        c.textContent = L[i].falla ? "No se pudo convertir este video. Arrastralo al borrador y probá con otro archivo." : "Convirtiendo para todo teléfono… Los visitantes lo verán al terminar.";
        (el.querySelector(".marco") || el).appendChild(c);
      }
      var on = tipo === "videos" ? B.datos.estreno === id : !!L[i].destacado;
      var titulo = tipo === "videos" ? (on ? "Video de estreno" : "Poner como video de estreno") : (on ? "Quitar de destacados" : "Destacar junto al estreno");
      var s = document.createElement("span"); s.className = "adm";
      s.innerHTML = '<span class="adm-b' + (on ? " on" : "") + '" role="button" tabindex="0" data-acc="estrella" title="' + titulo + '" aria-label="' + titulo + '">' + ICO_ESTRELLA + "</span>";
      el.appendChild(s);
    });
  }
  function accionar(e){
    var b = e.target.closest && e.target.closest(".adm-b"); if (!b) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault(); e.stopPropagation();
    var el = b.closest("[data-tipo]"); estrella(el.dataset.tipo, el.dataset.id);
  }

  /* ---------- arrastrar para mover; soltar en el borrador para eliminar ---------- */
  var papelera = document.createElement("div");
  papelera.className = "papelera"; papelera.setAttribute("aria-hidden", "true");
  papelera.innerHTML = '<svg viewBox="0 0 24 24"><path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 21"/><path d="M22 21H7M5 11l9 9"/></svg><span>Soltá aquí para eliminar</span>';
  document.body.appendChild(papelera);
  var px = -1, py = -1, sobre = false, arrastrando = false, ignorarClick = 0;
  function seguir(x, y){
    px = x; py = y; if (!arrastrando) return;
    var r = papelera.getBoundingClientRect();
    var dentro = x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 18 && y <= r.bottom + 12;
    if (dentro !== sobre){ sobre = dentro; papelera.classList.toggle("activa", dentro); if (dentro && navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} }
  }
  document.addEventListener("touchmove", function(e){ var t = e.touches && e.touches[0]; if (t) seguir(t.clientX, t.clientY); }, { passive: true, capture: true });
  document.addEventListener("mousemove", function(e){ seguir(e.clientX, e.clientY); }, true);
  document.addEventListener("pointermove", function(e){ seguir(e.clientX, e.clientY); }, true);
  document.addEventListener("click", function(e){ if (Date.now() - ignorarClick < 450){ e.preventDefault(); e.stopPropagation(); } }, true);

  function iniciarArrastre(grid){
    if (!grid || grid._lexSortable || !window.Sortable || !grid.querySelector("[data-tipo][data-id]")) return;
    grid._lexSortable = window.Sortable.create(grid, {
      draggable: "[data-tipo][data-id]", filter: ".adm-b", preventOnFilter: false,
      animation: 180, delay: 280, delayOnTouchOnly: true, touchStartThreshold: 8,
      forceFallback: true, fallbackOnBody: true, fallbackTolerance: 5,
      ghostClass: "adm-fantasma", chosenClass: "adm-elegido", dragClass: "adm-arrastre",
      scroll: true, bubbleScroll: true, scrollSensitivity: 70, scrollSpeed: 14,
      onChoose: function(){ if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} },
      onMove: function(ev){ return ev.related.dataset.tipo === ev.dragged.dataset.tipo; },
      onStart: function(){ arrastrando = true; sobre = false; document.body.classList.add("admArrastrando"); papelera.classList.remove("activa"); },
      onEnd: function(ev){
        arrastrando = false; document.body.classList.remove("admArrastrando"); papelera.classList.remove("activa");
        ignorarClick = Date.now();
        var el = ev.item;
        if (sobre){ sobre = false; el.style.opacity = ".25"; return eliminar(el.dataset.tipo, el.dataset.id); }
        if (ev.oldIndex !== ev.newIndex) reordenar(grid);
      }
    });
  }
  function prepararArrastre(){
    iniciarArrastre($("coleccion"));
    iniciarArrastre(document.querySelector("#listaCapsulas .rejilla"));
    iniciarArrastre(document.querySelector("#listaRadar .rejilla"));
  }

  /* ---------- subir material ---------- */
  function slug(t){
    return String(t || "pieza").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "pieza";
  }
  function sello(){ return Date.now().toString(36); }
  function extension(nombre, tipo){
    var m = /\.([a-z0-9]{2,5})$/i.exec(nombre || ""); if (m) return m[1].toLowerCase();
    return ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/quicktime": "mov",
      "video/webm": "webm", "video/x-matroska": "mkv", "video/3gpp": "3gp", "video/x-msvideo": "avi", "video/x-ms-wmv": "wmv", "video/mp2t": "ts", "video/mpeg": "mpg" })[tipo] || "bin";
  }
  function cargarImagen(fuente){
    return new Promise(function(res, rej){
      var i = new Image(); i.onload = function(){ res(i); }; i.onerror = function(){ rej(new Error("No se pudo leer la imagen.")); };
      i.src = typeof fuente === "string" ? fuente : URL.createObjectURL(fuente);
    });
  }
  function lienzoDe(img, anchoMax, recorte){
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, sx = 0, sy = 0, sw = w, sh = h;
    if (recorte){ sh = Math.min(h, Math.round(w * recorte)); }
    var s = Math.min(1, anchoMax / sw), c = document.createElement("canvas");
    c.width = Math.round(sw * s); c.height = Math.round(sh * s);
    var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  function comprimir(c){
    return new Promise(function(res){
      c.toBlob(function(b){
        if (b && b.type === "image/webp") return res({ blob: b, ext: "webp" });
        c.toBlob(function(j){ res({ blob: j, ext: "jpg" }); }, "image/jpeg", 0.86);
      }, "image/webp", 0.86);
    });
  }
  function cuadroDeVideo(file){
    return new Promise(function(res){
      var v = document.createElement("video"), url = URL.createObjectURL(file), listo = false;
      var fin = function(b){ if (listo) return; listo = true; URL.revokeObjectURL(url); res(b); };
      setTimeout(function(){ fin(null); }, 12000);
      v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
      v.onloadeddata = function(){ try { v.currentTime = Math.min(1, (v.duration || 2) / 3); } catch (e) { fin(null); } };
      v.onseeked = function(){
        try {
          var c = document.createElement("canvas"), s = Math.min(1, 1280 / v.videoWidth);
          c.width = Math.round(v.videoWidth * s); c.height = Math.round(v.videoHeight * s);
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          c.toBlob(function(b){ fin(b); }, "image/jpeg", 0.85);
        } catch (e) { fin(null); }
      };
      v.onerror = function(){ fin(null); };
      v.load();
    });
  }
  var pdfjsCarga = null;
  function pdfjs(){
    if (!pdfjsCarga) pdfjsCarga = import(new URL("vendor/pdfjs/pdf.min.js", location.href).href).then(function(m){
      m.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.js", location.href).href; return m;
    });
    return pdfjsCarga;
  }
  async function paginasDePdf(file, avance){
    var m = await pdfjs();
    var doc = await m.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    if (doc.numPages > 40) throw new Error("El PDF tiene más de 40 páginas.");
    var lienzos = [];
    for (var p = 1; p <= doc.numPages; p++){
      avance("Preparando la página " + p + " de " + doc.numPages + "…");
      var pg = await doc.getPage(p), v1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 1200 / v1.width });
      var c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: g, viewport: vp }).promise;
      lienzos.push(c);
    }
    return lienzos;
  }

  /* Lectura en base64 nativa del navegador: rápida y sin agotar la memoria del teléfono */
  function aBase64(blob){
    return new Promise(function(res, rej){
      var r = new FileReader();
      r.onload = function(){ var s = String(r.result); res(s.slice(s.indexOf(",") + 1)); };
      r.onerror = function(){ rej(new Error("No se pudo leer el archivo en este dispositivo.")); };
      r.readAsDataURL(blob);
    });
  }
  /* GitHub rechaza envíos de más de unos 40 MB: los videos grandes viajan en partes de 16 MB */
  var TROZO = 16 * 1024 * 1024, MAX_VIDEO = 200 * 1024 * 1024;
  async function subirBlob(blob, paso){
    for (var intento = 0; ; intento++){
      try {
        var b64 = await aBase64(blob);
        var r = await fetch(API + "/git/blobs", { method: "POST", cache: "no-store",
          headers: { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
          body: new Blob(['{"encoding":"base64","content":"', b64, '"}'], { type: "application/json" }) });
        b64 = null;
        if (r.ok) return (await r.json()).sha;
        var e = await fallo(r, paso);
        if (r.status < 500 || intento >= 2) throw e;
      } catch (x) { if (x.status || intento >= 2) throw x; }   /* corte de red o falla pasajera: se reintenta */
      await new Promise(function(res){ setTimeout(res, 2000 * (intento + 1)); });
    }
  }

  /* Un solo commit con los archivos nuevos y el contenido actualizado. El contenido se
     toma de la versión vigente en ese instante, así no se pisa ningún cambio ajeno. */
  async function commitArchivos(archivos, aplicar, mensaje, avance){
    var medios = [];
    for (var i = 0; i < archivos.length; i++){
      avance(archivos[i].texto || ("Subiendo " + (i + 1) + " de " + archivos.length + "…"));
      medios.push({ path: archivos[i].ruta, mode: "100644", type: "blob", sha: await subirBlob(archivos[i].blob, archivos[i].paso || "subir el archivo") });
    }
    for (var intento = 0; intento < 4; intento++){
      avance("Publicando…");
      var ref = await api("/git/ref/heads/" + RAMA, "GET", null, "leer la versión vigente"), cabeza = ref.object.sha;
      var com = await api("/git/commits/" + cabeza, "GET", null, "leer la versión vigente");
      var f = await api("/contents/" + RUTA + "?ref=" + cabeza, "GET", null, "leer la versión vigente");
      var partes = separar(dec.decode(deB64(f.content))), antes = JSON.stringify(partes.datos), d = JSON.parse(antes);
      aplicar(d);
      B.cab = partes.cab;
      var bl = await api("/git/blobs", "POST", { content: aB64(enc.encode(textoContenido(d))), encoding: "base64" }, "preparar el contenido");
      var t = await api("/git/trees", "POST", { base_tree: com.tree.sha, tree: medios.concat([{ path: RUTA, mode: "100644", type: "blob", sha: bl.sha }]) }, "armar la publicación");
      var nc = await api("/git/commits", "POST", { message: mensaje + " desde el perfil administrador", tree: t.sha, parents: [cabeza] }, "armar la publicación");
      try { await api("/git/refs/heads/" + RAMA, "PATCH", { sha: nc.sha }, "publicar"); }
      catch (e) { if ((e.status === 409 || (e.status === 422 && /fast.?forward/i.test(e.detalle || "fast forward"))) && intento < 3) continue; throw e; }
      B = { sha: bl.sha, cab: partes.cab, datos: d, previo: antes }; guardar();
      return;
    }
  }

  var EXT_VIDEO = /\.(mp4|m4v|mov|qt|3gp|3g2|webm|mkv|avi|wmv|asf|flv|mpg|mpeg|mpe|vob|mts|m2ts|ts|mxf|ogv|dv|hevc|h264|h265)$/i;
  function esArchivoVideo(f){ return /^video\//.test(f.type) || EXT_VIDEO.test(f.name || ""); }
  var FORMULARIOS = {
    pantalla: {
      titulo: "Subir a Publicidad en línea", boton: "Subir afiche o video",
      campos: '<label>Tipo<select name="tipo"><option value="afiche">Afiche (imagen)</option><option value="video">Video (cualquier formato)</option></select></label>' +
        '<label>Archivo<input type="file" name="archivo" accept="image/*,video/*,.mov,.mkv,.avi,.wmv,.3gp,.mts,.m2ts,.m4v,.webm,.flv,.mpg,.mpeg" required></label>' +
        '<p class="nota" hidden>Sirve cualquier formato de video (MOV del iPhone, MP4, WebM, AVI, MKV…) de hasta 200 MB. GitHub lo convierte solo a MP4 para que se vea en todo teléfono: tarda unos minutos.</p>' +
        '<label>Título<input type="text" name="titulo" required maxlength="140" placeholder="Título que verán los visitantes"></label>' +
        '<label class="rec"><input type="checkbox" name="destacar"> Destacar junto al video de estreno</label>'
    },
    capsulas: {
      titulo: "Subir una cápsula legal", boton: "Subir cápsula",
      campos: '<label>Archivo (PDF, o imágenes de las páginas en orden)<input type="file" name="archivo" accept="application/pdf,image/*" multiple required></label>' +
        '<label>Título<input type="text" name="titulo" required maxlength="160"></label>' +
        '<label>Tema<input type="text" name="tema" list="admTemasCap" required maxlength="60" placeholder="Por ejemplo: Sucesorios"></label>' +
        '<div class="dos"><label>Número<input type="text" name="numero" maxlength="40" placeholder="Cápsula 08-2025"></label>' +
        '<label>Fecha<input type="date" name="fecha" required></label></div>'
    },
    radar: {
      titulo: "Subir una noticia legal", boton: "Subir noticia",
      campos: '<label>Imagen de la noticia<input type="file" name="archivo" accept="image/*" required></label>' +
        '<label>Título<input type="text" name="titulo" required maxlength="180" placeholder="Título que defina el contenido"></label>' +
        '<label>Tema<input type="text" name="tema" list="admTemasNL" required maxlength="60" placeholder="Por ejemplo: Jurisprudencia"></label>'
    }
  };
  function temas(lista){ var v = {}; (lista || []).forEach(function(x){ if (x.tema) v[x.tema] = 1; }); return Object.keys(v).map(function(t){ return '<option value="' + esc(t) + '">'; }).join(""); }
  function abrirSubida(seccion){
    if (ocupado) return;
    var f = FORMULARIOS[seccion], dl = document.createElement("dialog");
    dl.className = "admDlg admSubida";
    dl.innerHTML = '<form novalidate><h3>' + f.titulo + '</h3>' + f.campos +
      '<datalist id="admTemasCap">' + temas(B.datos.capsulas) + '</datalist><datalist id="admTemasNL">' + temas(B.datos.noticiasLegales) + '</datalist>' +
      '<p class="err" role="alert"></p><p class="avance" role="status"></p>' +
      '<div class="fila"><button type="button" class="btn sec" data-cerrar>Cancelar</button><button type="submit" class="btn pri">Subir y publicar</button></div></form>';
    document.body.appendChild(dl);
    var fm = dl.querySelector("form"), err = dl.querySelector(".err"), av = dl.querySelector(".avance"), enviar = fm.querySelector("[type=submit]");
    if (fm.fecha) fm.fecha.value = new Date().toISOString().slice(0, 10);
    if (seccion === "pantalla"){
      /* El tipo se elige solo según el archivo; «Destacar» es solo para afiches */
      var ajustar = function(e){
        var a = fm.archivo.files[0];
        if (a && (!e || e.target === fm.archivo)) fm.tipo.value = esArchivoVideo(a) ? "video" : "afiche";
        var v = fm.tipo.value === "video";
        fm.querySelector(".rec").hidden = v; fm.querySelector(".nota").hidden = !v;
        if (v) fm.destacar.checked = false;
      };
      fm.archivo.addEventListener("change", ajustar); fm.tipo.addEventListener("change", ajustar); ajustar();
    }
    dl.querySelector("[data-cerrar]").addEventListener("click", function(){ if (!ocupado) dl.close(); });
    dl.addEventListener("close", function(){ dl.remove(); });
    dl.addEventListener("cancel", function(e){ if (ocupado) e.preventDefault(); });
    fm.addEventListener("submit", async function(e){
      e.preventDefault(); err.textContent = "";
      var archivos = fm.archivo.files, titulo = fm.titulo.value.trim();
      if (!archivos.length){ err.textContent = "Elegí el archivo."; return; }
      if (!titulo){ err.textContent = "Escribí el título."; return; }
      if (fm.tema && !fm.tema.value.trim()){ err.textContent = "Escribí el tema."; return; }
      enviar.disabled = true; bloquear(true);
      var avance = function(t){ av.textContent = t; };
      try {
        var r = await preparar(seccion, fm, archivos, titulo, avance);
        await commitArchivos(r.archivos, r.aplicar, r.mensaje, avance);
        recargar(r.aviso);
      } catch (x) {
        err.textContent = x.status ? mensajeError(x) : (x.message || "No se pudo subir."); av.textContent = "";
        enviar.disabled = false; bloquear(false);
      }
    });
    dl.showModal();
  }
  var LUEGO = " Los visitantes lo verán en uno o dos minutos.";
  async function preparar(seccion, fm, archivos, titulo, avance){
    var id = slug(titulo) + "-" + sello(), salida = [];
    if (seccion === "pantalla"){
      var file = archivos[0], esVideo = esArchivoVideo(file) || (fm.tipo.value === "video" && !/^image\//.test(file.type));
      if (esVideo){
        if (file.size > MAX_VIDEO) throw new Error("El video pesa " + Math.round(file.size / 1048576) + " MB y el máximo es 200 MB. Recortalo o grabalo en 1080p (no en 4K) y probá de nuevo.");
        /* El original va a medios/subidas/; GitHub lo convierte a MP4 y lo publica solo */
        var original = "medios/subidas/" + id + "." + extension(file.name, file.type), portada = "medios/videos/" + id + ".jpg";
        avance("Preparando la portada del video…");
        var cuadro = await cuadroDeVideo(file);
        var mb = Math.max(1, Math.round(file.size / 1048576)), partes = file.size > TROZO ? Math.ceil(file.size / TROZO) : 0;
        if (!partes) salida.push({ ruta: original, blob: file, paso: "subir el video", texto: "Subiendo el video (" + mb + " MB)…" });
        for (var k = 0; k < partes; k++) salida.push({ ruta: original + ".parte" + (k < 9 ? "0" : "") + (k + 1), blob: file.slice(k * TROZO, Math.min(file.size, (k + 1) * TROZO)),
          paso: "subir la parte " + (k + 1) + " de " + partes + " del video",
          texto: "Subiendo el video (" + mb + " MB): parte " + (k + 1) + " de " + partes + " · " + Math.round(k * 100 / partes) + " %. No cierres esta página…" });
        if (cuadro) salida.push({ ruta: portada, blob: cuadro, paso: "subir la portada", texto: "Subiendo la portada…" });
        return { archivos: salida, mensaje: "Sube el video «" + titulo + "»",
          aviso: "Se subió el video «" + titulo + "». GitHub lo está convirtiendo para que se vea en todo teléfono; los visitantes lo verán en unos 2 o 3 minutos.",
          aplicar: function(d){
            var v = { id: "video-" + sello(), titulo: titulo, archivo: original, portada: portada, procesando: true };
            if (partes) v.partes = partes;   /* GitHub une las partes antes de convertir */
            (d.videos = d.videos || []).unshift(v);
          } };
      }
      if (!/^image\//.test(file.type)) throw new Error("El afiche debe ser una imagen (JPG, PNG o WebP).");
      if (file.size > 20 * 1024 * 1024) throw new Error("La imagen pesa más de 20 MB.");
      var rutaA = "medios/afiches/" + id + "." + extension(file.name, file.type), destacar = fm.destacar.checked;
      salida.push({ ruta: rutaA, blob: file });
      return { archivos: salida, mensaje: "Sube el afiche «" + titulo + "»", aviso: "Se subió el afiche «" + titulo + "»." + LUEGO,
        aplicar: function(d){
          var af = { id: "af-" + sello(), titulo: titulo, archivo: rutaA };
          d.afiches = d.afiches || [];
          if (destacar){
            var dest = d.afiches.filter(function(x){ return x.destacado; });
            if (dest.length >= 2) delete dest[dest.length - 1].destacado;
            af.destacado = true;
          }
          d.afiches.unshift(af);
        } };
    }
    if (seccion === "capsulas"){
      var lienzos = [], lista = Array.prototype.slice.call(archivos);
      if (lista.length === 1 && (lista[0].type === "application/pdf" || /\.pdf$/i.test(lista[0].name))) lienzos = await paginasDePdf(lista[0], avance);
      else {
        if (lista.some(function(f){ return !/^image\//.test(f.type); })) throw new Error("Subí un PDF o imágenes de las páginas.");
        for (var k = 0; k < lista.length; k++){ avance("Preparando la página " + (k + 1) + " de " + lista.length + "…"); lienzos.push(lienzoDe(await cargarImagen(lista[k]), 1400)); }
      }
      var paginas = [];
      for (var p = 0; p < lienzos.length; p++){
        var cp = await comprimir(lienzos[p]), rp = "medios/capsulas/" + id + "-p" + (p + 1) + "." + cp.ext;
        salida.push({ ruta: rp, blob: cp.blob }); paginas.push(rp);
      }
      var tapa = await comprimir(lienzoDe(await cargarImagen(lienzos[0].toDataURL("image/png")), 640, 1.25));
      var rTapa = "medios/capsulas/" + id + "-portada." + tapa.ext;
      salida.push({ ruta: rTapa, blob: tapa.blob });
      var cap = { id: "cap-" + sello(), numero: fm.numero.value.trim(), titulo: titulo, tema: fm.tema.value.trim(), fecha: fm.fecha.value, portada: rTapa, paginas: paginas };
      return { archivos: salida, mensaje: "Sube la cápsula «" + titulo + "»", aviso: "Se subió la cápsula «" + titulo + "»." + LUEGO,
        aplicar: function(d){ (d.capsulas = d.capsulas || []).unshift(cap); } };
    }
    var img = archivos[0];
    if (!/^image\//.test(img.type)) throw new Error("La noticia debe ser una imagen (JPG, PNG o WebP).");
    var b, ext;
    if (img.size > 4 * 1024 * 1024){ var cn = await comprimir(lienzoDe(await cargarImagen(img), 1600)); b = cn.blob; ext = cn.ext; }
    else { b = img; ext = extension(img.name, img.type); }
    var rN = "medios/noticias/" + id + "." + ext, nota = { id: "nl-" + sello(), tema: fm.tema.value.trim(), titulo: titulo, imagen: rN };
    salida.push({ ruta: rN, blob: b });
    return { archivos: salida, mensaje: "Sube la noticia «" + titulo + "»", aviso: "Se subió la noticia «" + titulo + "»." + LUEGO,
      aplicar: function(d){ (d.noticiasLegales = d.noticiasLegales || []).unshift(nota); } };
  }

  /* Mientras GitHub convierte un video, se revisa cada 20 segundos si ya terminó */
  function vigilar(){
    var esperando = (B.datos.videos || []).filter(function(v){ return v.procesando; }).map(function(v){ return v.id; });
    if (!esperando.length) return;
    var inicio = Date.now(), t = setInterval(async function(){
      if (Date.now() - inicio > 30 * 60000) return clearInterval(t);
      if (ocupado || arrastrando || document.querySelector("dialog[open]")) return;
      try {
        var f = await gh("/contents/" + RUTA + "?ref=" + RAMA); if (!f.ok) return;
        var j = await f.json(); if (j.sha === B.sha) return;
        tomarRemoto(j);
        var listos = (B.datos.videos || []).filter(function(v){ return esperando.indexOf(v.id) >= 0 && !v.procesando; });
        if (!listos.length) return;
        clearInterval(t);
        var mal = listos.filter(function(v){ return v.falla; });
        recargar(mal.length ? "No se pudo convertir «" + mal[0].titulo + "». Arrastralo al borrador y probá con otro archivo."
          : "Listo: «" + listos[0].titulo + "» ya quedó convertido y se ve en todo teléfono.");
      } catch (e) {}
    }, 20000);
  }
  function botonesSubir(){
    ["pantalla", "capsulas", "radar"].forEach(function(s){
      var cab = document.querySelector("#" + s + " .cab"); if (!cab || document.querySelector("#" + s + " .admAcciones")) return;
      var d = document.createElement("div"); d.className = "admAcciones";
      d.innerHTML = '<button type="button" class="btn pri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' + FORMULARIOS[s].boton + '</button>' +
        '<span>Mantené presionada una pieza para moverla. Arrastrala hasta el borrador para eliminarla.</span>';
      d.querySelector("button").addEventListener("click", function(){ abrirSubida(s); });
      cab.insertAdjacentElement(s === "pantalla" ? "afterend" : "afterend", d);
    });
    var escenario = document.querySelector("#pantalla .escenario"), acc = document.querySelector("#pantalla .admAcciones");
    if (escenario && acc) escenario.insertAdjacentElement("afterend", acc);
  }

  /* ---------- barra del administrador ---------- */
  function estado(t){ var s = $("admEstado"); if (s) s.textContent = t; }
  function barra(){
    var d = document.createElement("div"); d.className = "admBar"; d.id = "admBar"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Perfil administrador");
    d.innerHTML = '<b>Perfil administrador</b><span id="admEstado" role="status" aria-live="polite"></span><button type="button" id="admDeshacer">Deshacer</button>';
    document.body.appendChild(d);
    var aviso = sessionStorage.getItem(KA); sessionStorage.removeItem(KA);
    estado(aviso || "Mantené presionada una pieza para moverla · arrastrala al borrador para eliminarla · ★ destacar.");
    var dz = $("admDeshacer"); dz.disabled = !B.previo;
    dz.addEventListener("click", function(){
      if (ocupado || !B.previo) return;
      var previo = B.previo;
      ejecutar(function(){ return { datos: JSON.parse(previo), mensaje: "Deshace el último cambio", aviso: "Se deshizo el último cambio.", sinDeshacer: true }; });
    });
  }
  function restaurarScroll(){
    try {
      var sc = JSON.parse(sessionStorage.getItem(KS) || "null");
      if (sc){ sessionStorage.removeItem(KS); if (sc.h === location.hash) requestAnimationFrame(function(){ window.scrollTo({ top: sc.y, behavior: "instant" }); }); }
    } catch (e) {}
  }

  document.body.classList.add("modoAdm");
  decorar(); barra(); botonesSubir(); vigilar();
  document.addEventListener("click", accionar, true);
  document.addEventListener("keydown", accionar, true);
  var s = document.createElement("script");
  s.src = "vendor/Sortable.min.js"; s.onload = prepararArrastre; document.head.appendChild(s);
  var obs = new MutationObserver(function(){ decorar(); prepararArrastre(); });
  ["coleccion", "listaCapsulas", "listaRadar", "destacados"].forEach(function(id){ var el = $(id); if (el) obs.observe(el, { childList: true }); });
  restaurarScroll();
})();
