REPORTA LIMPIO V3 — MAPA CORREGIDO

IMPORTANTE:
Esta versión corrige el problema "Access blocked / 403" que aparecía en el mapa.

CAMBIO REALIZADO:
La versión anterior utilizaba los tiles de OpenStreetMap:
https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png

En tu navegador esos servidores estaban devolviendo 403 por la política de uso.
La V3 utiliza Esri World Street Map como mapa base:

https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}

CÓMO ABRIR:
1. Descomprime el ZIP.
2. Abre la carpeta en Visual Studio Code.
3. Instala/usa la extensión "Live Server".
4. Clic derecho en index.html → Open with Live Server.
5. Permite la ubicación cuando el navegador la solicite.

REQUISITO:
El mapa y Leaflet necesitan Internet porque cargan recursos externos.

FUNCIONES:
- GPS real del navegador.
- Mapa interactivo.
- Marcadores de reportes.
- Foto de evidencia.
- Filtros.
- Estadísticas.
- Prioridad.
- Estados Pendiente / En proceso / Resuelto.
- IDs automáticos.
- Fecha y hora.
- Análisis de pensamiento crítico.
- Guardado local en el navegador.

NOTA:
Los datos se guardan en localStorage del navegador. No existe todavía una base de datos/servidor real.


V4 — CORRECCIÓN DEL MAPA CORTADO
Si los tiles se ven como cuadros separados, el problema es el CSS de Leaflet:
los mapas sí estaban cargando, pero el navegador no estaba aplicando correctamente
las reglas de tamaño de las imágenes.

V4:
- Mantiene Esri World Street Map.
- Corrige el tamaño de los tiles (256x256).
- Fuerza max-width/max-height de las imágenes del mapa.
- Elimina los hashes de integridad del CDN de Leaflet para evitar que el CSS/JS sea bloqueado por un hash incorrecto.
- Mantiene GPS y todas las funciones de la V3.

IMPORTANTE:
Después de abrir V4 con Live Server, haz Ctrl + F5 para recargar completamente el CSS.
