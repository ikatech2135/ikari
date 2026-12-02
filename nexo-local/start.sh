#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
SERVER_JAR="${SERVER_JAR:-paper.jar}"

if [[ ! -f eula.txt ]] || ! tr -d '\r' < eula.txt | grep -qx 'eula=true'; then
  printf '%s\n' 'Lee https://aka.ms/MinecraftEULA. Si estas de acuerdo, edita eula.txt junto al JAR y deja una linea exacta: eula=true' >&2
  exit 1
fi

if [[ ! -f "$SERVER_JAR" ]]; then
  printf 'No se encuentra %s en esta carpeta.\n' "$SERVER_JAR" >&2
  exit 1
fi

if ! command -v java >/dev/null 2>&1; then
  printf '%s\n' 'No se encontro Java en PATH. Instala la version requerida por Minecraft y vuelve a intentarlo.' >&2
  exit 127
fi

read -r -a java_opts <<< "${JAVA_OPTS:--Xms2G -Xmx4G}"
printf 'Iniciando %s con opciones Java: %s\n' "$SERVER_JAR" "${java_opts[*]}"
exec java "${java_opts[@]}" -jar "$SERVER_JAR" --nogui
