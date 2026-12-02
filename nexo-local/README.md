# Nexo local

Este paquete contiene solo el codigo del panel y launchers de ejemplo. No incluye `paper.jar`, plugins, mundos, `server.properties`, `eula.txt` ni datos de jugadores.

## Instalar

1. Descarga Paper desde su sitio oficial y colocalo en una carpeta privada de servidor.
2. Extrae estos archivos del paquete directamente en esa carpeta, junto a `paper.jar`.
3. Conserva tu `server.properties` y `eula.txt`; no los reemplaces con ejemplos del sitio.
4. Linux: `chmod +x panel.sh start.sh` y ejecuta `./panel.sh`.
5. Windows: ejecuta `panel.bat`.
6. Abre `http://127.0.0.1:8765` en la misma computadora.

El backend usa solo Python estandar y escucha en loopback. Mantiene `/api/config`, consola y plugins unicamente en la PC local. No reenvies el puerto 8765 a Internet.

El boton Guardar fuerza `online-mode=true`; no habilita autenticacion offline. Acepta manualmente la EULA antes de iniciar Paper.

Para mods usa otro loader y otra instancia. Este panel esta pensado para Paper.