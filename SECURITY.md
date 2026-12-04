# Seguridad

Para comunicar una vulnerabilidad del sitio o del panel local, usa [Report a vulnerability](https://github.com/ikatech2135/ikari/security/advisories/new) para enviar un aviso privado, si la opción está habilitada en el repositorio.

Si el formulario privado no está disponible, [abre una incidencia](https://github.com/ikatech2135/ikari/issues/new) indicando solo que necesitas un canal privado. No incluyas detalles técnicos, archivos, claves ni pasos de reproducción en una incidencia pública. Espera a recibir instrucciones antes de compartirlos.

Al enviar el reporte por un canal privado, incluye versión, sistema operativo, pasos de reproducción y el impacto observado. Nunca publiques claves, contraseñas, tokens ni archivos privados de servidores.

La opción de reportes privados se habilita en **Settings > Security and quality > Advanced Security > Private vulnerability reporting**. No se pudo confirmar desde este repositorio si está activada; el propietario debe comprobarlo en GitHub. Consulta la [guía oficial de GitHub](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).

El panel local está limitado a loopback y no debe exponerse a Internet ni mediante redirección de puertos.
