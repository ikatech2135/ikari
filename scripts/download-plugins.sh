#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p plugins

download() {
  local filename="$1"
  local url="$2"
  local target="plugins/$filename"
  local partial="$target.part"
  rm -f "$partial"
  printf 'Downloading %s\n' "$filename"
  curl --fail --location --retry 3 --connect-timeout 10 --max-time 300 --output "$partial" "$url"
  if [[ "$(od -An -tx1 -N2 "$partial" | tr -d ' \n')" != "504b" ]]; then
    rm -f "$partial"
    printf 'Descarga invalida o truncada: %s\n' "$filename" >&2
    return 1
  fi
  mv -f "$partial" "$target"
}

download 'ViaVersion-5.12.3.jar' 'https://cdn.modrinth.com/data/P1OZGk5p/versions/MBRBVfoZ/ViaVersion-5.12.3.jar'
download 'ViaBackwards-5.12.3.jar' 'https://cdn.modrinth.com/data/NpvuJQoq/versions/Z5xofDU6/ViaBackwards-5.12.3.jar'
download 'ViaRewind-4.2.0.jar' 'https://cdn.modrinth.com/data/TbHIxhx5/versions/EPLCoxMK/ViaRewind-4.2.0.jar'
download 'Chunky-Paper-1.5.66.jar' 'https://cdn.modrinth.com/data/fALzjamp/versions/RBuKjN4k/Chunky-Paper-1.5.66.jar'
download 'Geyser-Spigot.jar' 'https://download.geysermc.org/v2/projects/geyser/versions/2.12.1/builds/1317/downloads/spigot'
download 'floodgate-spigot.jar' 'https://download.geysermc.org/v2/projects/floodgate/versions/2.2.5/builds/141/downloads/spigot'
download 'GrimAC-2.3.75.jar' 'https://cdn.modrinth.com/data/LJNGWSvH/versions/ffdTOsfX/grimac-bukkit-2.3.75-f319e16.jar'
download 'SkinsRestorer-15.12.6.jar' 'https://cdn.modrinth.com/data/TsLS8Py5/versions/ziIzW16f/SkinsRestorer.jar'