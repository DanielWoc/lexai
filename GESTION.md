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
- **Activación, una sola vez:** pestaña Administrador → «Primera vez: activar el perfil de administrador». Se elige la clave de administrador (mínimo 10 caracteres) y se pega la autorización de GitHub, creada en <https://github.com/settings/personal-access-tokens/new> con *Repository access* → **Only select repositories → lexai** y *Permissions* → **Contents: Read and write**.
- La autorización queda guardada **cifrada con la clave de administrador** en `admin-llave.json`. Sin esa clave, el archivo no sirve. Después de activar, se entra solo con la clave, en cualquier dispositivo.
- Con el perfil Administrador, sobre cada video, afiche, cápsula y noticia aparecen **◀ ▶** (mover), **★** (destacar un afiche o elegir el video de estreno) y **✕** (eliminar). **Cada cambio se publica al instante**; los visitantes lo ven en uno o dos minutos. «Deshacer último cambio» revierte el último.
- Eliminar quita la pieza del sitio; el archivo original queda en `medios/` por si hiciera falta recuperarla. Agregar material nuevo se hace por medio de Claude.
- Si la autorización de GitHub vence, se repite la activación con una autorización nueva (puede conservarse la misma clave).
- Si olvida la clave de administrador, se repite la activación: hace falta una autorización de GitHub válida, que solo puede crear el dueño de la cuenta.
