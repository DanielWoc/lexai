/* =====================================================================
   LexAi · MODO ADMINISTRADOR
   ---------------------------------------------------------------------
   Permite al administrador eliminar, mover, destacar y elegir el video
   de estreno desde el propio sitio. Los cambios son reales: al publicar,
   el sitio reescribe contenido.js en el repositorio de GitHub mediante
   una llave personal (token) que solo existe en el navegador del
   administrador. La llave nunca se guarda en el repositorio.
   ===================================================================== */
(function(){
  "use strict";
  var REPO = "DanielWoc/lexai", RUTA = "contenido.js", RAMA = "main";
  var API = "https://api.github.com/repos/" + REPO;
  var KB = "lexai.borrador", KT = "lexai.admin.llave", KS = "lexai.admin.scroll";
  var $ = function(id){ return document.getElementById(id); };
  var B = null;
  try { B = JSON.parse(sessionStorage.getItem(KB) || "null"); } catch (e) {}
  if (B && !B.datos) B = null;

  function llave(){ try { return localStorage.getItem(KT) || sessionStorage.getItem(KT) || ""; } catch (e) { return ""; } }
  function guardarLlave(t, recordar){
    try { localStorage.removeItem(KT); sessionStorage.removeItem(KT); (recordar ? localStorage : sessionStorage).setItem(KT, t); } catch (e) {}
  }
  function olvidarLlave(){ try { localStorage.removeItem(KT); sessionStorage.removeItem(KT); } catch (e) {} }
  function guardar(){ sessionStorage.setItem(KB, JSON.stringify(B)); }
  function gh(ruta, opciones){
    opciones = opciones || {};
    var h = { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + llave(), "X-GitHub-Api-Version": "2022-11-28" };
    if (opciones.body) h["Content-Type"] = "application/json";
    return fetch(API + ruta, { method: opciones.method || "GET", headers: h, body: opciones.body, cache: "no-store" });
  }
  function b64aTexto(s){
    var bin = atob(String(s).replace(/\s/g, "")), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function textoAb64(t){
    var bytes = new TextEncoder().encode(t), bin = "";
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function separar(txt){
    var k = txt.lastIndexOf("window.LEXAI =");
    if (k < 0) throw new Error("formato");
    var j = txt.slice(k + 14).trim();
    if (j.slice(-1) === ";") j = j.slice(0, -1);
    return { cab: txt.slice(0, k), datos: JSON.parse(j) };
  }
  function recargar(){
    sessionStorage.setItem(KS, JSON.stringify({ y: window.scrollY, h: location.hash }));
    location.reload();
  }

  /* --- Entrar al modo administrador: valida la llave y trae el contenido vigente de GitHub --- */
  async function cargarDesdeGitHub(){
    var r = await gh("");
    if (r.status === 401) throw new Error("La llave no es válida o ya venció. Generá una nueva en GitHub.");
    if (r.status === 404) throw new Error("La llave no tiene acceso al repositorio lexai. Al crearla, elegí «Only select repositories» y marcá lexai.");
    if (!r.ok) throw new Error("GitHub no respondió (" + r.status + "). Intentá de nuevo en unos minutos.");
    var repo = await r.json();
    if (repo.permissions && repo.permissions.push === false) throw new Error("Tu cuenta no tiene permiso de escritura sobre el repositorio lexai.");
    var f = await gh("/contents/" + RUTA + "?ref=" + RAMA);
    if (!f.ok) throw new Error("No se pudo leer el contenido del sitio en GitHub (" + f.status + ").");
    var j = await f.json();
    var partes = separar(b64aTexto(j.content));
    B = { sha: j.sha, cab: partes.cab, datos: partes.datos, original: JSON.stringify(partes.datos), cambios: 0 };
    guardar();
  }

  /* --- Cambios sobre el borrador --- */
  var NOMBRE = { videos: "el video", afiches: "el afiche", capsulas: "la cápsula", noticiasLegales: "la noticia" };
  function aplicar(tipo, id, acc){
    var L = B.datos[tipo]; if (!Array.isArray(L)) return;
    var i = -1; for (var k = 0; k < L.length; k++) if (L[k].id === id) { i = k; break; }
    if (i < 0) return;
    if (acc === "eliminar"){
      if (!confirm("¿Eliminar " + NOMBRE[tipo] + " «" + L[i].titulo + "» del sitio?\n\nDejará de mostrarse cuando publiques los cambios.")) return;
      L.splice(i, 1);
      if (tipo === "videos" && B.datos.estreno === id) B.datos.estreno = L.length ? L[0].id : "";
    } else if (acc === "antes" && i > 0){
      var a = L[i - 1]; L[i - 1] = L[i]; L[i] = a;
    } else if (acc === "despues" && i < L.length - 1){
      var b = L[i + 1]; L[i + 1] = L[i]; L[i] = b;
    } else if (acc === "estrella"){
      if (tipo === "videos") B.datos.estreno = id;
      else if (tipo === "afiches"){
        if (L[i].destacado) delete L[i].destacado;
        else {
          var dest = L.filter(function(x){ return x.destacado; });
          if (dest.length >= 2){
            var sale = dest[dest.length - 1];
            if (!confirm("Ya hay dos afiches destacados junto al estreno. «" + sale.titulo + "» dejará su lugar a «" + L[i].titulo + "». ¿Continuar?")) return;
            delete sale.destacado;
          }
          L[i].destacado = true;
        }
      }
    } else return;
    B.cambios = JSON.stringify(B.datos) === B.original ? 0 : (B.cambios || 0) + 1;
    guardar(); recargar();
  }

  async function publicar(){
    var bt = $("admPublicar"); bt.disabled = true; bt.textContent = "Publicando…";
    try {
      var texto = B.cab + "window.LEXAI = " + JSON.stringify(B.datos, null, 2) + ";\n";
      var r = await gh("/contents/" + RUTA, { method: "PUT", body: JSON.stringify({
        message: "Actualiza el contenido desde el modo administrador del sitio",
        content: textoAb64(texto), sha: B.sha, branch: RAMA }) });
      if (r.ok){
        var j = await r.json();
        B.sha = j.content.sha; B.original = JSON.stringify(B.datos); B.cambios = 0; guardar();
        estado("Publicado. Quienes visiten el sitio verán los cambios en uno o dos minutos.");
      } else if (r.status === 409 || r.status === 422){
        estado("El contenido cambió en GitHub desde que entraste al modo administrador. Tocá «Descartar» para cargar la versión vigente y repetí los cambios.");
      } else if (r.status === 401){
        estado("La llave no es válida o ya venció. Salí del modo administrador y entrá con una llave nueva.");
      } else if (r.status === 403 || r.status === 404){
        estado("La llave no tiene permiso para escribir en el repositorio lexai. Al crearla, en «Contents» debe elegirse «Read and write».");
      } else estado("No se pudo publicar (" + r.status + "). Intentá de nuevo en unos minutos.");
    } catch (e) {
      estado("No hubo conexión con GitHub. Revisá tu internet e intentá de nuevo.");
    }
    bt.textContent = "Publicar cambios"; bt.disabled = !B.cambios;
    pintarEstadoBotones();
  }

  /* --- Interfaz --- */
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
  function textoCambios(){ return B.cambios ? (B.cambios === 1 ? "1 cambio sin publicar." : B.cambios + " cambios sin publicar.") : "◀ ▶ mover · ★ destacar · ✕ eliminar"; }
  function pintarEstadoBotones(){ $("admPublicar").disabled = !B.cambios; }
  function barra(){
    var d = document.createElement("div"); d.className = "admBar"; d.id = "admBar"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Modo administrador");
    d.innerHTML = '<b>Modo administrador</b><span id="admEstado" role="status" aria-live="polite"></span>' +
      '<button type="button" class="pri" id="admPublicar">Publicar cambios</button>' +
      '<button type="button" id="admDescartar">Descartar</button>' +
      '<button type="button" id="admSalirModo">Salir del modo</button>';
    document.body.appendChild(d);
    estado(textoCambios()); pintarEstadoBotones();
    $("admPublicar").addEventListener("click", publicar);
    $("admDescartar").addEventListener("click", async function(){
      if (B.cambios && !confirm("¿Descartar los cambios sin publicar?")) return;
      try { await cargarDesdeGitHub(); recargar(); } catch (e) { estado(e.message); }
    });
    $("admSalirModo").addEventListener("click", function(){
      if (B.cambios && !confirm("Tenés cambios sin publicar. ¿Salir del modo administrador y perderlos?")) return;
      sessionStorage.removeItem(KB); recargar();
    });
  }
  function dialogo(){
    var d = document.createElement("dialog"); d.className = "admDlg"; d.id = "admDlg"; d.setAttribute("aria-labelledby", "admTit");
    d.innerHTML = '<form method="dialog" id="admForm" novalidate>' +
      '<h3 id="admTit">Modo administrador</h3>' +
      '<p>Para eliminar, mover o destacar contenido, el sitio necesita tu <b>llave personal de GitHub</b> (token). Se guarda solo en este navegador.</p>' +
      '<details><summary style="cursor:pointer;color:var(--cy2);font-weight:700">¿Cómo obtengo la llave?</summary><ol>' +
      '<li>Abrí <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a>.</li>' +
      '<li>Nombre: «LexAi administrador». Vencimiento: el que prefieras.</li>' +
      '<li>Repository access: <b>Only select repositories</b> → <b>lexai</b>.</li>' +
      '<li>Permissions → Repository permissions → <b>Contents: Read and write</b>.</li>' +
      '<li>Tocá <b>Generate token</b>, copiá la llave y pegala aquí. No la compartas con nadie.</li></ol></details>' +
      '<p style="margin-top:12px"><input type="password" id="admLlave" autocomplete="off" spellcheck="false" placeholder="Pegá aquí tu llave (github_pat_…)" aria-label="Llave personal de GitHub"></p>' +
      '<label class="rec"><input type="checkbox" id="admRecordar" checked> Recordar la llave en este dispositivo</label>' +
      '<p class="err" id="admErr" role="alert"></p>' +
      '<div class="fila"><button type="button" class="btn sec" id="admOlvidar">Olvidar llave</button><button type="button" class="btn sec" id="admCancelar">Cancelar</button><button type="submit" class="btn pri" id="admIr">Entrar</button></div>' +
      '</form>';
    document.body.appendChild(d);
    $("admCancelar").addEventListener("click", function(){ d.close(); });
    $("admOlvidar").addEventListener("click", function(){ olvidarLlave(); $("admLlave").value = ""; $("admErr").textContent = "La llave se borró de este dispositivo."; });
    $("admForm").addEventListener("submit", async function(e){
      e.preventDefault();
      var t = $("admLlave").value.trim() || llave();
      if (!t){ $("admErr").textContent = "Pegá tu llave personal de GitHub."; return; }
      var ir = $("admIr"); ir.disabled = true; ir.textContent = "Verificando…"; $("admErr").textContent = "";
      guardarLlave(t, $("admRecordar").checked);
      try { await cargarDesdeGitHub(); d.close(); recargar(); }
      catch (er) { $("admErr").textContent = er.message === "formato" ? "El archivo de contenido no tiene el formato esperado." : (er.message || "No hubo conexión con GitHub."); if (/válida|acceso/.test(er.message)) olvidarLlave(); }
      ir.disabled = false; ir.textContent = "Entrar";
    });
    return d;
  }

  /* --- Arranque --- */
  var enlace = $("admEntrar");
  if (enlace){
    if (B) enlace.textContent = "Modo administrador activo";
    enlace.addEventListener("click", function(){
      if (B){ $("admBar").scrollIntoView({ block: "end" }); return; }
      var d = $("admDlg") || dialogo();
      $("admErr").textContent = ""; $("admLlave").value = "";
      $("admLlave").placeholder = llave() ? "Llave guardada en este dispositivo: tocá Entrar" : "Pegá aquí tu llave (github_pat_…)";
      d.showModal();
    });
  }
  document.addEventListener("click", function(e){
    if (B && e.target.closest && e.target.closest("[data-salir]")){ sessionStorage.removeItem(KB); setTimeout(function(){ location.reload(); }, 60); }
  });
  if (B){
    document.body.classList.add("modoAdm");
    decorar(); barra();
    document.addEventListener("click", accionar, true);
    document.addEventListener("keydown", accionar, true);
  }
  try {
    var sc = JSON.parse(sessionStorage.getItem(KS) || "null");
    if (sc){
      sessionStorage.removeItem(KS);
      if (sc.h === location.hash) requestAnimationFrame(function(){ window.scrollTo({ top: sc.y, behavior: "instant" }); });
    }
  } catch (e) {}
})();
