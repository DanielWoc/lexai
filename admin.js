/* =====================================================================
   LexAi · PERFIL ADMINISTRADOR
   ---------------------------------------------------------------------
   En la pantalla de entrada hay dos perfiles: Visitante (siete claves) y
   Administrador (una clave única). Con el perfil Administrador aparecen
   sobre cada pieza los controles para mover (◀ ▶), destacar (★) y
   eliminar (✕). Cada cambio se publica al instante en GitHub.

   Cómo funciona la clave de administrador: en la activación (una sola
   vez) el sitio cifra la autorización de GitHub con esa clave
   (PBKDF2 + AES-GCM) y guarda solo el resultado cifrado en
   admin-llave.json. Sin la clave, ese archivo no sirve de nada.
   ===================================================================== */
(function(){
  "use strict";
  var REPO = "DanielWoc/lexai", RUTA = "contenido.js", RAMA = "main", LLAVE = "admin-llave.json";
  var API = "https://api.github.com/repos/" + REPO;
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
  function gh(ruta, opciones){
    opciones = opciones || {};
    var h = { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" };
    if (opciones.body) h["Content-Type"] = "application/json";
    return fetch(API + ruta, { method: opciones.method || "GET", headers: h, body: opciones.body, cache: "no-store" });
  }
  function separar(txt){
    var k = txt.lastIndexOf("window.LEXAI =");
    if (k < 0) throw new Error("El archivo de contenido no tiene el formato esperado.");
    var j = txt.slice(k + 14).trim();
    if (j.slice(-1) === ";") j = j.slice(0, -1);
    return { cab: txt.slice(0, k), datos: JSON.parse(j) };
  }
  function recargar(aviso){
    if (aviso) sessionStorage.setItem(KA, aviso);
    sessionStorage.setItem(KS, JSON.stringify({ y: window.scrollY, h: location.hash }));
    location.reload();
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

  /* ---------- lectura del contenido vigente en GitHub ---------- */
  async function cargarDesdeGitHub(){
    var f = await gh("/contents/" + RUTA + "?ref=" + RAMA);
    if (f.status === 401) throw new Error("La autorización de GitHub venció o fue revocada. Activá de nuevo el perfil de administrador con una autorización nueva.");
    if (f.status === 403 || f.status === 404) throw new Error("La autorización de GitHub no tiene acceso al repositorio lexai. Al crearla, elegí «Only select repositories» → lexai.");
    if (!f.ok) throw new Error("GitHub no respondió (" + f.status + "). Intentá de nuevo en unos minutos.");
    var j = await f.json();
    var partes = separar(dec.decode(deB64(j.content)));
    B = { sha: j.sha, cab: partes.cab, datos: partes.datos, previo: null };
    guardar();
  }
  function iniciarSesion(t){
    token = t; sessionStorage.setItem(KT, t);
  }
  function cerrarSesion(){
    sessionStorage.removeItem(KT); sessionStorage.removeItem(KB); token = ""; B = null;
  }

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
        catch (x) {
          fallos++; if (fallos >= 5){ fallos = 0; bloqueo = Date.now() + 30000; }
          throw new Error("La clave de administrador no es correcta.");
        }
        iniciarSesion(t);
        await cargarDesdeGitHub();
        $("admClave").value = "";
        recargar("Bienvenido, administrador. Usá ◀ ▶ para mover, ★ para destacar y ✕ para eliminar. Cada cambio se publica al instante.");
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
        recargar("Perfil de administrador activado. Desde ahora entrás solo con tu clave, en cualquier dispositivo, en uno o dos minutos.");
      } catch (x) {
        cerrarSesion();
        err.textContent = x.message || "No hubo conexión con GitHub. Revisá tu internet e intentá de nuevo.";
      }
      bt.disabled = false; bt.textContent = "Activar perfil de administrador";
    });
  }

  /* Salir (barra superior o pie): cierra también la sesión de administrador */
  document.addEventListener("click", function(e){
    if (e.target.closest && e.target.closest("[data-salir]") && token){ cerrarSesion(); setTimeout(function(){ location.reload(); }, 60); }
  });

  if (!B) return restaurarScroll();

  /* ---------- perfil administrador activo ---------- */
  var NOMBRE = { videos: "el video", afiches: "el afiche", capsulas: "la cápsula", noticiasLegales: "la noticia" };
  var ocupado = false;

  async function publicar(datos, mensaje){
    var texto = B.cab + "window.LEXAI = " + JSON.stringify(datos, null, 2) + ";\n";
    var r = await gh("/contents/" + RUTA, { method: "PUT", body: JSON.stringify({ message: mensaje, content: aB64(enc.encode(texto)), sha: B.sha, branch: RAMA }) });
    if (r.ok){ B.sha = (await r.json()).content.sha; return ""; }
    if (r.status === 409 || r.status === 422){ await cargarDesdeGitHub(); return "conflicto"; }
    if (r.status === 401) return "La autorización de GitHub venció. Activá de nuevo el perfil de administrador con una autorización nueva.";
    if (r.status === 403 || r.status === 404) return "La autorización de GitHub no permite escribir en el repositorio lexai.";
    return "No se pudo publicar (" + r.status + "). Intentá de nuevo en unos minutos.";
  }

  async function aplicar(tipo, id, acc){
    if (ocupado) return;
    var antes = JSON.stringify(B.datos), d = JSON.parse(antes), L = d[tipo];
    if (!Array.isArray(L)) return;
    var i = -1; for (var k = 0; k < L.length; k++) if (L[k].id === id) { i = k; break; }
    if (i < 0) return;
    var t = L[i].titulo, msg, aviso;
    if (acc === "eliminar"){
      if (!confirm("¿Eliminar " + NOMBRE[tipo] + " «" + t + "» del sitio?")) return;
      L.splice(i, 1);
      if (tipo === "videos" && d.estreno === id) d.estreno = L.length ? L[0].id : "";
      msg = "Elimina «" + t + "»"; aviso = "Se eliminó «" + t + "».";
    } else if (acc === "antes" && i > 0){
      var a = L[i - 1]; L[i - 1] = L[i]; L[i] = a; msg = "Mueve «" + t + "»"; aviso = "Se movió «" + t + "».";
    } else if (acc === "despues" && i < L.length - 1){
      var b = L[i + 1]; L[i + 1] = L[i]; L[i] = b; msg = "Mueve «" + t + "»"; aviso = "Se movió «" + t + "».";
    } else if (acc === "estrella" && tipo === "videos"){
      d.estreno = id; msg = "Elige «" + t + "» como video de estreno"; aviso = "«" + t + "» es ahora el video de estreno.";
    } else if (acc === "estrella" && tipo === "afiches"){
      if (L[i].destacado){ delete L[i].destacado; msg = "Quita de destacados «" + t + "»"; aviso = "«" + t + "» ya no está destacado."; }
      else {
        var dest = L.filter(function(x){ return x.destacado; });
        if (dest.length >= 2){
          var sale = dest[dest.length - 1];
          if (!confirm("Ya hay dos afiches destacados. «" + sale.titulo + "» dejará su lugar a «" + t + "». ¿Continuar?")) return;
          delete sale.destacado;
        }
        L[i].destacado = true; msg = "Destaca «" + t + "»"; aviso = "«" + t + "» quedó destacado junto al estreno.";
      }
    } else return;
    await ejecutar(d, msg + " desde el perfil administrador", aviso, antes);
  }

  async function ejecutar(d, mensaje, aviso, antes){
    ocupado = true; document.body.classList.add("admOcupado"); estado("Publicando…");
    try {
      var r = await publicar(d, mensaje);
      if (!r){
        B.datos = d; B.previo = antes; guardar();
        recargar(aviso + " Los visitantes lo verán en uno o dos minutos.");
        return;
      }
      if (r === "conflicto") return recargar("El contenido se había actualizado desde otro lugar. Ya se cargó la versión vigente: repetí el cambio.");
      estado(r);
    } catch (e) { estado("No hubo conexión con GitHub. Revisá tu internet e intentá de nuevo."); }
    ocupado = false; document.body.classList.remove("admOcupado");
  }

  /* ---------- interfaz ---------- */
  var ICO = {
    antes: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
    despues: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    estrella: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    eliminar: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  function boton(acc, titulo, extra, desactivado){
    return '<span class="adm-b ' + (extra || "") + '" role="button" tabindex="0" data-acc="' + acc + '" title="' + titulo + '" aria-label="' + titulo + '"' + (desactivado ? ' aria-disabled="true"' : "") + ">" + ICO[acc] + "</span>";
  }
  function decorar(){
    document.querySelectorAll("[data-tipo][data-id]").forEach(function(el){
      var tipo = el.dataset.tipo, id = el.dataset.id, L = B.datos[tipo] || [], i = -1;
      for (var k = 0; k < L.length; k++) if (L[k].id === id) { i = k; break; }
      if (i < 0) return;
      var html = boton("antes", "Mover antes", "", i === 0) + boton("despues", "Mover después", "", i === L.length - 1);
      if (tipo === "afiches") html += boton("estrella", L[i].destacado ? "Quitar de destacados" : "Destacar junto al estreno", L[i].destacado ? "on" : "");
      if (tipo === "videos") html += boton("estrella", B.datos.estreno === id ? "Video de estreno" : "Poner como video de estreno", B.datos.estreno === id ? "on" : "");
      html += boton("eliminar", "Eliminar", "x");
      var s = document.createElement("span"); s.className = "adm"; s.innerHTML = html;
      el.classList.add("adm-on"); el.appendChild(s);
    });
  }
  function accionar(e){
    var b = e.target.closest && e.target.closest(".adm-b"); if (!b) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault(); e.stopPropagation();
    if (b.getAttribute("aria-disabled") === "true") return;
    var el = b.closest("[data-tipo]"); aplicar(el.dataset.tipo, el.dataset.id, b.dataset.acc);
  }
  function estado(t){ var s = $("admEstado"); if (s) s.textContent = t; }
  function barra(){
    var d = document.createElement("div"); d.className = "admBar"; d.id = "admBar"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Perfil administrador");
    d.innerHTML = '<b>Perfil administrador</b><span id="admEstado" role="status" aria-live="polite"></span>' +
      '<button type="button" id="admDeshacer">Deshacer último cambio</button>';
    document.body.appendChild(d);
    var aviso = sessionStorage.getItem(KA); sessionStorage.removeItem(KA);
    estado(aviso || "◀ ▶ mover · ★ destacar · ✕ eliminar. Cada cambio se publica al instante.");
    var dz = $("admDeshacer"); dz.disabled = !B.previo;
    dz.addEventListener("click", function(){
      if (ocupado || !B.previo) return;
      if (!confirm("¿Deshacer el último cambio?")) return;
      var d2 = JSON.parse(B.previo);
      ejecutar(d2, "Deshace el último cambio desde el perfil administrador", "Se deshizo el último cambio.", null);
    });
  }
  function restaurarScroll(){
    try {
      var sc = JSON.parse(sessionStorage.getItem(KS) || "null");
      if (sc){ sessionStorage.removeItem(KS); if (sc.h === location.hash) requestAnimationFrame(function(){ window.scrollTo({ top: sc.y, behavior: "instant" }); }); }
    } catch (e) {}
  }

  document.body.classList.add("modoAdm");
  decorar(); barra();
  document.addEventListener("click", accionar, true);
  document.addEventListener("keydown", accionar, true);
  restaurarScroll();
})();
