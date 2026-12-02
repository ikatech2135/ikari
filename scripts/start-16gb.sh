#!/usr/bin/env bash
set -euo pipefail

SERVER_JAR="${SERVER_JAR:-paper.jar}"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
if [[ -f "$SCRIPT_DIR/$SERVER_JAR" ]]; then
  cd "$SCRIPT_DIR"
elif [[ -f "$SCRIPT_DIR/../$SERVER_JAR" ]]; then
  cd "$SCRIPT_DIR/.."
elif [[ -f "$SCRIPT_DIR/eula.txt" ]]; then
  cd "$SCRIPT_DIR"
elif [[ -f "$SCRIPT_DIR/../eula.txt" ]]; then
  cd "$SCRIPT_DIR/.."
else
  cd "$SCRIPT_DIR"
fi

if [[ ! -f eula.txt ]] || ! tr -d '\r' < eula.txt | grep -qx 'eula=true'; then
  printf '%s\n' 'Lee https://aka.ms/MinecraftEULA. Si estas de acuerdo, edita eula.txt junto al JAR y deja una linea exacta: eula=true' >&2
  exit 1
fi
if [[ ! -f "$SERVER_JAR" ]]; then
  printf 'No existe %s. Descarga el archivo correspondiente a tu version y loader, o define SERVER_JAR.\n' "$SERVER_JAR" >&2
  exit 1
fi
if ! command -v java >/dev/null 2>&1; then
  printf '%s\n' 'No se encontro Java en PATH. Instala la version requerida por Minecraft y el loader, y vuelve a intentarlo.' >&2
  exit 127
fi

printf 'Iniciando %s con heap maximo %s\n' "$SERVER_JAR" "16G"
exec java -Xms4G -Xmx16G -jar "$SERVER_JAR" --nogui