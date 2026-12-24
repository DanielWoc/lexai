#!/usr/bin/env python3
"""LexAi · conversión automática de videos.

Los videos que el administrador sube desde el sitio llegan en su formato
original (MOV del iPhone, MKV, WebM, AVI, MP4 con HEVC...) a medios/subidas/
y quedan en contenido.js con "procesando": true, ocultos para los visitantes.
Los videos de más de 16 MB llegan en partes (ARCHIVO.parte01, .parte02…,
"partes": N), porque GitHub no acepta envíos grandes desde el navegador;
aquí se unen antes de convertirlos.
Este programa los convierte a MP4 (H.264 + AAC, inicio rápido), que se
reproduce en cualquier teléfono y navegador, genera la portada si falta,
borra el original y deja el video visible.

  convertir_videos.py convertir CARPETA   convierte los pendientes en CARPETA
  convertir_videos.py publicar CARPETA    los integra al repositorio y hace push
"""
import json, os, shutil, subprocess, sys, time

RUTA = "contenido.js"
MARCA = "window.LEXAI ="
LIMITE = 95 * 1024 * 1024          # GitHub rechaza archivos de más de 100 MB
INTENTOS = [                       # lado mayor, calidad (CRF), tope de bits
    (1920, 23, "6M"),
    (1280, 26, "3M"),
    (960, 30, "1500k"),
]


def leer():
    with open(RUTA, encoding="utf-8") as f:
        t = f.read()
    k = t.rindex(MARCA)
    j = t[k + len(MARCA):].strip()
    if j.endswith(";"):
        j = j[:-1]
    return t[:k], json.loads(j)


def escribir(cab, datos):
    with open(RUTA, "w", encoding="utf-8") as f:
        f.write(cab + MARCA + " " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n")


def pendientes(datos):
    return [v for v in datos.get("videos", []) if v.get("procesando") and v.get("archivo")]


def sondear(ruta):
    r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", ruta],
                       capture_output=True, text=True)
    return json.loads(r.stdout or "{}")


def cuadros(v):
    for clave in ("avg_frame_rate", "r_frame_rate"):
        try:
            a, b = v.get(clave, "0/1").split("/")
            if float(b):
                return float(a) / float(b)
        except ValueError:
            pass
    return 0


def ffmpeg(args):
    r = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-v", "error", "-y"] + args, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-1500:], file=sys.stderr)
    return r.returncode == 0


def codificar(entrada, salida, lado, crf, tope, video, hdr):
    filtros = []
    if hdr:  # HDR (HLG o PQ del teléfono) → rango normal, para que no se vea lavado
        filtros.append("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,"
                       "tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv")
    filtros.append(f"scale='min({lado},iw)':'min({lado},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2")
    if cuadros(video) > 31:
        filtros.append("fps=30")
    filtros.append("format=yuv420p")
    return ffmpeg(["-i", entrada, "-map", "0:v:0", "-map", "0:a:0?", "-vf", ",".join(filtros),
                   "-c:v", "libx264", "-preset", "medium", "-profile:v", "high", "-crf", str(crf),
                   "-maxrate", tope, "-bufsize", str(int(tope.rstrip("Mk")) * 2) + tope[-1],
                   "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                   "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-ar", "48000",
                   "-map_metadata", "-1", "-map_chapters", "-1", "-sn", "-dn",
                   "-movflags", "+faststart", salida])


def convertir_uno(entrada, salida):
    info = sondear(entrada)
    video = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"
                  and not (s.get("disposition") or {}).get("attached_pic")), None)
    if not video:
        raise RuntimeError("el archivo no tiene una pista de video legible")
    hdr = video.get("color_transfer") in ("smpte2084", "arib-std-b67")
    os.makedirs(os.path.dirname(salida), exist_ok=True)
    for lado, crf, tope in INTENTOS:
        ok = codificar(entrada, salida, lado, crf, tope, video, hdr)
        if not ok and hdr:
            ok = codificar(entrada, salida, lado, crf, tope, video, False)
        if not ok:
            raise RuntimeError("ffmpeg no pudo convertir el archivo")
        if os.path.getsize(salida) <= LIMITE:
            return
        print(f"  {os.path.getsize(salida) // 1048576} MB: demasiado grande, se reduce la resolución")
    raise RuntimeError("el video sigue pesando más de 95 MB aun reducido")


def portada(video_mp4, salida):
    dur = float((sondear(video_mp4).get("format") or {}).get("duration") or 0)
    os.makedirs(os.path.dirname(salida), exist_ok=True)
    return ffmpeg(["-ss", f"{min(1.0, dur / 3):.2f}", "-i", video_mp4, "-frames:v", "1",
                   "-vf", "scale='min(1280,iw)':-2", "-q:v", "3", salida])


def partes_de(v):
    n = int(v.get("partes") or 0)
    return [f"{v['archivo']}.parte{i:02d}" for i in range(1, n + 1)]


def archivos_subidos(v):
    return partes_de(v) or [v["archivo"]]


def destino(v):
    base = os.path.splitext(os.path.basename(v["archivo"]))[0]
    return "medios/videos/" + base + ".mp4"


def convertir(carpeta):
    cab, datos = leer()
    resultado = {}
    os.makedirs(carpeta, exist_ok=True)
    for v in pendientes(datos):
        entrada = v["archivo"]
        r = {"original": entrada, "borrar": archivos_subidos(v)}
        print(f"«{v.get('titulo', v['id'])}» ({entrada})")
        unido = None
        try:
            faltan = [a for a in archivos_subidos(v) if not os.path.isfile(a)]
            if faltan:
                raise RuntimeError(f"no se encontró el archivo subido ({len(faltan)} faltante/s)")
            if partes_de(v):  # se reconstruye el archivo original, byte a byte
                unido = entrada = os.path.join(carpeta, "unido-" + os.path.basename(v["archivo"]))
                with open(unido, "wb") as salida:
                    for parte in partes_de(v):
                        with open(parte, "rb") as f:
                            shutil.copyfileobj(f, salida, 1 << 20)
                print(f"  {len(partes_de(v))} partes unidas ({os.path.getsize(unido) // 1048576} MB)")
            mp4 = destino(v)
            convertir_uno(entrada, os.path.join(carpeta, mp4))
            r.update(ok=True, archivo=mp4)
            p = v.get("portada") or mp4[:-4] + ".jpg"
            r["portada"] = p
            if not os.path.isfile(p):
                if portada(os.path.join(carpeta, mp4), os.path.join(carpeta, p)):
                    print("  portada generada")
                else:
                    r["portada"] = ""
            print(f"  listo: {mp4} ({os.path.getsize(os.path.join(carpeta, mp4)) // 1024} KB)")
        except Exception as e:  # noqa: BLE001 — se informa y se marca la falla
            print(f"  NO SE PUDO CONVERTIR: {e}", file=sys.stderr)
            r.update(ok=False, motivo=str(e))
        finally:
            if unido and os.path.isfile(unido):
                os.remove(unido)
        resultado[v["id"]] = r
    with open(os.path.join(carpeta, "resultado.json"), "w", encoding="utf-8") as f:
        json.dump(resultado, f, ensure_ascii=False, indent=2)
    print(f"{len(resultado)} video(s) procesado(s).")


def integrar(carpeta):
    """Copia los archivos convertidos y actualiza contenido.js. Devuelve los títulos listos."""
    with open(os.path.join(carpeta, "resultado.json"), encoding="utf-8") as f:
        resultado = json.load(f)
    cab, datos = leer()
    hechos = []
    for v in datos.get("videos", []):
        r = resultado.get(v.get("id"))
        if not r or not v.get("procesando") or v.get("archivo") != r["original"]:
            continue  # eliminado o cambiado mientras tanto
        v.pop("procesando", None)
        if r["ok"]:
            for clave in ("archivo", "portada"):
                if r.get(clave) and os.path.isfile(os.path.join(carpeta, r[clave])):
                    os.makedirs(os.path.dirname(r[clave]), exist_ok=True)
                    shutil.copyfile(os.path.join(carpeta, r[clave]), r[clave])
            v["archivo"] = r["archivo"]
            if r.get("portada"):
                v["portada"] = r["portada"]
            v.pop("falla", None)
            v.pop("partes", None)
        else:
            v["falla"] = True
        # El original (o sus partes) ya no sirve: convertido, o ilegible para ffmpeg
        for a in r.get("borrar") or [r["original"]]:
            if os.path.isfile(a):
                os.remove(a)
        hechos.append(v.get("titulo", v["id"]))
    if hechos:
        escribir(cab, datos)
    return hechos


def git(*args, ok=False):
    r = subprocess.run(["git"] + list(args), capture_output=True, text=True)
    if r.returncode and not ok:
        raise RuntimeError("git " + " ".join(args) + ": " + r.stderr.strip())
    return r


def publicar(carpeta):
    rama = os.environ.get("RAMA") or git("rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    for intento in range(1, 6):
        git("fetch", "-q", "origin", rama)
        git("reset", "-q", "--hard", "origin/" + rama)
        hechos = integrar(carpeta)
        git("add", "-A", "medios", RUTA)
        if not hechos or git("diff", "--cached", "--quiet", ok=True).returncode == 0:
            print("No hay cambios que publicar.")
            return False
        titulo = hechos[0] if len(hechos) == 1 else f"{len(hechos)} videos"
        git("commit", "-q", "-m", f"Convierte a MP4 para todo teléfono: «{titulo}»" if len(hechos) == 1
            else f"Convierte a MP4 para todo teléfono: {titulo}")
        if git("push", "-q", "origin", "HEAD:" + rama, ok=True).returncode == 0:
            print("Publicado: " + ", ".join(hechos))
            return True
        print(f"El repositorio cambió mientras tanto; nuevo intento ({intento}).")
        time.sleep(4 * intento)
    raise RuntimeError("no se pudo publicar después de varios intentos")


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("convertir", "publicar"):
        sys.exit(__doc__)
    if sys.argv[1] == "convertir":
        convertir(sys.argv[2])
    else:
        publicado = publicar(sys.argv[2])
        salida = os.environ.get("GITHUB_OUTPUT")
        if salida:
            with open(salida, "a") as f:
                f.write("publicado=" + ("si" if publicado else "no") + "\n")
