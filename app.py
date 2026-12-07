"""Backend ligero de la POC PokeAPI (Flask), estructura plana.

- GET /health                  -> estado del servicio.
- GET /api/pokemon/<id|nombre> -> consulta PokeAPI y devuelve datos limpios,
                                  incluyendo imagen y sonido (grito).
- Sirve index.html y app.js desde esta misma carpeta.
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

import requests
from flask import Flask, Response, jsonify, send_from_directory

POKEAPI_BASE: str = "https://pokeapi.co/api/v2"
PUERTO_BACKEND: int = 8000
TIMEOUT_SEGUNDOS: int = 8
FRONTEND_DIR: Path = Path(__file__).resolve().parent

if not (FRONTEND_DIR / "index.html").is_file():
    raise SystemExit(f"No se encontró index.html en: {FRONTEND_DIR}")

# Solo minúsculas, dígitos y guiones: evita alterar la ruta hacia PokeAPI.
PATRON_IDENTIFICADOR = re.compile(r"^[a-z0-9-]{1,50}$")

app = Flask(__name__)


def error_json(mensaje: str, codigo: int) -> tuple[Response, int]:
    return jsonify({"error": mensaje, "status": codigo}), codigo


def extraer_imagen(datos: dict[str, Any]) -> str | None:
    """Prefiere el arte oficial; si no existe, usa el sprite frontal por defecto.

    Ambos campos pueden ser null en PokeAPI, por eso cada nivel se protege.
    """
    sprites = datos.get("sprites") or {}
    artwork = ((sprites.get("other") or {}).get("official-artwork") or {}).get("front_default")
    return artwork or sprites.get("front_default")


def extraer_sonido(datos: dict[str, Any]) -> str | None:
    """Grito más reciente; si no hay, el 'legacy'. Ambos pueden ser null."""
    gritos = datos.get("cries") or {}
    return gritos.get("latest") or gritos.get("legacy")


def limpiar_pokemon(datos: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": datos["id"],
        "name": datos["name"],
        "height": datos["height"],
        "weight": datos["weight"],
        "types": [t["type"]["name"] for t in datos["types"]],
        "abilities": [a["ability"]["name"] for a in datos["abilities"]],
        "image": extraer_imagen(datos),
        "cry": extraer_sonido(datos),
    }


@app.get("/health")
def health() -> Response:
    return jsonify({"status": "ok", "service": "poc-pokeapi-backend"})


@app.get("/api/pokemon/<identificador>")
def obtener_pokemon(identificador: str):
    identificador = identificador.strip().lower()
    if not PATRON_IDENTIFICADOR.match(identificador):
        return error_json("Identificador inválido: use nombre o ID (a-z, 0-9, guion).", 400)

    url = f"{POKEAPI_BASE}/pokemon/{identificador}"
    try:
        respuesta = requests.get(url, timeout=TIMEOUT_SEGUNDOS)
    except requests.Timeout:
        return error_json("PokeAPI no respondió a tiempo.", 502)
    except requests.RequestException as exc:
        return error_json(f"No fue posible conectar con PokeAPI: {exc}", 502)

    if respuesta.status_code == 404:
        return error_json(f"Pokémon '{identificador}' no encontrado.", 404)
    if not respuesta.ok:
        return error_json(f"PokeAPI respondió con estado {respuesta.status_code}.", 502)

    try:
        return jsonify(limpiar_pokemon(respuesta.json()))
    except (ValueError, KeyError, TypeError):
        return error_json("Respuesta inesperada de PokeAPI.", 502)


@app.get("/")
def index() -> Response:
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/app.js")
def script() -> Response:
    return send_from_directory(FRONTEND_DIR, "app.js")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=PUERTO_BACKEND, debug=False)