#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SERVER_JAR="${SERVER_JAR:-paper.jar}"
if [[ ! -f eula.txt ]] || ! tr -d '\r' < eula.txt | grep -qx 'eula=true'; then
  printf '%s\n' 'Lee https://aka.ms/MinecraftEULA y acepta manualmente eula=true.' >&2
  exit 1
fi
if [[ ! -f "$SERVER_JAR" ]]; then
  printf 'No existe %s. Define SERVER_JAR o coloca el JAR correspondiente.\n' "$SERVER_JAR" >&2
  exit 1
fi
exec java -Xms512M -Xmx2G -jar "$SERVER_JAR" --nogui
