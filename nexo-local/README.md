# Nexo local

Este paquete contiene solo el codigo del panel y launchers de ejemplo. No incluye `paper.jar`, plugins, mundos, `server.properties`, `eula.txt` ni datos de jugadores.

## Instalar

1. Descarga Paper desde su sitio oficial y coloca el JAR en una carpeta privada de servidor. Renómbralo a `paper.jar` o configura `SERVER_JAR` con el nombre exacto.
2. Extrae estos archivos del paquete directamente en esa carpeta, junto al JAR.
3. Conserva tu `server.properties`. Si aún no tienes `eula.txt`, ejecuta una vez `java -jar paper.jar --nogui` para que Paper lo genere y se detenga.
4. Lee https://aka.ms/MinecraftEULA. Solo si estás de acuerdo, edita `eula.txt` y deja exactamente `eula=true` en una línea. Guarda el archivo junto al JAR.
5. Windows 10/11: ejecuta `panel.bat`. Linux o macOS: usa Bash con `chmod +x panel.sh start.sh` y ejecuta `./panel.sh`.
6. Requiere Python 3.7 o posterior y Java compatible con Paper en `PATH`.
7. Abre en la misma computadora la dirección que muestra la terminal. Normalmente es `http://127.0.0.1:8765`; si ese puerto está ocupado, el panel elige otro automáticamente.

El backend usa solo Python estandar y escucha en loopback. Mantiene `/api/config`, consola y plugins unicamente en la PC local. No reenvies a Internet el puerto que muestra la terminal.

El panel edita ajustes booleanos de `server.properties` con interruptores `true/false`, incluyendo PvP, lista blanca, vuelo, Nether, generación de criaturas, hardcore, modo de juego forzado y bloques de comandos. Los cambios se guardan en `server.properties` y requieren reiniciar Paper. Deja `online-mode=true` para servidores públicos: con `false`, las cuentas no se autentican y se pueden suplantar nombres. Activa los bloques de comandos solo si confías en quienes pueden usarlos.

La lista de plugins se puede volver a leer desde el panel después de añadir o quitar JAR en `plugins/`. La consola acepta comandos de Paper y plugins de una línea, pero no comandos del sistema operativo. Las plantillas de comandos rápidos se pueden editar antes de enviarlas; elegir una plantilla no la ejecuta.

Acepta manualmente la EULA antes de iniciar Paper.

Para mods usa otro loader y otra instancia. Este panel esta pensado para Paper.
