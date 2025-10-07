#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-4173}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT_DIR"

if command -v python3 >/dev/null 2>&1; then
  echo ""
  echo "Sirviendo juego en http://localhost:${PORT}"
  echo "Presiona Ctrl+C para detener el servidor."
  echo ""
  exec python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  echo ""
  echo "Sirviendo juego en http://localhost:${PORT}"
  echo "Presiona Ctrl+C para detener el servidor."
  echo ""
  exec python -m http.server "$PORT"
else
  echo "No se encontró Python. Instálalo o usa cualquier servidor estático para servir el directorio actual."
  exit 1
fi
