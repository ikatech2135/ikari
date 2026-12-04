#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p plugins

download() {
  local filename="$1" source="$2" identity="$3" url="$4"
  local target="plugins/$filename"
  local partial="$target.part"
  local metadata metadata_json hash size
  rm -f "$partial"
  printf 'Downloading %s\n' "$filename"
  if [[ "$source" == "modrinth" ]]; then
    metadata="https://api.modrinth.com/v2/version/$identity"
    hash="$(curl --fail --location --retry 3 --connect-timeout 10 --max-time 60 "$metadata" | python3 -c 'import json,sys; expected_name,expected_url=sys.argv[1:]; d=json.load(sys.stdin); matches=[f for f in d.get("files",[]) if f.get("filename")==expected_name and f.get("url")==expected_url]; assert len(matches)==1, "Publisher metadata did not match the pinned file"; h=matches[0].get("hashes",{}).get("sha512",""); assert len(h)==128 and all(c in "0123456789abcdef" for c in h.lower()), "Publisher SHA-512 is missing"; print(h)' "$filename" "$url")"
    if ! curl --fail --location --retry 3 --connect-timeout 10 --max-time 300 --output "$partial" "$url"; then
      rm -f "$partial"
      printf 'Download failed: %s\n' "$filename" >&2
      return 1
    fi
    if ! printf '%s  %s\n' "$hash" "$partial" | { command -v sha512sum >/dev/null 2>&1 && sha512sum --check --status || shasum -a 512 -c >/dev/null; }; then
      rm -f "$partial"
      printf 'Publisher SHA-512 check failed: %s\n' "$filename" >&2
      return 1
    fi
  else
    metadata="https://download.geysermc.org/v2/projects/$identity"
    metadata_json="$(curl --fail --location --retry 3 --connect-timeout 10 --max-time 60 "$metadata")"
    read -r hash size <<< "$(printf '%s' "$metadata_json" | python3 -c 'import json,sys; item=json.load(sys.stdin).get("downloads",{}).get("spigot",{}); h=item.get("sha256",""); assert len(h)==64 and all(c in "0123456789abcdef" for c in h.lower()), "Publisher SHA-256 is missing"; print(h, item.get("size", ""))')"
    if ! curl --fail --location --retry 3 --connect-timeout 10 --max-time 300 --output "$partial" "$url"; then
      rm -f "$partial"
      printf 'Download failed: %s\n' "$filename" >&2
      return 1
    fi
    if ! printf '%s  %s\n' "$hash" "$partial" | { command -v sha256sum >/dev/null 2>&1 && sha256sum --check --status || shasum -a 256 -c >/dev/null; }; then
      rm -f "$partial"
      printf 'Publisher SHA-256 check failed: %s\n' "$filename" >&2
      return 1
    fi
    if [[ -n "$size" && "$(wc -c < "$partial" | tr -d ' ')" != "$size" ]]; then
      rm -f "$partial"
      printf 'Publisher size check failed: %s\n' "$filename" >&2
      return 1
    fi
  fi
  if ! python3 -c 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None, "archive CRC check failed"; assert any(n.rsplit("/",1)[-1] in {"plugin.yml","paper-plugin.yml"} for n in z.namelist()), "plugin descriptor is missing"' "$partial"; then
    rm -f "$partial"
    printf 'Invalid plugin archive: %s\n' "$filename" >&2
    return 1
  fi
  mv -f "$partial" "$target"
}

download 'ViaVersion-5.12.3.jar' modrinth 'MBRBVfoZ' 'https://cdn.modrinth.com/data/P1OZGk5p/versions/MBRBVfoZ/ViaVersion-5.12.3.jar'
download 'ViaBackwards-5.12.3.jar' modrinth 'Z5xofDU6' 'https://cdn.modrinth.com/data/NpvuJQoq/versions/Z5xofDU6/ViaBackwards-5.12.3.jar'
download 'ViaRewind-4.2.0.jar' modrinth 'EPLCoxMK' 'https://cdn.modrinth.com/data/TbHIxhx5/versions/EPLCoxMK/ViaRewind-4.2.0.jar'
download 'Chunky-Paper-1.5.66.jar' modrinth 'RBuKjN4k' 'https://cdn.modrinth.com/data/fALzjamp/versions/RBuKjN4k/Chunky-Paper-1.5.66.jar'
download 'Geyser-Spigot.jar' geyser 'geyser/versions/2.12.1/builds/1317' 'https://download.geysermc.org/v2/projects/geyser/versions/2.12.1/builds/1317/downloads/spigot'
download 'floodgate-spigot.jar' geyser 'floodgate/versions/2.2.5/builds/141' 'https://download.geysermc.org/v2/projects/floodgate/versions/2.2.5/builds/141/downloads/spigot'
download 'GrimAC-2.3.75.jar' modrinth 'ffdTOsfX' 'https://cdn.modrinth.com/data/LJNGWSvH/versions/ffdTOsfX/grimac-bukkit-2.3.75-f319e16.jar'
download 'SkinsRestorer-15.12.6.jar' modrinth 'ziIzW16f' 'https://cdn.modrinth.com/data/TsLS8Py5/versions/ziIzW16f/SkinsRestorer.jar'
