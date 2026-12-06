Warning: truncated output (original token count: 82028)
Total output lines: 2482

## R263 · audio según hándicap y tarjeta centrada · 3 diciembre 2026

El audio de resultados se decide por el hándicap real del jugador en todas las categorías y campos: con hándicap 0 dice únicamente Gross; con hándicap positivo o negativo dice Gross, Neto y resultado acumulado. La misma regla aplica a resumen de jugador, cierre de vuelta/ronda, consulta por hoyo, confirmación de score, mejor/peor hoyo y tarjeta Live.

En las tarjetas se conserva el cálculo acumulado, pero el rótulo queda como `+/-`. Las etiquetas de filas SCORES, YDS, HDCP, GROSS, NETO y +/- quedan centradas.

Regresión: `test-lab-player-points-audio.mjs` cubre 0, +8 y −3; `test-r246-live-48h-player-audio-summary.mjs` cubre jugador con hándicap negativo y scratch en Live.

Archivos: `index-grupal.html`, `live-view.js`, `scores-ui.js`, `live.html`, `test-lab-player-points-audio.mjs`, `test-r246-live-48h-player-audio-summary.mjs`, `release.json`, `service-worker.js`, `ROADMAP_OVERALL.md`, `ROADMAP_A_DETALLE.md`, `CONTROL_PROYECTO_SCIRE/MAPA_MAESTRO_DE_ARCHIVOS.md`, `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`, `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`.

Producción permanece intacta.


## R262 · resultado acumulado para todas las categorías · 3 diciembre 2026

La fila +/- ACUM. de la tarjeta de juego y las vistas Live muestra el resultado acumulado contra par hasta cada hoyo (neto menos par cuando hay hándicap). La fila SCORES conserva el score de cada hoyo. La tarjeta de detalle de scores incluye también +/- acumulado. Se aplica de forma general a todos los campos y categorías. Se conserva YDS oculta únicamente para JR 7/8 y JR 9/10.

Archivos: `index-grupal.html`, `live-view.js`, `scores-ui.js`, `ROADMAP_OVERALL.md`, `ROADMAP_A_DETALLE.md`, `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`.

## R261 · celda de jugador en tarjeta junior sin YDS · 3 diciembre 2026

Corrección del Preview R260: al ocultar YDS para JR 7/8 y JR 9/10, el nombre del jugador se conserva en la primera fila visible, las columnas quedan alineadas y el +/- sigue centrado. La fila YDS permanece oculta solo en esas dos categorías.

Archivos: `index-grupal.html`, `ROADMAP_OVERALL.md`, `ROADMAP_A_DETALLE.md`, `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`.

## R260 · filas de tarjeta JR 7/8 y JR 9/10 · 3 diciembre 2026

En la tarjeta grupal de Golf Score Card GT se oculta la fila YDS únicamente para JR 7/8 y JR 9/10 y se centra su fila +/- PAR. Las marcas y sus yardajes siguen almacenados; las demás categorías conservan su presentación. Producción y la tarjeta compartida de Mateo permanecen intactas.

Archivos: `index-grupal.html`, `ROADMAP_OVERALL.md`, `ROADMAP_A_DETALLE.md`, `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`.

## R259 · categorías JR y presentación SCORES · 3 diciembre 2026

Cambio limitado a juniors; controles y datos adultos conservados. Marcas JR12/13 y JR15/18 manuales. JR9/10 San Isidro usa Plateado con nombre JR9/10. Fuente JR7/8 pendiente; no se inventan yardas. No se modificó ni publicó sobre la tarjeta compartida de Mateo.

Archivos: `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`, `api/_lib/personal-event-access.js`, `api/live.js`, `api/personal-events.js`, `card-artifacts.js`, `docs/quality/GT_JUNIOR_R259.md`, `index-grupal.html`, `live-hub.html`, `live-hub.js`, `live-view.js`, `personal-events.js`, `release.json`, `scores-ui.js`, `scripts/build-manual-lab.mjs`, `service-worker.js`, `test-gt-junior-categories.mjs`.

Evidencia y estado: `docs/quality/GT_JUNIOR_R259.md`. Producción intacta.

Warning: truncated output (original token count: 161452)
Total output lines: 4562

## R249 · Eliminar invitación 48H bloquea Score Card y Live · 9 de octubre de 2026

- `event-administration-ui.js`: cada tarjeta de `GRUPOS INVITADOS 48H` agrega botón rojo `ELIMINAR 48H`, con confirmación antes de borrar.
- `api/_lib/app-access.js`: agrega `deleteGrant()` para eliminar definitivamente el grant 48H; las tarjetas Live invitadas se eliminan por cascada desde `app_access_guest_groups`.
- `api/event-administration.js`: agrega acciones locales y remotas `delete-guest48h`, `remote-delete-guest48h` y `delete-peer-guest48h`; LAB y Producción pueden borrar invitaciones del ambiente dueño con firma interna.
- Efecto operativo: al eliminar una invitación 48H, el link de WhatsApp deja de redimir, la Score Card invitada queda bloqueada y la tarjeta Live del organizador desaparece al refrescar.
- `test-r249-delete-guest48h-invitation.mjs`: nuevo candado para UI, endpoint local/remoto, borrado físico del grant, cascada de grupos, bloqueo de redención y bloqueo de feedback posterior.
- `scripts/build-manual-lab.mjs`, `release.json`, `index-grupal.html` y `service-worker.js`: incorporan R249 al banco obligatorio, badge visible y caché sincronizado.

## R242 · Organizador 48H muestra sólo tarjetas Live activas · 9 de octubre de 2026

- `api/event-administration.js`: los accesos 48H sin Score Card real dejan de devolverse como tarjetas visibles; sólo pasan grupos con `current_snapshot.players` válido.
- `event-administration-ui.js`: Administración filtra `GRUPOS INVITADOS 48H` antes de pintar, elimina `SIN TARJETA LIVE AÚN` y conserva el título por primer jugador registrado, por ejemplo `CHINITO`.
- `live.html` y `event-administration-ui.js`: aíslan las capas de scroll de la tarjeta Live compartida y de la tarjeta Live 48H abierta desde Organizador para que la gráfica superior no reciba interferencia de contenido inferior.
- `test-r237-cross-environment-48h-invitations.mjs`, `test-r242-guest48h-only-live-groups.mjs` y `test-r242-live-scroll-layering.mjs`: actualizan el contrato para que LAB y Producción reflejen la misma tarjeta Live activa, no los accesos pendientes históricos y mantengan scroll/capas independientes.
- `release.json`, `index-grupal.html` y `service-worker.js`: identidad R242 y caché sincronizado.

## R241 · Reintento automático moderado cuando Neon está sin cuota · 9 de octubre de 2026

- `directory-auto-refresh.js`: el refresco automático de directorios administrativos pasa de 5 segundos a 60 segundos y agrega espera de 5 minutos cuando el backend devuelve `DATABASE_QUOTA_EXCEEDED`.
- `event-administration-ui.js`: el Organizador propaga el código de cuota agotada al monitor automático y muestra `REINTENTO EN 5 MIN · BASE DE DATOS SIN CUOTA`.
- `test-r172-directory-auto-refresh.mjs`: amplía el candado para exigir intervalo normal de 60 segundos y backoff de 300 segundos ante cuota agotada.
- `release.json`, `index-grupal.html` y `service-worker.js`: identidad R241 y caché sincronizado.
- Alcance: R241 reduce consumo/reintentos; no puede recuperar las listas hasta que Neon restaure cuota, plan o facturación del proyecto.

## R240 · Diagnóstico explícito de cuota Neon · 9 de octubre de 2026

- `api/_lib/service-errors.js`: clasifica errores de proveedor que llegan como HTTP 402/cuota agotada y los normaliza como `DATABASE_QUOTA_EXCEEDED`.
- `api/tournament-score-directory.js` y `api/event-administration.js`: dejan de esconder el 402 de Neon detrás de `TOURNAMENT_DIRECTORY_UNAVAILABLE` o `ADMIN_UNAVAILABLE`; responden 503 con código explícito para diagnóstico operativo.
- `event-administration-ui.js`: Organizador muestra `BASE DE DATOS SIN CUOTA · NEON 402 · ACTUALIZA EL PLAN O LA CUOTA` cuando el backend no puede leer la base por cuota.
- `test-r240-database-quota-diagnostics.mjs` y `scripts/build-manual-lab.mjs`: agregan regresión obligatoria para impedir que el estado de cuota agotada vuelva a quedar como error genérico.
- `release.json`, `index-grupal.html` y `service-worker.js`: identidad R240 y caché sincronizado.

## R239 · Organizador vuelve a listar torneos y rondas · 9 de octubre de 2026

- `event-administration-ui.js`: se revierte el filtro que dejaba pasar sólo `tournament`; Administración vuelve a mostrar `tournament` y …78028 tokens truncated…n o trazabilidad de esta corrección.
- `scripts/build-manual-lab.mjs`: implementación, regresión o trazabilidad de esta corrección.
- `test-lab-deployment-gate.mjs`: implementación, regresión o trazabilidad de esta corrección.
- `test-lab-r32-keypad-contract.mjs`: implementación, regresión o trazabilidad de esta corrección.
- `test-r251-two-digit-score.mjs`: implementación, regresión o trazabilidad de esta corrección.
- `test-r251-two-digit-browser.mjs`: implementación, regresión o trazabilidad de esta corrección.
- `docs/quality/20261108-r251-two-digit-score.md`: implementación, regresión o trazabilidad de esta corrección.
- `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`: implementación, regresión o trazabilidad de esta corrección.
- `ROADMAP_OVERALL.md`: implementación, regresión o trazabilidad de esta corrección.
- `ROADMAP_A_DETALLE.md`: implementación, regresión o trazabilidad de esta corrección.
- `GOLF_SCORE_CARD_GT_PENDING_MATRIX.md`: implementación, regresión o trazabilidad de esta corrección.
- `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`: implementación, regresión o trazabilidad de esta corrección.


## Candidato R260 · marcas JR 7/8 y JR 9/10

- `index-grupal.html` registra ambas marcas con sus nombres exactos en todos los campos cargados y las hace seleccionables al iniciar una ronda; la selección carga una matriz de 18 hoyos existente del campo. Se conserva presentación uniforme, sin colores por edad, hándicap 0 y la tarjeta compartida existente de Mateo no se modifica.
- La app no contiene una matriz juvenil oficial por hoyo para cada campo. En campos sin datos juveniles, JR 7/8 usa la marca disponible más corta y JR 9/10 la segunda más corta; por tanto, estos valores son datos reales del campo asignados como fallback, no una certificación de distancias oficiales juveniles. El Preview debe revisarse físicamente antes de entregar.
- Sin cambio en Producción. Revisión funcional limitada a selección de marcas y lectura de yardajes de 18 hoyos en Preview.

- Ajuste de consistencia R260: ambas marcas JR conservan el vector de 18 hoyos disponible, recalculan IN/OUT/TOTAL desde esos 18 valores, usan presentación uniforme y no muestran rating/slope adultos heredados. Preview pendiente de comprobación final.


## R264 · acumulados de Live y audio ajustado por jugador

Live compartido y organizador presentan primera vuelta 1–9, segunda vuelta 10–18 y gran total 1–18. Las filas +/- ahora acumulan el resultado desde el inicio de la ronda. Audio: scratch sólo Gross; hándicap positivo o negativo Gross, Neto y más/menos al par; categorías JR sólo Scores y +/- sin HCP/Gross/Neto. La tarjeta global compartida incluye los mismos tres subtotales. Pruebas dirigidas PASS; Preview pendiente de despliegue y revisión automatizada en navegador. Producción sin cambios.

Ajuste de publicación R264: marcador de APP alineado con release.json antes de reintentar el Preview. Producción intacta.

Control de inventario R264: sello de fuentes actualizado antes del nuevo build de Preview. Producción sin cambios.

Control de inventario R264: sello de fuentes actualizado antes del nuevo build de Preview. Producción sin cambios.

Corrección confirmada en Live compartido: scratch omite Neto; audio JR pronuncia Scores y más/menos al par. Revisión dirigida lista para nuevo Preview.

Live R264: +/- acumulado visible sólo para hoyos jugados. Producción sin cambios.

invitation-monitor.html
invitation-monitor.js
invitation-monitor.webmanifest
INVITATION_MONITOR_SCORE_GT.md
test-managed-invitation-monitor.mjs

Score GT · Monitor de invitaciones individuales: archivos funcionales api/_lib/app-access.js, api/app-access.js, invitation-monitor.html, invitation-monitor.js, invitation-monitor.webmanifest, INVITATION_MONITOR_SCORE_GT.md y test-managed-invitation-monitor.mjs. Permite generar enlaces individuales 1/4/8 días, medir aperturas recientes y en 24 horas, pausar/reactivar y renovar manteniendo el mismo token. Invitaciones LIVE existentes de 48 horas preservadas.

Registro de validación: ambos ROADMAPS se publican juntos en la misma modificación del monitor Score GT.

Registro de esta modificación: sello de inventarios regenerado para el monitor de invitaciones Score GT antes del Preview.

Registro sincronizado del módulo Score GT: el sello de inventarios corresponde a los ROADMAPS y fuentes del mismo commit de Preview.

Validación final: Preview del monitor revisado con controles de acceso, invitaciones y sello de inventario sincronizados.

API de lectura del monitor: GET managed-list habilitado bajo la sesión propietaria; método comprobado en pruebas de publicación.


## Score GT · Tablero de invitaciones
- `invitation-dashboard.html`: tablero principal, filtros y vista de acciones por invitación.
- `invitation-dashboard.js`: carga del monitor y acciones de pausar, activar y renovar.
- `invitation-monitor.html`: formulario de generación con la identidad visual de Score GT.
- `invitation-monitor.webmanifest`: inicia la PWA en el tablero de invitaciones.

- Actualización del tablero y estilo Score GT registrada en la misma revisión de fuentes.
- Confirmación de interfaz: paleta verde neón, tipografía y tamaños móviles Score GT.
- Acceso del propietario integrado al inicio de sesión existente de Score GT; control de invitaciones sigue limitado a la cuenta propietaria.
- Revisión de propietario: el panel ofrece inicio de sesión existente y conserva autorización exclusiva de propietario.
- Inventario recalculado tras integrar el acceso propietario en el tablero Score GT.


## Score GT · ícono de pantalla de inicio del tablero de invitaciones

- invitation-monitor.webmanifest declara el logotipo oficial assets/logo.png como icono PWA 1024×1024; la instalación abre invitation-dashboard.html.
- invitation-dashboard.html e invitation-monitor.html incluyen apple-touch-icon para iPhone/iPad al añadir el enlace a Inicio.
- Publicación prevista únicamente como Preview de LAB; Producción queda intacta.


### 2026-12-06 · Conteo de Live compartidos por invitación (Score GT)
Alcance puntual: el jugador invitado conserva el botón Live existente. Cada vez que completa un compartir nativo o copiar enlace, la API registra un evento en la invitación activa; el tablero del propietario muestra el total por invitación. No se solicitan ni guardan nombres de destinatarios. Se conserva el flujo de compartir actual.
Archivos funcionales: `api/_lib/app-access.js` (columna live_shares_count); `api/app-access.js` (registro autenticado del evento y lectura del total); `live-control.js` (registro tras compartir/copiado exitoso); `invitation-dashboard.js` (visualización del total). Rama `codex/scoregt-live-share-count-20261206`. El enlace vigente no se cambia hasta verificar el Preview.


Registro de versión atómica: el conteo Live por invitación y ambos ROADMAPS forman una sola modificación en el commit RGT-LIVE-SHARE-20261206.


### 2026-12-06 · ACTUALIZAR visible para tablero instalado
El tablero de invitaciones carga el mecanismo de entrega existente. Cuando release.json anuncia una versión distinta de la aprobada, aparece ACTUALIZAR en verde neón, parpadeante; al tocarlo instala el shell aprobado y devuelve al tablero de invitaciones. El mismo enlace PWA de la rama se conserva entre despliegues; no se solicita instalar otro acceso para cada versión.
Archivos directos: invitation-dashboard.html, app-update.js, service-worker.js, index-grupal.html y release.json. La ruta de retorno /invitation-dashboard.html queda limitada al mismo origen y admitida por el Service Worker.

### 2026-12-06 · Sello de versión R265
Se regeneró `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json` con el contenido de los archivos de R265 para que la publicación de Preview valide exactamente el mismo árbol de fuentes. Sin cambios de comportamiento.
