#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
SERVER_JAR="${SERVER_JAR:-paper.jar}"

if [[ ! -f eula.txt ]] || ! tr -d '\r' < eula.txt | grep -qx 'eula=true'; then
  printf '%s\n' 'Lee https://aka.ms/MinecraftEULA y cambia eula=false a eula=true en eula.txt si estas de acuerdo.' >&2
  exit 1
fi

if [[ ! -f "$SERVER_JAR" ]]; then
  printf 'No se encuentra %s en esta carpeta.\n' "$SERVER_JAR" >&2
  exit 1
fi

read -r -a java_opts <<< "${JAVA_OPTS:--Xms2G -Xmx4G}"
exec java "${java_opts[@]}" -jar "$SERVER_JAR" --nogui