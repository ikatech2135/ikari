# Ikari Projects and Tools

Portal estatico modular para compartir guias y archivos de la comunidad Ikari.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta al repositorio que servira el sitio.
2. En **Settings > Pages**, publica desde `main` y `/ (root)`.
3. La entrada es `index.html`; los modulos son `tutorial.html`, `servidores.html`, `plugins.html`, `mods.html` y `nexo.html`.

Este repositorio se llama `ikari`, así que la URL predeterminada de GitHub Pages es `https://ikatech2135.github.io/ikari/`. Los enlaces canónicos, el sitemap y Open Graph usan esa dirección. Si se configura un dominio personalizado en Pages, actualiza esas referencias y `robots.txt`.

## Comprobaciones automáticas

GitHub Actions ejecuta las comprobaciones de enlaces internos, JSON, sintaxis Python, JavaScript y scripts Bash. En Windows también analiza los archivos PowerShell y ejecuta los scripts de inicio `.bat` con un JAR ficticio y un comando Java de prueba que no inicia ningún servidor. Puedes ejecutar localmente `python scripts/check_site.py`, `node --check assets/site.js` y `bash -n scripts/start-4gb.sh`.

No publiques mundos, perfiles de jugadores, logs, backups, RCON, secretos de management server ni el `server.properties` de una instancia real. El archivo `config/server.properties.example` es un ejemplo limpio.

## Perfiles de memoria

Cada perfil incluye scripts Linux/macOS `.sh` y Windows `.bat`. Son límites máximos de heap para ejemplos y pruebas; el tamaño adecuado depende de la carga, los plugins y los mods. Deja RAM física para el sistema y otros procesos:

- 2 GB de heap JVM: al menos 4 GB de RAM física total; perfil de prueba local.
- 4 GB de heap JVM: aproximadamente 6 GB de RAM fisica total.
- 6 GB de heap JVM: aproximadamente 8 GB de RAM fisica total.
- 8 GB de heap JVM: aproximadamente 10 GB de RAM física total.
- 16 GB de heap JVM: al menos 20 GB de RAM fisica total; no es para un equipo con solo 16 GB.

El heap es un maximo, no una recomendacion de ocupar toda la RAM del equipo. Los scripts requieren que la EULA se acepte manualmente y que el usuario descargue el servidor de su version.

## Nombre del archivo y loader

Los ejemplos usan `paper.jar` como nombre por defecto, pero el JAR cambia segun version, distribucion e instalador. Puedes definir el nombre existente al ejecutar Linux:

```bash
SERVER_JAR="fabric-server-launch.jar" ./scripts/start-4gb.sh
```

En Windows, define `SERVER_JAR` antes de ejecutar el `.bat` o cambia su valor por el nombre que genero el instalador.

Paper usa un JAR de PaperMC. Fabric puede generar `fabric-server-launch.jar`. Forge y algunas versiones de NeoForge crean `run.sh` / `run.bat`, argumentos propios y `user_jvm_args.txt`; usa los archivos generados por el loader y ajusta ahi la memoria. No todos los loaders arrancan con el mismo `java -jar`.

El Java requerido depende de la version de Minecraft y del loader. Verifica sus fuentes oficiales antes de iniciar.

El descargador de plugins valida SHA-512/SHA-256 con los metadatos de Modrinth y GeyserMC y comprueba que el archivo tenga descriptor de plugin antes de reemplazar una descarga existente. Linux/macOS requiere `curl`, `python3` y `sha512sum`/`sha256sum` o `shasum`; Windows requiere Windows PowerShell 5.1 o posterior. Los archivos y versiones están fijados en `scripts/download-plugins.sh` y `scripts/download-plugins.ps1`.

## Añadir un proyecto

La tarjeta **Beta · Próximamente** de la portada enlaza a `beta.html` y sus traducciones. Úsalas como plantilla: sustituye el texto de presentación, los detalles, el estado y los enlaces oficiales cuando el proyecto esté listo.

## Estructura

- `assets/site.css` y `assets/site.js`: estilos y componentes compartidos.
- `data/plugins.json`: plugins Bukkit/Paper y enlaces de publicadores.
- `data/mods-catalog.json`: catalogo ampliable de mods.
- `data/memory-profiles.json`: RAM y scripts asociados.
- `scripts/`: perfiles Linux/Windows y descargadores de plugins con comprobación de hashes.
- `beta.html`, `en/beta.html`, `pt/beta.html`: plantilla de lanzamiento de otro proyecto.
- `downloads/nexo-local.zip`: panel local Nexo, sin JAR ni datos de mundo.
- `nexo-local/`: fuentes e instrucciones incluidas en el ZIP.

Paper carga plugins desde `plugins/`, pero no mods Fabric/Forge. Para mods, instala por separado el loader adecuado y comprueba si cada mod es de cliente, servidor o ambos.
