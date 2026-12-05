# -*- coding: utf-8 -*-
"""Busca los enchufes Tapo de este wifi y muestra su IP, para copiarla en enchufes.json."""
import asyncio, json
from pathlib import Path
from tapo import ApiClient

async def main():
    cfg = json.loads((Path(__file__).resolve().parent / "enchufes.json").read_text(encoding="utf-8"))
    c = cfg["cuenta_tapo"]
    cli = ApiClient(c["email"], c["password"])
    print("Buscando enchufes Tapo en el wifi (10 segundos)…\n")
    n = 0
    async for r in cli.discover_devices("255.255.255.255", 10):
        try:
            d = r.get()
            ip, _ = d.address
            print(f"  {d.model:6}  IP {ip:15}  nombre en la app: {d.nickname}")
            n += 1
        except Exception as e:
            print("  (un dispositivo no respondió bien:", e, ")")
    print(f"\n{n} encontrado(s). Copia cada IP en enchufes.json.")

asyncio.run(main())
input("\nPulsa Intro para salir…")
