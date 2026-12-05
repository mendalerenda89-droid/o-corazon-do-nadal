# -*- coding: utf-8 -*-
"""
O Corazón do Nadal · Puente de enchufes Tapo
============================================
Corre en el portátil de la sala (el mismo wifi que los enchufes).
Lee las órdenes del panel maestro en Firebase y enciende o apaga los enchufes Tapo.

  - Botones «Encender / Apagar» del panel maestro  → el enchufe que digas
  - Nueva partida o Reset                          → todos vuelven a su estado de inicio
  - Al resolver una prueba (al_resolver)           → ese enchufe pasa a «abrir»
  - Al empezar el vídeo final (al_video_final)     → ese enchufe pasa a «abrir» (p. ej. la estrella)

La configuración (IP de cada enchufe y tu cuenta de Tapo) va en enchufes.json, junto a este archivo.
Ese archivo es SOLO de este portátil: no lo subas a GitHub.
"""
import asyncio, json, os, sys, time, traceback
from pathlib import Path

import requests

AQUI = Path(__file__).resolve().parent
CONFIG = AQUI / "enchufes.json"

PROYECTO = "escaperoomprueba"
API_KEY = "AIzaSyD6WPMALoBWUPPYAkbT0MXkeUtT6tVT7F0"
SESION = "navidad_lugo"
URL_DOC = os.environ.get(
    "PUENTE_URL_DOC",
    f"https://firestore.googleapis.com/v1/projects/{PROYECTO}/databases/(default)/documents/juego/{SESION}",
)
SIMULAR = os.environ.get("PUENTE_SIMULAR") == "1"   # para probar sin enchufes


def hora():
    return time.strftime("%H:%M:%S")


def log(*a):
    print(f"[{hora()}]", *a, flush=True)


# ── Firestore (REST): valores con tipo ⇄ Python ──
def desde_fs(v):
    if v is None:
        return None
    if "mapValue" in v:
        return {k: desde_fs(x) for k, x in (v["mapValue"].get("fields") or {}).items()}
    if "arrayValue" in v:
        return [desde_fs(x) for x in (v["arrayValue"].get("values") or [])]
    if "integerValue" in v:
        return int(v["integerValue"])
    if "doubleValue" in v:
        return float(v["doubleValue"])
    if "booleanValue" in v:
        return bool(v["booleanValue"])
    if "stringValue" in v:
        return v["stringValue"]
    if "nullValue" in v:
        return None
    if "timestampValue" in v:
        return v["timestampValue"]
    return None


def a_fs(x):
    if x is None:
        return {"nullValue": None}
    if isinstance(x, bool):
        return {"booleanValue": x}
    if isinstance(x, int):
        return {"integerValue": str(x)}
    if isinstance(x, float):
        return {"doubleValue": x}
    if isinstance(x, str):
        return {"stringValue": x}
    if isinstance(x, dict):
        return {"mapValue": {"fields": {k: a_fs(v) for k, v in x.items()}}}
    if isinstance(x, (list, tuple)):
        return {"arrayValue": {"values": [a_fs(v) for v in x]}}
    return {"stringValue": str(x)}


SES = requests.Session()


def leer_doc():
    r = SES.get(URL_DOC, params={"key": API_KEY}, timeout=10)
    if r.status_code == 404:
        return {}
    r.raise_for_status()
    return {k: desde_fs(v) for k, v in (r.json().get("fields") or {}).items()}


def escribir(campos):
    params = [("key", API_KEY)] + [("updateMask.fieldPaths", k) for k in campos]
    r = SES.patch(URL_DOC, params=params, json={"fields": {k: a_fs(v) for k, v in campos.items()}}, timeout=10)
    r.raise_for_status()


# ── Enchufes ──
class Enchufes:
    def __init__(self, cfg):
        self.cfg = cfg["enchufes"]
        cuenta = cfg.get("cuenta_tapo") or {}
        self.email, self.password = cuenta.get("email", ""), cuenta.get("password", "")
        self.handlers = {}
        self.estado = {k: {"nombre": v.get("nombre", k), "estado": "?", "ok": False, "error": "",
                           "inicio": v.get("inicio", "on"), "abrir": v.get("abrir", "off"), "ts": 0}
                       for k, v in self.cfg.items()}
        self.cliente = None
        if not SIMULAR:
            from tapo import ApiClient
            self.cliente = ApiClient(self.email, self.password)

    async def _handler(self, k, nuevo=False):
        if SIMULAR:
            return None
        if nuevo or k not in self.handlers:
            self.handlers[k] = await self.cliente.p100(self.cfg[k]["ip"])
        return self.handlers[k]

    async def poner(self, k, valor):
        """valor: 'on' | 'off'"""
        if k not in self.cfg:
            log(f"⚠ Enchufe desconocido: {k}")
            return
        for intento in (1, 2):
            try:
                if not SIMULAR:
                    h = await self._handler(k, nuevo=intento == 2)
                    await (h.on() if valor == "on" else h.off())
                self.estado[k].update(estado=valor, ok=True, error="", ts=int(time.time() * 1000))
                log(f"🔌 {self.estado[k]['nombre']}: {'ENCENDIDO' if valor == 'on' else 'APAGADO'}")
                return
            except Exception as e:
                err = f"{type(e).__name__}: {e}"
                if intento == 2:
                    self.estado[k].update(ok=False, error=err[:200], ts=int(time.time() * 1000))
                    log(f"❌ {self.estado[k]['nombre']}: no responde ({err})")

    async def leer_todos(self):
        for k in self.cfg:
            if SIMULAR:
                if self.estado[k]["estado"] == "?":
                    self.estado[k].update(estado=self.estado[k]["inicio"], ok=True)
                continue
            try:
                h = await self._handler(k)
                info = await h.get_device_info()
                self.estado[k].update(estado="on" if getattr(info, "device_on", False) else "off", ok=True, error="")
            except Exception as e:
                self.estado[k].update(ok=False, error=f"{type(e).__name__}: {e}"[:200])
                log(f"❌ {self.estado[k]['nombre']} ({self.cfg[k].get('ip')}): no responde. ¿IP correcta? ¿mismo wifi?")

    async def a_inicio(self):
        for k in self.cfg:
            await self.poner(k, self.estado[k]["inicio"])


async def principal():
    if not CONFIG.exists():
        print("Falta enchufes.json. Copia enchufes.ejemplo.json como enchufes.json y rellénalo.")
        input("Pulsa Intro para salir…")
        return
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    pausa = float(cfg.get("segundos_entre_lecturas", 1.5))
    E = Enchufes(cfg)
    log("Puente de enchufes en marcha." + (" (MODO SIMULACIÓN)" if SIMULAR else ""))
    await E.leer_todos()

    def publicar():
        try:
            escribir({"enchufes": E.estado, "enchufes_visto": int(time.time() * 1000)})
        except Exception as e:
            log("⚠ No se pudo publicar el estado en Firebase:", e)

    publicar()
    base = None
    ultimo_latido = time.time()
    while True:
        try:
            d = await asyncio.to_thread(leer_doc)
        except Exception as e:
            log("⚠ Sin conexión con Firebase:", e)
            await asyncio.sleep(5)
            continue
        cambio = False
        partida = d.get("partida_id")
        res = set(int(x) for x in (d.get("resueltas") or []) if str(x).lstrip("-").isdigit())
        cmd = d.get("enchufe_cmd") or {}
        cmd_ts = int(cmd.get("ts") or 0)
        video = d.get("video_estado") or ""
        if base is None:
            base = {"partida": partida, "res": res, "cmd_ts": cmd_ts, "video": video}
        else:
            # nueva partida o reset → estado de inicio
            if partida != base["partida"]:
                log("↺ Nueva partida / reset: enchufes a su estado de inicio")
                await E.a_inicio()
                base.update(partida=partida, res=set(), video="")
                cambio = True
            # pruebas resueltas
            for pid in sorted(res - base["res"]):
                for k, c in E.cfg.items():
                    if pid in [int(x) for x in c.get("al_resolver", [])]:
                        log(f"✓ Prueba {pid} resuelta → {E.estado[k]['nombre']}")
                        await E.poner(k, E.estado[k]["abrir"])
                        cambio = True
            base["res"] = res
            # vídeo final
            if video == "reproduciendo" and base["video"] != "reproduciendo":
                for k, c in E.cfg.items():
                    if c.get("al_video_final"):
                        log(f"🎬 Vídeo final → {E.estado[k]['nombre']}")
                        await E.poner(k, E.estado[k]["abrir"])
                        cambio = True
            base["video"] = video
            # órdenes del maestro
            if cmd_ts > base["cmd_ts"]:
                base["cmd_ts"] = cmd_ts
                k, v = cmd.get("id"), cmd.get("estado")
                if k == "todos" and v == "inicio":
                    await E.a_inicio()
                elif k == "todos" and v == "leer":
                    await E.leer_todos()
                elif v in ("on", "off"):
                    await E.poner(k, v)
                cambio = True
        if cambio or time.time() - ultimo_latido > 30:
            ultimo_latido = time.time()
            await asyncio.to_thread(publicar)
        await asyncio.sleep(pausa)


if __name__ == "__main__":
    try:
        asyncio.run(principal())
    except KeyboardInterrupt:
        pass
    except Exception:
        traceback.print_exc()
        input("Pulsa Intro para salir…")
