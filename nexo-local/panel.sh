#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PANEL_PYTHON="${PANEL_PYTHON:-python3}"
PYTHON_PATH="$(command -v "$PANEL_PYTHON" 2>/dev/null || true)"

if [[ -z "$PYTHON_PATH" ]]; then
  printf 'No se encuentra Python 3. Define PANEL_PYTHON con la ruta ejecutable.\n' >&2
  exit 1
fi

exec "$PYTHON_PATH" panel_server.py