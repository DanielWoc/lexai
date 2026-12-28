/* =====================================================================
   LexAi · CONTENIDO DEL SITIO
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo con el contenido de la página: videos,
   afiches, cápsulas y noticias. La página (index.html) lo lee y se arma
   sola; no hay que rediseñar nada.

   Dos maneras de actualizarlo (detalle en GESTION.md):
   · Modo administrador del propio sitio (pie de página → «Administrador»):
     eliminar, mover, destacar y elegir el video de estreno. Al publicar,
     el sitio reescribe este archivo.
   · Pedírselo a Claude, o editarlo a mano en GitHub.

   Formato: JSON estricto (los datos que siguen al signo igual). Los
   nombres y los textos van entre comillas dobles; sin comas finales.
   · El ORDEN de cada lista es el orden en que aparece en la página.
   · "estreno" es el id del video del reproductor grande.
   · "destacado": true coloca un afiche junto al video de estreno
     (se muestran los dos primeros afiches destacados).
   ===================================================================== */

window.LEXAI = {
  "acta": {
    "titulo": "Bitácora de origen · Acta de nacimiento digital de LexAi",
    "archivo": "medios/origen/acta-nacimiento-digital.webp"
  },
  "estreno": "video-my6ru28h",
  "videos": [
    {
      "id": "video-my6ru28h",
      "titulo": "LexAi: el",
      "archivo": "medios/subidas/lexai-el-my6rto8e.mp4",
      "portada": "medios/videos/lexai-el-my6rto8e.jpg",
      "procesando": true,
      "partes": 2
    },
    {
      "id": "video-my6rt0hl",
      "titulo": "Mucho papel y caos? LexAi te ayuda",
      "archivo": "medios/subidas/mucho-papel-y-caos-lexai-te-ayuda-my6rspkf.mp4",
      "portada": "medios/videos/mucho-papel-y-caos-lexai-te-ayuda-my6rspkf.jpg",
      "procesando": true,
      "partes": 2
    },
    {
      "id": "video-my6rrn6l",
      "titulo": "LexAi es la solución",
      "archivo": "medios/videos/lexai-es-la-solucion-my6rr94f.mp4",
      "portada": "medios/videos/lexai-es-la-solucion-my6rr94f.jpg"
    },
    {
      "id": "video-my279gp9",
      "titulo": "Salió la colección de Agentes de IA… empezando con LexAi (edición limitada - diciembre 2026)",
      "archivo": "medios/videos/salio-la-coleccion-de-agentes-de-ia-empe-my2792r3.mp4",
      "portada": "medios/videos/salio-la-coleccion-de-agentes-de-ia-empe-my2792r3.jpg"
    },
    {
      "id": "video-my25dl3o",
      "titulo": "LexAi como figura de colección. Edición limitada (diciembre 2026)",
      "archivo": "medios/videos/lexai-como-figura-de-coleccion-edicion-l-my25dbep.mp4",
      "portada": "medios/videos/lexai-como-figura-de-coleccion-edicion-l-my25dbep.jpg"
    },
    {
      "id": "video-02",
      "titulo": "¡LexAi evoluciona! Versión 42",
      "archivo": "medios/videos/video-02-version-42.mp4",
      "portada": "medios/videos/video-02-version-42.jpg",
      "formato": "vertical"
    },
    {
      "id": "video-01",
      "titulo": "Video 1 · título pendiente",
      "archivo": "medios/videos/video-01.mp4",
      "portada": "medios/videos/video-01.jpg",
      "formato": "vertical"
    },
    {
      "id": "video-03",
      "titulo": "Ecosistema legal (reel)",
      "archivo": "medios/videos/video-03-ecosistema.mp4",
      "portada": "medios/videos/video-03-ecosistema.jpg",
      "formato": "vertical"
    }
  ],
  "afiches": [
    {
      "id": "af-my27ege9",
      "titulo": "Planificador mensual 2027 - LexAi en agenda, organizá tus compromisos y fechas especiales (trae separador de libros y Brochure de LexAi",
      "archivo": "medios/afiches/planificador-mensual-2027-lexai-en-agend-my27eejd.jpeg"
    },
    {
      "id": "af-my27cpwn",
      "titulo": "Ya salió LexAi - figura de colección (Diciembre 2026)",
      "archivo": "medios/afiches/ya-salio-lexai-figura-de-coleccion-dicie-my27cnsq.jpeg"
    },
    {
      "id": "af-my27ar18",
      "titulo": "LexAi… colecciónalo",
      "archivo": "medios/afiches/lexai-coleccionalo-my27aowc.jpeg",
      "destacado": true
    },
    {
      "id": "af-10",
      "titulo": "No es solo IA. Es trámite resuelto.",
      "archivo": "medios/afiches/10-no-es-solo-ia.webp",
      "destacado": true
    },
    {
      "id": "af-16",
      "titulo": "No es una figura. Es tu estación jurídica inteligente",
      "archivo": "medios/afiches/16-estacion-juridica-inteligente.webp"
    },
    {
      "id": "af-04",
      "titulo": "«Con la IA, no asumamos nada…»",
      "archivo": "medios/afiches/04-con-la-ia-no-asumamos-nada.webp"
    },
    {
      "id": "af-09",
      "titulo": "LexAi ¡evoluciona! Versión 42",
      "archivo": "medios/afiches/09-version-42-evoluciona.webp"
    },
    {
      "id": "af-03",
      "titulo": "No trabajes más duro. Trabaja de forma más inteligente",
      "archivo": "medios/afiches/03-trabaja-mas-inteligente.webp"
    },
    {
      "id": "af-19",
      "titulo": "LexAi: asistente de resoluciones de trámite (vertical)",
      "archivo": "medios/afiches/19-no-es-solo-ia-vertical.jpg"
    },
    {
      "id": "af-11",
      "titulo": "Botón interactivo",
      "archivo": "medios/afiches/11-boton-interactivo.webp"
    },
    {
      "id": "af-05",
      "titulo": "NFC integrado",
      "archivo": "medios/afiches/05-nfc-integrado.webp"
    },
    {
      "id": "af-07",
      "titulo": "LexSign",
      "archivo": "medios/afiches/07-lexsign.webp"
    },
    {
      "id": "af-15",
      "titulo": "LexScan",
      "archivo": "medios/afiches/15-lexscan.webp"
    },
    {
      "id": "af-17",
      "titulo": "LexID",
      "archivo": "medios/afiches/17-lexid.webp"
    },
    {
      "id": "af-14",
      "titulo": "Base cargadora inteligente",
      "archivo": "medios/afiches/14-base-cargadora-inteligente.webp"
    },
    {
      "id": "af-08",
      "titulo": "Base cargadora inteligente · plano",
      "archivo": "medios/afiches/08-base-cargadora-plano.jpg"
    },
    {
      "id": "af-12",
      "titulo": "Base cargadora inteligente · explosión de componentes",
      "archivo": "medios/afiches/12-base-cargadora-explosion.jpg"
    },
    {
      "id": "af-13",
      "titulo": "LexAi y LexAi Power Kit (con escáner)",
      "archivo": "medios/afiches/13-empaques-power-kit-11.webp"
    },
    {
      "id": "af-06",
      "titulo": "LexAi · Tu asistente jurídico personalizado",
      "archivo": "medios/afiches/06-empaque-lexai.webp"
    }
  ],
  "capsulas": [
    {
      "id": "cap-05-2025",
      "numero": "Cápsula 05-2025",
      "titulo": "¿Embargos en un proceso sucesorio?",
      "tema": "Sucesorios",
      "fecha": "2025-03-12",
      "portada": "medios/capsulas/cap-05-2025-embargos-sucesorio-portada.webp",
      "paginas": [
        "medios/capsulas/cap-05-2025-embargos-sucesorio.webp"
      ]
    },
    {
      "id": "cap-07-2025",
      "numero": "Cápsula 7-2025",
      "titulo": "Localización de derechos indivisos",
      "tema": "Derechos reales",
      "fecha": "2025-04-07",
      "portada": "medios/capsulas/cap-07-2025-derechos-indivisos-portada.webp",
      "paginas": [
        "medios/capsulas/cap-07-2025-derechos-indivisos-p1.webp",
        "medios/capsulas/cap-07-2025-derechos-indivisos-p2.webp",
        "medios/capsulas/cap-07-2025-derechos-indivisos-p3.webp",
        "medios/capsulas/cap-07-2025-derechos-indivisos-p4.webp"
      ]
    },
    {
      "id": "cap-venta-bienes",
      "numero": "Cápsula 06-2025",
      "titulo": "Venta de bienes en el proceso sucesorio",
      "tema": "Sucesorios",
      "fecha": "2025-09-10",
      "portada": "medios/capsulas/cap-venta-bienes-sucesorio-portada.webp",
      "paginas": [
        "medios/capsulas/cap-venta-bienes-sucesorio.webp"
      ]
    },
    {
      "id": "cap-06-2025",
      "numero": "Cápsula 6-2025",
      "titulo": "Informaciones posesorias y rectificación de medida en sede civil",
      "tema": "Derechos reales",
      "fecha": "2025-04-06",
      "portada": "medios/capsulas/cap-06-2025-informaciones-posesorias-portada.webp",
      "paginas": [
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p1.webp",
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p2.webp",
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p3.webp",
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p4.webp",
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p5.webp",
        "medios/capsulas/cap-06-2025-informaciones-posesorias-p6.webp"
      ]
    },
    {
      "id": "cap-04-2025",
      "numero": "Cápsula 4-2025",
      "titulo": "Procedimiento judicial para nombrar liquidador de una sociedad disuelta",
      "tema": "Procesos no contenciosos",
      "fecha": "2025-02-25",
      "portada": "medios/capsulas/cap-04-2025-liquidador-sociedad-disuelta-portada.webp",
      "paginas": [
        "medios/capsulas/cap-04-2025-liquidador-sociedad-disuelta.webp"
      ]
    },
    {
      "id": "cap-03-2025",
      "numero": "Cápsula 03-25",
      "titulo": "Alimentos en el sucesorio",
      "tema": "Sucesorios",
      "fecha": "2025-02-04",
      "portada": "medios/capsulas/cap-03-2025-alimentos-sucesorio-portada.webp",
      "paginas": [
        "medios/capsulas/cap-03-2025-alimentos-sucesorio.webp"
      ]
    },
    {
      "id": "cap-02-2025",
      "numero": "Cápsula 02-2025",
      "titulo": "Validación de documentos firmados digitalmente",
      "tema": "Firma digital",
      "fecha": "2025-01-22",
      "portada": "medios/capsulas/cap-02-2025-validacion-firma-digital-portada.webp",
      "paginas": [
        "medios/capsulas/cap-02-2025-validacion-firma-digital.webp"
      ]
    },
    {
      "id": "cap-01-2025",
      "numero": "Cápsula 01-25",
      "titulo": "Efectos de la derogatoria de pagar timbres fiscales",
      "tema": "Timbres fiscales",
      "fecha": "2025-01-22",
      "portada": "medios/capsulas/cap-01-2025-timbres-fiscales-portada.webp",
      "paginas": [
        "medios/capsulas/cap-01-2025-timbres-fiscales.webp"
      ]
    },
    {
      "id": "cap-32-2024",
      "numero": "Cápsula 32-2024",
      "titulo": "Reajuste del precio de arrendamiento de local comercial",
      "tema": "Arrendamientos",
      "fecha": "2024-12-08",
      "portada": "medios/capsulas/cap-32-2024-reajuste-alquiler-local-portada.webp",
      "paginas": [
        "medios/capsulas/cap-32-2024-reajuste-alquiler-local-p1.webp",
        "medios/capsulas/cap-32-2024-reajuste-alquiler-local-p2.webp",
        "medios/capsulas/cap-32-2024-reajuste-alquiler-local-p3.webp",
        "medios/capsulas/cap-32-2024-reajuste-alquiler-local-p4.webp"
      ]
    },
    {
      "id": "cap-31-2024",
      "numero": "Cápsula 31-2024",
      "titulo": "Aumentos de alquileres de casas de habitación",
      "tema": "Arrendamientos",
      "fecha": "2024-12-07",
      "portada": "medios/capsulas/cap-31-2024-aumento-alquiler-casa-portada.webp",
      "paginas": [
        "medios/capsulas/cap-31-2024-aumento-alquiler-casa-p1.webp",
        "medios/capsulas/cap-31-2024-aumento-alquiler-casa-p2.webp",
        "medios/capsulas/cap-31-2024-aumento-alquiler-casa-p3.webp",
        "medios/capsulas/cap-31-2024-aumento-alquiler-casa-p4.webp"
      ]
    },
    {
      "id": "cap-cambio-nombre",
      "numero": "Cápsula actualizada",
      "titulo": "Cambio de nombre y orden de apellidos",
      "tema": "Procesos no contenciosos",
      "fecha": "2024-10-11",
      "portada": "medios/capsulas/cap-cambio-nombre-orden-apellidos-portada.webp",
      "paginas": [
        "medios/capsulas/cap-cambio-nombre-orden-apellidos.webp"
      ]
    },
    {
      "id": "cap-29-2024",
      "numero": "Cápsula 29-2024",
      "titulo": "Comparativo entre monitorios arrendaticios y sumarios de desahucio",
      "tema": "Arrendamientos",
      "fecha": "2024-09-19",
      "portada": "medios/capsulas/cap-29-2024-monitorios-vs-desahucio-portada.webp",
      "paginas": [
        "medios/capsulas/cap-29-2024-monitorios-vs-desahucio.webp"
      ]
    },
    {
      "id": "cap-28-2024",
      "numero": "Cápsula 28-2024",
      "titulo": "Diferencias entre ejecuciones abstractas y de sumas líquidas",
      "tema": "Ejecución de sentencia",
      "fecha": "2024-09-19",
      "portada": "medios/capsulas/cap-28-2024-ejecuciones-portada.webp",
      "paginas": [
        "medios/capsulas/cap-28-2024-ejecuciones.webp"
      ]
    },
    {
      "id": "cap-retencion",
      "numero": "Cápsula informativa",
      "titulo": "Retención preventiva de bienes en resolución inicial: procede únicamente en monitorios arrendaticios",
      "tema": "Arrendamientos",
      "fecha": "2023-07-12",
      "portada": "medios/capsulas/cap-retencion-bienes-monitorios-portada.webp",
      "paginas": [
        "medios/capsulas/cap-retencion-bienes-monitorios.webp"
      ]
    }
  ],
  "noticias": [],
  "noticiasLegales": [
    {
      "id": "nl-21",
      "tema": "Jurisprudencia",
      "titulo": "Sala Primera: el embarazo años después de una vasectomía no genera responsabilidad médica automática",
      "imagen": "medios/noticias/21-jurisprudencia-vasectomia.png"
    },
    {
      "id": "nl-22",
      "tema": "Responsabilidad profesional",
      "titulo": "Mala asesoría legal: cuándo el abogado o notario debe indemnizar al cliente",
      "imagen": "medios/noticias/22-mala-asesoria-legal.png"
    },
    {
      "id": "nl-23",
      "tema": "Registral y catastral",
      "titulo": "El número predial como fuente de indeterminación registral y catastral en las colindancias",
      "imagen": "medios/noticias/23-numero-predial-colindancias.png"
    },
    {
      "id": "nl-24",
      "tema": "Circular",
      "titulo": "SENASA: identificación obligatoria de perros y gatos que se importen, exporten o transiten por Costa Rica",
      "imagen": "medios/noticias/24-senasa-identificacion-perros-gatos.png"
    },
    {
      "id": "nl-25",
      "tema": "Registral",
      "titulo": "Traspasos pendientes: el bien no inscrito sigue expuesto a los embargos de los acreedores del antiguo dueño",
      "imagen": "medios/noticias/25-traspasos-pendientes.png"
    },
    {
      "id": "nl-26",
      "tema": "Inteligencia artificial",
      "titulo": "Agentes de IA: la pregunta no es cuántos se tienen, sino cuánto valor generan",
      "imagen": "medios/noticias/26-agentes-ia-valor.png"
    },
    {
      "id": "nl-27",
      "tema": "Inteligencia artificial",
      "titulo": "¿Quién responde cuando la IA comete un delito? El ataque a Hugging Face y los límites del derecho",
      "imagen": "medios/noticias/27-ia-delito-hugging-face.png"
    },
    {
      "id": "nl-28",
      "tema": "Inteligencia artificial",
      "titulo": "Inteligencia artificial en Costa Rica: decidir las reglas antes de apurarse a adoptar",
      "imagen": "medios/noticias/28-ia-futuro-distopico.png"
    },
    {
      "id": "nl-29",
      "tema": "Arbitraje",
      "titulo": "Arbitraje fracasa por falta de firma: la renuncia a los tribunales comunes exige voluntad inequívoca",
      "imagen": "medios/noticias/29-arbitraje-falta-firma.png"
    },
    {
      "id": "nl-30",
      "tema": "Tecnología judicial",
      "titulo": "Primera audiencia judicial del Poder Judicial en el metaverso",
      "imagen": "medios/noticias/30-audiencia-metaverso.png"
    },
    {
      "id": "nl-31",
      "tema": "Cesión de créditos",
      "titulo": "Cesión de deuda: el cesionario debe notificar al deudor antes del cobro judicial (art. 491 del Código de Comercio)",
      "imagen": "medios/noticias/31-cesion-deuda-notificacion.png"
    },
    {
      "id": "nl-32",
      "tema": "Cesión de créditos",
      "titulo": "Sin notificación de la cesión, el deudor quedó libre de un cobro millonario por tarjeta de crédito (art. 1104 del Código Civil)",
      "imagen": "medios/noticias/32-cesion-credito-tarjeta.png"
    },
    {
      "id": "nl-33",
      "tema": "Derecho mercantil",
      "titulo": "Escisiones de sociedades: el vacío legal que el juez debe integrar por analogía",
      "imagen": "medios/noticias/33-ley-escisiones.png"
    },
    {
      "id": "nl-34",
      "tema": "Cobro judicial",
      "titulo": "Notificaciones de cobro judicial podrán llegar por correo electrónico",
      "imagen": "medios/noticias/34-cobro-judicial-correo.png"
    },
    {
      "id": "nl-35",
      "tema": "Jurisprudencia",
      "titulo": "Sala Primera confirma el rechazo de pólizas a dueños de vehículos inscritos en Uber",
      "imagen": "medios/noticias/35-polizas-uber.png"
    },
    {
      "id": "nl-36",
      "tema": "Contratos",
      "titulo": "Opción de compraventa incumplida: el caso que llegó a la Sala Primera y sus cláusulas esenciales",
      "imagen": "medios/noticias/36-opcion-compraventa.png"
    },
    {
      "id": "nl-37",
      "tema": "Ley",
      "titulo": "Ley 10946: nueva competencia cautelar de los juzgados civiles sobre servicios digitales y comercio electrónico",
      "imagen": "medios/noticias/37-ley-10946-servicios-digitales.png"
    },
    {
      "id": "nl-38",
      "tema": "Notariado",
      "titulo": "Más allá de la fe pública: el notariado hacia un enfoque de gestión de riesgos",
      "imagen": "medios/noticias/38-notariado-debida-diligencia.png"
    },
    {
      "id": "nl-39",
      "tema": "Derecho comparado",
      "titulo": "Francia aprueba el derecho a la muerte asistida",
      "imagen": "medios/noticias/39-muerte-asistida-francia.png"
    },
    {
      "id": "nl-40",
      "tema": "Inteligencia artificial y derecho",
      "titulo": "El código en la sombra: prompt injection, la instrucción que ningún juez puede leer",
      "imagen": "medios/noticias/40-prompt-injection.png"
    }
  ],
  "contactoNoticias": "¿Querés leer la noticia completa? Escribile a Wálther Daniel por los medios de contacto que ya conocés y con gusto te compartirá el texto íntegro.",
  "judix": {
    "url": "https://danielwoc.github.io/judix/",
    "grupos": [
      {
        "id": "completa",
        "nombre": "Audiencia completa",
        "casos": [
          {
            "id": "c001",
            "titulo": "La casa en disputa",
            "proceso": "Ordinario de mayor cuantía"
          },
          {
            "id": "c002",
            "titulo": "El local de la esquina",
            "proceso": "Sumario de desahucio"
          }
        ]
      },
      {
        "id": "pruebas",
        "nombre": "Audiencia y práctica de pruebas",
        "casos": [
          {
            "id": "p01",
            "titulo": "El negocio sin oxígeno",
            "proceso": "Solicitud de apertura de concurso"
          },
          {
            "id": "p02",
            "titulo": "La fiesta que terminó en juicio",
            "proceso": "Sumario de desahucio"
          },
          {
            "id": "p03",
            "titulo": "El accidente en el supermercado",
            "proceso": "Ordinario de responsabilidad del comerciante"
          },
          {
            "id": "p04",
            "titulo": "El albacea fantasma",
            "proceso": "Sucesorio · incidente de remoción de albacea"
          },
          {
            "id": "p05",
            "titulo": "¡Pero si yo ya pagué!",
            "proceso": "Monitorio dinerario"
          },
          {
            "id": "p06",
            "titulo": "El techo de la discordia",
            "proceso": "Proceso sumario · copropiedad"
          },
          {
            "id": "p07",
            "titulo": "La cerca que cambió de lugar",
            "proceso": "Interdicto de reposición de linderos"
          },
          {
            "id": "p08",
            "titulo": "Tres meses sin alquiler",
            "proceso": "Monitorio arrendaticio"
          }
        ]
      },
      {
        "id": "rapido",
        "nombre": "Despacho rápido",
        "casos": [
          {
            "id": "r01",
            "titulo": "Las cuotas de la finca",
            "proceso": "Monitorio arrendaticio"
          },
          {
            "id": "r02",
            "titulo": "Las rentas que no llegaron",
            "proceso": "Sumario de desahucio"
          },
          {
            "id": "r03",
            "titulo": "Los intereses del choque",
            "proceso": "Ejecución de sentencia"
          },
          {
            "id": "r04",
            "titulo": "La lista del mecánico",
            "proceso": "Ejecución de sentencia"
          },
          {
            "id": "r05",
            "titulo": "El embargo sin audiencia",
            "proceso": "Ordinario de daños"
          },
          {
            "id": "r06",
            "titulo": "Las tres fincas",
            "proceso": "Incidente de exceso de embargo"
          },
          {
            "id": "r07",
            "titulo": "La tapia del lindero",
            "proceso": "Interdicto de amparo de posesión"
          },
          {
            "id": "r08",
            "titulo": "La certificación del contador",
            "proceso": "Monitorio dinerario"
          },
          {
            "id": "r09",
            "titulo": "Dos jueces, una prueba",
            "proceso": "Interdicto de restitución"
          },
          {
            "id": "r10",
            "titulo": "El alero y el carro",
            "proceso": "Interdicto de amparo de posesión"
          },
          {
            "id": "r11",
            "titulo": "Los vehículos que no aparecen",
            "proceso": "Medida cautelar"
          },
          {
            "id": "r12",
            "titulo": "La casa del anterior dueño",
            "proceso": "Sumario de desahucio por tolerancia"
          },
          {
            "id": "r13",
            "titulo": "La opción de compra",
            "proceso": "Sumario de desahucio por tolerancia"
          },
          {
            "id": "r14",
            "titulo": "La mayoría que remueve",
            "proceso": "Sucesorio"
          },
          {
            "id": "r15",
            "titulo": "La madre de las premuertas",
            "proceso": "Sucesorio"
          },
          {
            "id": "r16",
            "titulo": "El treinta y seis por ciento",
            "proceso": "Monitorio dinerario"
          },
          {
            "id": "r17",
            "titulo": "La revocatoria olvidada",
            "proceso": "Sucesorio (incidente)"
          },
          {
            "id": "r18",
            "titulo": "La finca del territorio",
            "proceso": "Sucesorio"
          }
        ]
      },
      {
        "id": "tecnica",
        "nombre": "Carrera técnica",
        "casos": [
          {
            "id": "t01",
            "titulo": "Los hechos sin orden",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t02",
            "titulo": "La firma que faltaba",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t03",
            "titulo": "El vendedor que nadie demandó",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t04",
            "titulo": "Resolver y cumplir a la vez",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t05",
            "titulo": "La contestación en bloque",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t06",
            "titulo": "Las copias que no llegaron",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t07",
            "titulo": "La prórroga que llegó tarde",
            "proceso": "Proceso ordinario"
          },
          {
            "id": "t08",
            "titulo": "La recusación sin causal",
            "proceso": "Proceso ordinario"
          }
        ]
      }
    ]
  }
};
