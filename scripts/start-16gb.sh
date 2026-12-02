#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
SERVER_JAR="${SERVER_JAR:-paper.jar}"

if [[ ! -f eula.txt ]] || ! tr -d '\r' < eula.txt | grep -qx 'eula=true'; then
  printf '%s\n' 'Lee https://aka.ms/MinecraftEULA y acepta manualmente en eula.txt antes de iniciar.' >&2
  exit 1
fi
if [[ ! -f "$SERVER_JAR" ]]; then
  printf 'No existe %s. Descarga el archivo correspondiente a tu version y loader, o define SERVER_JAR.\n' "$SERVER_JAR" >&2
  exit 1
fi

exec java -Xms4G -Xmx16G -jar "$SERVER_JAR" --nogui