# Ikari Minecraft Resource Hub

Portal estatico modular para compartir guias y archivos de la comunidad Ikari.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta al repositorio que servira el sitio.
2. En **Settings > Pages**, publica desde `main` y `/ (root)`.
3. La entrada es `index.html`; los modulos son `tutorial.html`, `servidores.html`, `plugins.html`, `mods.html` y `nexo.html`.

No publiques mundos, perfiles de jugadores, logs, backups, RCON, secretos de management server ni el `server.properties` de una instancia real. El archivo `config/server.properties.example` es un ejemplo limpio.

## Perfiles de memoria

Cada perfil incluye scripts Linux `.sh` y Windows `.bat`:

- 4 GB de heap JVM: aproximadamente 6 GB de RAM fisica total.
- 6 GB de heap JVM: aproximadamente 8 GB de RAM fisica total.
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

## Estructura

- `assets/site.css` y `assets/site.js`: estilos y componentes compartidos.
- `data/plugins.json`: plugins Bukkit/Paper y enlaces de publicadores.
- `data/mods-catalog.json`: catalogo ampliable de mods.
- `data/memory-profiles.json`: RAM y scripts asociados.
- `scripts/`: perfiles Linux/Windows e instalador de plugins.
- `downloads/nexo-local.zip`: panel local Nexo, sin JAR ni datos de mundo.
- `nexo-local/`: fuentes e instrucciones incluidas en el ZIP.

Paper carga plugins desde `plugins/`, pero no mods Fabric/Forge. Para mods, instala por separado el loader adecuado y comprueba si cada mod es de cliente, servidor o ambos.