#!/usr/bin/env python3
import json
import os
import re
import socket
import subprocess
import threading
import time
import zipfile
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = int(os.environ.get("NEXO_PANEL_PORT", "8765"))
PORT_ATTEMPTS = 20
CONFIG_DEFAULTS = {
    "motd": "Servidor Paper de Minecraft",
    "max-players": "20",
    "server-port": "25565",
    "gamemode": "survival",
    "difficulty": "normal",
    "view-distance": "8",
    "simulation-distance": "6",
    "pvp": "true",
    "white-list": "false",
    "allow-flight": "false",
    "allow-nether": "true",
    "enable-command-block": "false",
    "spawn-animals": "true",
    "spawn-monsters": "true",
    "spawn-npcs": "true",
    "hardcore": "false",
    "force-gamemode": "false",
    "enforce-whitelist": "false",
    "online-mode": "true",
}
BOOLEAN_KEYS = {
    "pvp", "white-list", "allow-flight", "allow-nether", "enable-command-block",
    "spawn-animals", "spawn-monsters", "spawn-npcs", "hardcore", "force-gamemode",
    "enforce-whitelist", "online-mode",
}
LOG_LIMIT = 800
PLUGIN_CATALOG = {
    "ViaVersion-5.12.3.jar": ("ViaVersion", "Compatibilidad con clientes Java de versiones distintas"),
    "ViaBackwards-5.12.3.jar": ("ViaBackwards", "Permite clientes Java de versiones anteriores"),
    "ViaRewind-4.2.0.jar": ("ViaRewind", "Compatibilidad con clientes Java antiguos"),
    "Chunky-Paper-1.5.66.jar": ("Chunky", "Pre-generacion de chunks"),
    "Geyser-Spigot.jar": ("Geyser-Spigot", "Acceso desde Minecraft Bedrock"),
    "floodgate-spigot.jar": ("Floodgate", "Autenticacion Bedrock mediante Geyser"),
    "GrimAC-2.3.75.jar": ("GrimAC", "Anticheat de servidor"),
    "SkinsRestorer-15.12.6.jar": ("SkinsRestorer", "Comandos de skins para servidor autenticado"),
}


class ServerState:
    def __init__(self):
        self.lock = threading.RLock()
        self.process = None
        self.lines = deque(maxlen=LOG_LIMIT)
        self.next_line_id = 0
        self.stop_requested_at = None

    def add_log(self, text):
        with self.lock:
            self.lines.append({"id": self.next_line_id, "text": text.rstrip()})
            self.next_line_id += 1

    def is_running(self):
        with self.lock:
            return self.process is not None and self.process.poll() is None

    def start(self):
        with self.lock:
            if self.process is not None and self.process.poll() is None:
                return False, "Paper ya esta iniciado."
            eula_text = (ROOT / "eula.txt").read_text(encoding="utf-8") if (ROOT / "eula.txt").is_file() else ""
            if not re.search(r"(?m)^eula=true\r?$", eula_text.replace("\r\n", "\n")):
                return False, "Lee https://aka.ms/MinecraftEULA. Si estás de acuerdo, crea o edita eula.txt junto al JAR y deja esta línea exacta: eula=true"
            server_jar = find_server_jar()
            if not (ROOT / server_jar).is_file():
                return False, f"No se encuentra {server_jar}. Configura SERVER_JAR o coloca el JAR correspondiente."

            self.add_log("[Panel] Iniciando Paper...")
            launcher = "start.bat" if os.name == "nt" else "./start.sh"
            command = ["cmd.exe", "/c", launcher] if os.name == "nt" else [launcher]
            environment = os.environ.copy()
            environment["SERVER_JAR"] = server_jar
            self.process = subprocess.Popen(
                command,
                cwd=ROOT,
                env=environment,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
            )
            self.stop_requested_at = None
            threading.Thread(target=self.read_output, args=(self.process,), daemon=True).start()
            return True, "Paper se esta iniciando."

    def read_output(self, process):
        for line in process.stdout:
            self.add_log(line)
        process.stdout.close()
        self.add_log(f"[Panel] Paper termino (codigo {process.wait()}).")

    def stop(self):
        with self.lock:
            if self.process is None or self.process.poll() is not None:
                return False, "Paper no esta iniciado."
            if self.process.stdin is None:
                return False, "La consola de Paper no esta disponible."
            self.process.stdin.write("stop\n")
            self.process.stdin.flush()
            self.stop_requested_at = time.monotonic()
            self.add_log("[Panel] Solicitado apagado seguro de Paper. Esperando 15 segundos; usa Forzar cierre si no termina.")
            threading.Thread(target=self.auto_force_after_timeout, args=(self.process,), daemon=True).start()
            return True, "Apagado seguro solicitado."

    def auto_force_after_timeout(self, process):
        time.sleep(15)
        with self.lock:
            if process.poll() is not None:
                return
            self.add_log("[Panel] Paper no termino tras 15 segundos; cerrarlo manualmente con Forzar cierre.")

    def force_stop(self):
        with self.lock:
            if self.process is None or self.process.poll() is not None:
                return False, "Paper no esta iniciado."
            self.process.terminate()
            self.add_log("[Panel] Forzado el cierre de Paper.")
            return True, "Paper fue cerrado a la fuerza."

    def command(self, command):
        with self.lock:
            if self.process is None or self.process.poll() is not None:
                return False, "Inicia Paper para enviar comandos."
            if self.process.stdin is None:
                return False, "La consola de Paper no esta disponible."
            self.process.stdin.write(command + "\n")
            self.process.stdin.flush()
            self.add_log(f"> {command}")
            return True, "Comando enviado."

    def logs(self, after):
        with self.lock:
            return [line for line in self.lines if line["id"] > after], self.next_line_id


STATE = ServerState()


def read_properties():
    path = ROOT / "server.properties"
    return path.read_text(encoding="utf-8") if path.exists() else ""


def get_values(text):
    values = dict(CONFIG_DEFAULTS)
    for line in text.splitlines():
        if not line or line.lstrip().startswith(("#", "!")) or "=" not in line:
            continue
        key, value = line.split("=", 1)
        if key.strip() in values:
            values[key.strip()] = value.strip()
    for key in BOOLEAN_KEYS:
        raw = values[key].strip().lower()
        values[key] = raw if raw in {"true", "false"} else CONFIG_DEFAULTS[key]
    return values


def plugin_inventory():
    plugins = []
    for jar_path in sorted((ROOT / "plugins").glob("*.jar"), key=lambda path: path.name.lower()):
        name, description = PLUGIN_CATALOG.get(
            jar_path.name,
            (jar_path.stem.rsplit("-", 1)[0], "Plugin local no incluido en el catalogo"),
        )
        version = ""
        try:
            with zipfile.ZipFile(jar_path) as archive:
                descriptor = next(
                    (member for member in ("plugin.yml", "paper-plugin.yml") if member in archive.namelist()),
                    None,
                )
                if descriptor:
                    content = archive.read(descriptor).decode("utf-8", errors="replace")
                    version_match = re.search(r"(?m)^version:\s*[\"']?([^\"'\r\n]+)", content)
                    name_match = re.search(r"(?m)^name:\s*[\"']?([^\"'\r\n]+)", content)
                    if version_match:
                        version = version_match.group(1).strip()
                    if name_match and jar_path.name not in PLUGIN_CATALOG:
                        name = name_match.group(1).strip()
        except (OSError, zipfile.BadZipFile):
            version = "JAR invalido"
        plugins.append({"name": name, "version": version or "ver descriptor", "description": description, "file": jar_path.name})
    plugins.append({"name": "spark", "version": "Paper", "description": "Perfilado de rendimiento incluido en Paper", "file": "incluido en Paper"})
    return plugins


def validate_values(values):
    if not isinstance(values, dict):
        raise ValueError("El formato de configuracion no es valido.")
    result = {}
    for key, current in CONFIG_DEFAULTS.items():
        value = values.get(key, current)
        if key == "motd":
            if not isinstance(value, str) or len(value) > 59 or any(ord(char) < 32 for char in value):
                raise ValueError("El nombre del servidor debe tener hasta 59 caracteres.")
            result[key] = value
        elif key in {"max-players", "server-port", "view-distance", "simulation-distance"}:
            try:
                number = int(value)
            except (TypeError, ValueError) as error:
                raise ValueError(f"El valor de {key} debe ser numerico.") from error
            limits = {
                "max-players": (1, 1000),
                "server-port": (1, 65535),
                "view-distance": (2, 32),
                "simulation-distance": (2, 32),
            }
            minimum, maximum = limits[key]
            if not minimum <= number <= maximum:
                raise ValueError(f"El valor de {key} debe estar entre {minimum} y {maximum}.")
            result[key] = str(number)
        elif key == "gamemode":
            if value not in {"survival", "creative", "adventure", "spectator"}:
                raise ValueError("Modo de juego no valido.")
            result[key] = value
        elif key == "difficulty":
            if value not in {"peaceful", "easy", "normal", "hard"}:
                raise ValueError("Dificultad no valida.")
            result[key] = value
        else:
            if value not in {True, False, "true", "false"}:
                raise ValueError(f"El valor de {key} debe ser booleano.")
            result[key] = str(value).lower()
    return result


def save_properties(values):
    validated = validate_values(values)
    old_lines = read_properties().splitlines()
    found = set()
    output = []
    known_keys = set(validated)
    for line in old_lines:
        if not line or line.lstrip().startswith(("#", "!")) or "=" not in line:
            output.append(line)
            continue
        key = line.split("=", 1)[0].strip()
        if key not in known_keys:
            output.append(line)
            continue
        if key in found:
            continue
        output.append(f"{key}={validated[key]}")
        found.add(key)
    for key, value in validated.items():
        if key not in found:
            output.append(f"{key}={value}")
    target = ROOT / "server.properties"
    temporary = ROOT / "server.properties.tmp"
    temporary.write_text("\n".join(output) + "\n", encoding="utf-8")
    os.replace(temporary, target)
    return {**validated}


def validate_command(command):
    if not isinstance(command, str) or len(command) > 512 or any(ord(char) < 32 or ord(char) == 127 for char in command):
        return None
    command = command.strip()
    if command.startswith("/"):
        command = command[1:]
    return command or None


def find_server_jar():
    configured = os.environ.get("SERVER_JAR", "").strip()
    candidates = [configured] if configured else []
    candidates += ["paper.jar", "purpur.jar", "server.jar", "fabric-server-launch.jar"]
    candidates += sorted(path.name for path in ROOT.glob("*.jar") if path.is_file())
    seen = set()
    for name in candidates:
        if name and name not in seen:
            seen.add(name)
            path = ROOT / name
            if path.is_file():
                return name
    return configured or "paper.jar"


class PanelHandler(BaseHTTPRequestHandler):
    server_version = "NexoLocalPanel/1.0"

    def log_message(self, _format, *_args):
        return

    def request_is_local(self, require_origin=False):
        host = self.headers.get("Host", "")
        if host not in {
            f"127.0.0.1:{PORT}",
            f"localhost:{PORT}",
            f"[::1]:{PORT}",
        }:
            return False
        origin = self.headers.get("Origin")
        allowed_origins = {
            f"http://127.0.0.1:{PORT}",
            f"http://localhost:{PORT}",
            f"http://[::1]:{PORT}",
        }
        return origin in allowed_origins if require_origin else origin is None or origin in allowed_origins

    def send_json(self, status, value):
        body = json.dumps(value, ensure_ascii=True).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.request_is_local():
            self.send_error(403)
            return
        route = urlparse(self.path)
        if route.path == "/" or route.path == "/panel.html":
            body = (ROOT / "panel.html").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
        elif route.path == "/api/status":
            self.send_json(200, {"running": STATE.is_running()})
        elif route.path == "/api/config":
            self.send_json(200, {"values": get_values(read_properties()), "text": read_properties()})
        elif route.path == "/api/plugins":
            self.send_json(200, {"plugins": plugin_inventory()})
        elif route.path == "/api/logs":
            query = parse_qs(route.query)
            try:
                after = max(-1, int(query.get("after", ["-1"])[0]))
            except ValueError:
                after = -1
            lines, cursor = STATE.logs(after)
            self.send_json(200, {"lines": lines, "cursor": cursor, "running": STATE.is_running()})
        else:
            self.send_error(404)

    def do_POST(self):
        if not self.request_is_local(require_origin=True):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > 32768:
                raise ValueError("Tamano de solicitud no valido.")
            payload = json.loads(self.rfile.read(length))
            route = urlparse(self.path).path
            if route == "/api/config":
                values = save_properties(payload.get("values"))
                self.send_json(200, {"ok": True, "values": values})
            elif route == "/api/start":
                ok, message = STATE.start()
                self.send_json(200 if ok else 409, {"ok": ok, "message": message})
            elif route == "/api/stop":
                ok, message = STATE.stop()
                self.send_json(200 if ok else 409, {"ok": ok, "message": message})
            elif route == "/api/force-stop":
                ok, message = STATE.force_stop()
                self.send_json(200 if ok else 409, {"ok": ok, "message": message})
            elif route == "/api/command":
                command = validate_command(payload.get("command"))
                if command is None:
                    raise ValueError("Escribe un comando de Paper de una sola línea (máximo 512 caracteres).")
                ok, message = STATE.command(command)
                self.send_json(200 if ok else 409, {"ok": ok, "message": message})
            else:
                self.send_error(404)
        except (json.JSONDecodeError, UnicodeDecodeError, ValueError) as error:
            self.send_json(400, {"ok": False, "message": str(error)})
        except OSError as error:
            self.send_json(500, {"ok": False, "message": str(error)})


def main():
    global PORT
    os.chdir(ROOT)
    requested_port = PORT
    servers = []

    class IPv6Server(ThreadingHTTPServer):
        address_family = socket.AF_INET6

    ipv4_server = None
    last_error = None
    for candidate_port in range(PORT, min(PORT + PORT_ATTEMPTS, 65536)):
        try:
            ipv4_server = ThreadingHTTPServer((HOST, candidate_port), PanelHandler)
            PORT = candidate_port
            break
        except OSError as error:
            last_error = error

    if ipv4_server is None:
        print(f"No se pudo iniciar el panel: los puertos desde {PORT} están ocupados o no disponibles.")
        print("Cierra otra instancia del panel o define NEXO_PANEL_PORT con un puerto libre.")
        if last_error:
            print(f"Detalle: {last_error}")
        return 1

    if PORT != requested_port:
        print(f"No se usó el puerto {requested_port}; en cambio, se utilizó el puerto {PORT}.")

    ipv4_server.daemon_threads = True
    servers.append(ipv4_server)

    try:
        ipv6_server = IPv6Server(("::1", PORT), PanelHandler)
        ipv6_server.daemon_threads = True
        servers.append(ipv6_server)
    except OSError as error:
        print(f"Aviso: IPv6 no disponible en este equipo ({error}).")

    for server in servers:
        threading.Thread(target=server.serve_forever, daemon=True).start()

    print(f"Panel local: http://localhost:{PORT}")
    print(f"Tambien: http://127.0.0.1:{PORT} y http://[::1]:{PORT}")
    print("Solo accesible desde esta maquina; Ctrl+C para cerrar el panel.")
    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        print("\nPanel cerrado.")
    finally:
        for server in servers:
            server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
