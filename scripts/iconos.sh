#!/usr/bin/env bash
# Regenera app/fonts/material-symbols-rounded.woff2 con los íconos que usa el código.
# Úsalo después de agregar un <Icono nombre="..."/> nuevo:  npm run iconos
set -euo pipefail
cd "$(dirname "$0")/.."
VENV="${TMPDIR:-/tmp}/sinapsis-iconos-venv"
if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV"
  "$VENV/bin/pip" -q install fonttools brotli
fi
"$VENV/bin/python" scripts/iconos.py
