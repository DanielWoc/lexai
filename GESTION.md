# Cómo actualizar el sitio de LexAi

Todo el contenido vive en **`contenido.js`**. La página (`index.html`) lo lee y se arma sola: no hace falta tocar el diseño.

| Quiero…                         | Hago esto                                                                                       |
|---------------------------------|-------------------------------------------------------------------------------------------------|
| Agregar un video                | Subir el `.mp4` a `medios/videos/` y añadir una línea en `videos` (id, titulo, archivo, portada). |
| Cambiar el video de estreno     | Escribir su `id` en `estreno`.                                                                  |
| Agregar un afiche               | Subir la imagen a `medios/afiches/` y añadir una línea en `afiches`.                            |
| Destacar afiches junto al video | Poner `destacado: true` (se muestran los dos primeros destacados).                              |
| Ordenar piezas                  | Mover la línea dentro de la lista: el orden de la lista es el orden en pantalla.               |
| Reemplazar una pieza            | Subir el archivo nuevo con el mismo nombre, o cambiar la ruta en `archivo`.                     |
| Agregar una cápsula             | Subirla a `medios/capsulas/` (imagen o PDF) o usar su enlace de Canva, y añadirla en `capsulas`. |
| Agregar una noticia             | Añadirla en `noticias` con categoría, fechas, las tres respuestas y el enlace a la fuente oficial. |

## Dos maneras de hacerlo

1. **Desde Claude (recomendado):** se pide el cambio en la conversación, con el archivo adjunto si lo hay. Claude edita `contenido.js`, sube los medios y publica el cambio en GitHub.
2. **Desde GitHub en el navegador:** en el repositorio, abrir `contenido.js` → lápiz (*Edit*) → *Commit changes*. Los medios se suben con *Add file → Upload files* dentro de la carpeta `medios/`.

GitHub Pages vuelve a publicar el sitio en uno o dos minutos. **La dirección no cambia, así que el código QR sigue funcionando.**

## Límites prácticos

- Cada archivo debe pesar menos de 100 MB (recomendado: menos de 25 MB por video).
- Videos en MP4 (H.264). Imágenes en WebP, JPG o PNG.
- Las comas importan: cada elemento de una lista va separado por coma, salvo el último.

## Acceso con clave

- Al entrar por el enlace o el QR, el sitio pide una clave. Con cualquiera de las claves vigentes se abre todo el contenido; el navegador la recuerda en ese dispositivo.
- JUDIX es un sitio aparte y sigue abierto sin clave.
- El botón «Salir» (barra superior y pie de página) cierra la sesión en ese dispositivo: para volver a entrar se pide de nuevo la clave.
- Las claves **no** están escritas en el sitio: `acceso.js` guarda solo sus huellas cifradas (SHA-256 con sal).
- Para agregar, cambiar o quitar una clave, pídaselo a Claude: se regenera la lista de huellas. Al quitar una clave, quien la usaba deberá ingresar una vigente.
- Es una medida disuasoria: GitHub Pages es un alojamiento estático, sin servidor que verifique la clave.

## Perfil administrador

- En la pantalla de entrada hay dos pestañas: **Visitante** (las siete claves) y **Administrador** (una clave única, solo del administrador).
- **Activación, una sola vez:** pestaña Administrador → «Primera vez: activar el perfil de administrador». Se elige la clave de administrador (mínimo 10 caracteres) y se pega la autorización de GitHub, creada en <https://github.com/settings/personal-access-tokens/new> con *Repository access* → **Only select repositories → lexai** y *Permissions* → **Contents: Read and write**. La autorización queda guardada **cifrada con la clave de administrador** en `admin-llave.json`; sin esa clave, el archivo no sirve.
- **Mover:** mantener presionada una pieza (video, afiche, cápsula o noticia) y arrastrarla con el dedo al nuevo lugar. Con ratón, basta arrastrarla.
- **Eliminar:** al arrastrar aparece abajo el **borrador** («Soltá aquí para eliminar»); soltar la pieza encima la elimina. «Deshacer», en la barra inferior, revierte el último cambio.
- **★** destaca un afiche junto al estreno o elige el video de estreno.
- **Subir:** cada sección tiene su botón — «Subir afiche o video» (Publicidad en línea), «Subir cápsula» (acepta PDF o imágenes de las páginas) y «Subir noticia» (Radar legal). El sitio prepara las imágenes, las portadas y las páginas de las cápsulas, y publica todo en un solo paso.
- **Videos en cualquier formato** (MOV del iPhone, MP4, WebM, AVI, MKV…), hasta 200 MB. Como GitHub no acepta envíos de más de unos 40 MB desde el navegador, el sitio manda los videos grandes en partes de 16 MB (`.parte01`, `.parte02`…) y el proceso automático las une antes de convertir. El original llega a `medios/subidas/` y el proceso automático *Convertir videos* (`.github/workflows/convertir-videos.yml`) lo transforma en MP4 H.264 + AAC, que se reproduce en todo teléfono y navegador: lo endereza si se grabó vertical, lo deja en máximo 1080p y 30 cuadros por segundo, ajusta los videos HDR, **quita la ubicación GPS** y demás datos internos del teléfono, genera la portada si falta y borra el original. Suele tardar de 2 a 3 minutos (un poco más si el video es grande); mientras tanto el administrador ve la etiqueta «Convirtiendo…» y los visitantes no ven el video. Si un archivo no se puede convertir, la etiqueta lo dice y basta arrastrarlo al borrador. El avance se puede seguir en la pestaña *Actions* del repositorio.
- Cada cambio se publica al instante en GitHub. El administrador lo ve de inmediato; los visitantes, en uno o dos minutos (lo que tarda GitHub Pages en actualizar el sitio).
- Eliminar quita la pieza del sitio; el archivo original queda en `medios/` por si hiciera falta recuperarla.
- Casos de simulación no tiene subida: sus casos viven en JUDIX.
- Si la autorización de GitHub vence o se olvida la clave, se repite la activación con una autorización válida.
- Librerías incluidas en `vendor/`: SortableJS (arrastre, licencia MIT) y PDF.js (lectura de PDF, licencia Apache 2.0).
