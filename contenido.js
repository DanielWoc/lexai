/* =====================================================================
   LexAi · CONTENIDO DEL SITIO
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que hace falta editar para agregar, ordenar,
   reemplazar o destacar videos, afiches, cápsulas y noticias. La página
   (index.html) lee este archivo y se arma sola; no hay que rediseñar nada.

   Reglas rápidas (detalle en GESTION.md):
   · El ORDEN de cada lista es el orden en que aparece en la página.
   · Para REEMPLAZAR una pieza, suba el archivo nuevo a la carpeta medios/
     y cambie su ruta en "archivo" (o súbalo con el mismo nombre).
   · "estreno" indica el id del video que se muestra en el reproductor grande.
   · "destacado: true" en un afiche lo coloca junto al video de estreno
     (se muestran los dos primeros afiches destacados).
   · Toda línea termina en coma, salvo la última de cada lista. Los textos
     van entre comillas dobles.
   ===================================================================== */

window.LEXAI = {

  /* ---------- 1. Origen ----------
     Pieza que acompaña la sección «Soy LexAi». */
  acta: { titulo: "Bitácora de origen · Acta de nacimiento digital de LexAi", archivo: "medios/origen/acta-nacimiento-digital.webp" },

  /* ---------- 2. LexAi en pantalla ---------- */

  // Id del video de estreno (reproductor grande). Por defecto: el primer video adjunto.
  estreno: "video-01",

  videos: [
    { id: "video-01", titulo: "Video 1 · título pendiente", archivo: "medios/videos/video-01.mp4", portada: "medios/videos/video-01.jpg", formato: "vertical" },
    { id: "video-02", titulo: "¡LexAi evoluciona! Versión 42", archivo: "medios/videos/video-02-version-42.mp4", portada: "medios/videos/video-02-version-42.jpg", formato: "vertical" },
    { id: "video-03", titulo: "Ecosistema legal (reel)", archivo: "medios/videos/video-03-ecosistema.mp4", portada: "medios/videos/video-03-ecosistema.jpg", formato: "vertical" }
  ],

  // "titulo" reproduce el texto principal que ya trae cada afiche; no es un título de campaña nuevo.
  afiches: [
    { id: "af-10", titulo: "No es solo IA. Es trámite resuelto.", archivo: "medios/afiches/10-no-es-solo-ia.webp", destacado: true },
    { id: "af-16", titulo: "No es una figura. Es tu estación jurídica inteligente", archivo: "medios/afiches/16-estacion-juridica-inteligente.webp", destacado: true },
    { id: "af-04", titulo: "«Con la IA, no asumamos nada…»", archivo: "medios/afiches/04-con-la-ia-no-asumamos-nada.webp" },
    { id: "af-09", titulo: "LexAi ¡evoluciona! Versión 42", archivo: "medios/afiches/09-version-42-evoluciona.webp" },
    { id: "af-03", titulo: "No trabajes más duro. Trabaja de forma más inteligente", archivo: "medios/afiches/03-trabaja-mas-inteligente.webp" },
    { id: "af-01", titulo: "LexAi: asistente de resoluciones de trámite", archivo: "medios/afiches/01-despacho-escritos-pendientes.webp" },
    { id: "af-19", titulo: "LexAi: asistente de resoluciones de trámite (vertical)", archivo: "medios/afiches/19-no-es-solo-ia-vertical.jpg" },
    { id: "af-11", titulo: "Botón interactivo", archivo: "medios/afiches/11-boton-interactivo.webp" },
    { id: "af-05", titulo: "NFC integrado", archivo: "medios/afiches/05-nfc-integrado.webp" },
    { id: "af-07", titulo: "LexSign", archivo: "medios/afiches/07-lexsign.webp" },
    { id: "af-15", titulo: "LexScan", archivo: "medios/afiches/15-lexscan.webp" },
    { id: "af-17", titulo: "LexID", archivo: "medios/afiches/17-lexid.webp" },
    { id: "af-14", titulo: "Base cargadora inteligente", archivo: "medios/afiches/14-base-cargadora-inteligente.webp" },
    { id: "af-08", titulo: "Base cargadora inteligente · plano", archivo: "medios/afiches/08-base-cargadora-plano.jpg" },
    { id: "af-12", titulo: "Base cargadora inteligente · explosión de componentes", archivo: "medios/afiches/12-base-cargadora-explosion.jpg" },
    { id: "af-06", titulo: "LexAi · Tu asistente jurídico personalizado", archivo: "medios/afiches/06-empaque-lexai.webp" },
    { id: "af-02", titulo: "LexAi y LexAi Power Kit", archivo: "medios/afiches/02-empaques-lexai-power-kit.webp" },
    { id: "af-13", titulo: "LexAi y LexAi Power Kit (con escáner)", archivo: "medios/afiches/13-empaques-power-kit-11.webp" },
    { id: "af-18", titulo: "Documento elaborado por LexAi", archivo: "medios/afiches/18-documento-elaborado-por-lexai.webp" }
  ],

  /* ---------- 3. La ley en cápsulas ----------
     Pendiente: aún no se han suministrado cápsulas.
     Cada cápsula admite tres formas de abrirse:
       tipo: "imagen"  → archivo: "medios/capsulas/nombre.webp"
       tipo: "pdf"     → archivo: "medios/capsulas/nombre.pdf"
       tipo: "canva"   → enlace: "https://www.canva.com/design/…/view"
     "portada" es la imagen de la tarjeta (para una imagen puede ser el mismo archivo).
     Ejemplo (borre las barras // para usarlo):
     { id: "cap-01", titulo: "…", tema: "…", tipo: "imagen", archivo: "medios/capsulas/cap-01.webp", portada: "medios/capsulas/cap-01.webp" }
  */
  capsulas: [
  ],

  /* ---------- 5. Radar legal ----------
     Pendiente: aún no se han suministrado noticias verificadas.
     categoria: "Leyes", "Jurisprudencia" o "Circulares".
     Fechas en formato AAAA-MM-DD. "vigencia" puede quedar vacía ("") si no aplica.
     Ejemplo:
     { id: "n-01", categoria: "Leyes", titulo: "…", publicacion: "2026-01-15", vigencia: "2026-07-15",
       queCambio: "…", desdeCuando: "…", porQueImporta: "…", fuente: "https://…", fuenteNombre: "…" }
  */
  noticias: [
  ],

  /* ---------- 4. Sala de casos (JUDIX) ----------
     Casos ya publicados en JUDIX. Títulos y procesos tomados del propio juego. */
  judix: {
    url: "https://danielwoc.github.io/judix/",
    grupos: [
      { id: "completa", nombre: "Audiencia completa", casos: [
        { id: "c001", titulo: "La casa en disputa", proceso: "Ordinario de mayor cuantía" },
        { id: "c002", titulo: "El local de la esquina", proceso: "Sumario de desahucio" }
      ]},
      { id: "pruebas", nombre: "Audiencia y práctica de pruebas", casos: [
        { id: "p01", titulo: "El negocio sin oxígeno", proceso: "Solicitud de apertura de concurso" },
        { id: "p02", titulo: "La fiesta que terminó en juicio", proceso: "Sumario de desahucio" },
        { id: "p03", titulo: "El accidente en el supermercado", proceso: "Ordinario de responsabilidad del comerciante" },
        { id: "p04", titulo: "El albacea fantasma", proceso: "Sucesorio · incidente de remoción de albacea" },
        { id: "p05", titulo: "¡Pero si yo ya pagué!", proceso: "Monitorio dinerario" },
        { id: "p06", titulo: "El techo de la discordia", proceso: "Proceso sumario · copropiedad" },
        { id: "p07", titulo: "La cerca que cambió de lugar", proceso: "Interdicto de reposición de linderos" },
        { id: "p08", titulo: "Tres meses sin alquiler", proceso: "Monitorio arrendaticio" }
      ]},
      { id: "rapido", nombre: "Despacho rápido", casos: [
        { id: "r01", titulo: "Las cuotas de la finca", proceso: "Monitorio arrendaticio" },
        { id: "r02", titulo: "Las rentas que no llegaron", proceso: "Sumario de desahucio" },
        { id: "r03", titulo: "Los intereses del choque", proceso: "Ejecución de sentencia" },
        { id: "r04", titulo: "La lista del mecánico", proceso: "Ejecución de sentencia" },
        { id: "r05", titulo: "El embargo sin audiencia", proceso: "Ordinario de daños" },
        { id: "r06", titulo: "Las tres fincas", proceso: "Incidente de exceso de embargo" },
        { id: "r07", titulo: "La tapia del lindero", proceso: "Interdicto de amparo de posesión" },
        { id: "r08", titulo: "La certificación del contador", proceso: "Monitorio dinerario" },
        { id: "r09", titulo: "Dos jueces, una prueba", proceso: "Interdicto de restitución" },
        { id: "r10", titulo: "El alero y el carro", proceso: "Interdicto de amparo de posesión" },
        { id: "r11", titulo: "Los vehículos que no aparecen", proceso: "Medida cautelar" },
        { id: "r12", titulo: "La casa del anterior dueño", proceso: "Sumario de desahucio por tolerancia" },
        { id: "r13", titulo: "La opción de compra", proceso: "Sumario de desahucio por tolerancia" },
        { id: "r14", titulo: "La mayoría que remueve", proceso: "Sucesorio" },
        { id: "r15", titulo: "La madre de las premuertas", proceso: "Sucesorio" },
        { id: "r16", titulo: "El treinta y seis por ciento", proceso: "Monitorio dinerario" },
        { id: "r17", titulo: "La revocatoria olvidada", proceso: "Sucesorio (incidente)" },
        { id: "r18", titulo: "La finca del territorio", proceso: "Sucesorio" }
      ]},
      { id: "tecnica", nombre: "Carrera técnica", casos: [
        { id: "t01", titulo: "Los hechos sin orden", proceso: "Proceso ordinario" },
        { id: "t02", titulo: "La firma que faltaba", proceso: "Proceso ordinario" },
        { id: "t03", titulo: "El vendedor que nadie demandó", proceso: "Proceso ordinario" },
        { id: "t04", titulo: "Resolver y cumplir a la vez", proceso: "Proceso ordinario" },
        { id: "t05", titulo: "La contestación en bloque", proceso: "Proceso ordinario" },
        { id: "t06", titulo: "Las copias que no llegaron", proceso: "Proceso ordinario" },
        { id: "t07", titulo: "La prórroga que llegó tarde", proceso: "Proceso ordinario" },
        { id: "t08", titulo: "La recusación sin causal", proceso: "Proceso ordinario" }
      ]}
    ]
  }
};
