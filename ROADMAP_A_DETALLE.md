Warning: truncated output (original token count: 82606)
Total output lines: 2396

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

Warning: truncated output (original token count: 168243)
Total output lines: 4732

## R249 · Botón rojo para eliminar invitaciones 48H · 9 de octubre de 2026

- Pedido físico del propietario: en `GRUPOS INVITADOS 48H`, cada ronda compartida debe tener la misma posibilidad de eliminación que los torneos; al eliminarla no debe quedar rastro funcional en Score Card ni tarjeta Live.
- `event-administration-ui.js`: `guestGroupCard()` agrega `data-guest-group-delete` con clase `danger` y texto `ELIMINAR 48H`; `refresh()` conecta el handler y `removeGuestGroup()` abre confirmación explícita con el aviso `BLOQUEA EL LINK 48H Y BORRA SUS TARJETAS LIVE`.
- `api/_lib/app-access.js`: `deleteGrant(id, owner, database)` ejecuta `DELETE FROM app_access_grants ... RETURNING id`; como `app_access_guest_groups.grant_id` está ligado por `ON DELETE CASCADE`, se elimina el grupo invitado y su snapshot operativo.
- `api/event-administration.js`: `delete-guest48h` borra invitaciones locales del propietario autenticado; `remote-delete-guest48h` manda el borrado al ambiente dueño; `delete-peer-guest48h` exige `Authorization: Bearer EVENT_ADMIN_PEER_SECRET/CRON_SECRET` para evitar borrado cruzado sin firma.
- Bloqueo automático: al desaparecer el grant, `/invite/<token>` ya no encuentra invitación redimible, el feedback 48H no puede persistir y Organizador deja de listar la tarjeta Live.
- Regresión: `test-r249-delete-guest48h-invitation.mjs` valida presencia visual del botón rojo, acciones local/remota/peer, borrado definitivo, cascada de `ownerFeedback()`, redención posterior nula y feedback posterior rechazado.
- Banco: `scripts/build-manual-lab.mjs` ejecuta el candado R249 junto con los gates 48H previos para que no regrese una invitación borrada.
- Release: `release.json`, `service-worker.js` e `index-grupal.html` sincronizan `20261009-R249`, etiqueta visible `R249` y versión técnica `R249-DELETE-GUEST48H-INVITATION`.

## R242 · Invitaciones 48H visibles sólo cuando tienen tarjeta Live · 9 de octubre de 2026

- Defecto físico reportado: Producción mostraba muchas tarjetas `ACCESO COMPARTIDO 48H` con `SIN TARJETA LIVE AÚN`; el propietario indicó que sólo debe verse la ronda activa cuyo primer jugador en Score Card es `CHINITO`.
- `api/event-administration.js`: `guestGroupRows()` ahora descarta cualquier grant/grupo 48H sin `current_snapshot.players` con nombre real; esto evita que Producción y el espejo de LAB publiquen invitaciones vacías.
- `event-administration-ui.js`: `visibleGuestGroups()` refuerza el filtro en cliente, ordena por actualización reciente y `guestGroupCard()` conserva únicamente `ABRIR TARJETA LIVE`.
- `live.html`: la tarjeta Live compartida aísla `.group-card`/`.match-live-pair` y eleva `.score-scroll` para que el scroll horizontal de la tabla no sea interceptado por bloques inferiores.
- `event-administration-ui.js`: instala `ensureGuestLiveScrollLayer()` en Administración para aplicar el mismo guard de capas cuando el propietario abre la tarjeta Live 48H desde `GRUPOS INVITADOS 48H`.
- Sincronización LAB/Producción: la ruta firmada `list-peer-guest48h` sigue vigente; al filtrar en API, LAB debe recibir la misma tarjeta activa de Producción sin depender de cookie cruzada ni mostrar grants vacíos.
- Regresión: `test-r242-guest48h-only-live-groups.mjs` exige filtro backend, filtro UI, eliminación de `SIN TARJETA LIVE AÚN`, título por primer jugador y presencia en el banco obligatorio.
- Regresión visual/táctil: `test-r242-live-scroll-layering.mjs` exige `position:relative`, `z-index`, `overflow-x:auto`, `overflow-y:hidden`, `overscroll-behavior-x:contain` y `touch-action:pan-x` en Live compartido y Organizador.
- Release: `release.json`, `index-grupal.html` y `service-worker.js` suben a `20261009-R242` / `R242-GUEST48H-LIVE-ONLY`.

## R241 · Backoff de directorio para no seguir quemando Neon · 9 de octubre de 2026

- Diagnóstico operativo: el proyecto Neon `bold-block-51864691` está en plan `free_v3`, con periodo de cuota del 1 de octubre al 1 de noviembre de 2026; LAB y Producción son las ramas activas que acumularon consumo.
- `directory-auto-refresh.js`: cambia el intervalo automático base de 5 s a 60 s y guarda `nextDelay`; si el resultado trae `DATABASE_QUOTA_EXCEEDED`, programa el siguiente intento a 300 s.
- `directory-auto-ref…78606 tokens truncated…ntación, regresión o trazabilidad de esta corrección.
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


## Candidato R264 · resultados acumulados en Live y audio por categoría

- La Score Card principal y las tarjetas compartidas anuncian hándicap como Gross, Neto y más/menos al par; scratch conserva sólo Gross; JR 7/8, JR 9/10, JR 12/13 y JR 15/18 anuncian Scores sin HCP/Gross/Neto.
- Live calcula +/- acumulado de hoyo a hoyo para el 100% de categorías. Su resumen separa primera vuelta (1–9), segunda vuelta (10–18) y total (1–18), con cifras Gross/Neto/+/- para hándicap y Scores/+/- para JR; scratch omite Neto.
- La tarjeta global compartida incluye las mismas tres columnas de subtotal. El organizador 48H replica el comportamiento.
- Pruebas dirigidas locales: audio por categoría/hándicap, Live compartido con scratch/hándicap/JR y artefactos de ronda PASS. Producción intacta; Preview en curso.
- Archivos R264: index-grupal.html, live-view.js, event-administration-ui.js, card-artifacts.js, pruebas R244/R246/audio/artefactos, release.json, service-worker.js, ambos ROADMAPS, matriz pendiente, registro RC e inventario.

- Despliegue Preview: corregido el marcador APP R264 para alinear con release.json; comprobación final de Vercel en curso.

- Control de inventario actualizado para el nuevo árbol R264 antes del siguiente build de Preview.

- Control de inventario R264 actualizado para el nuevo árbol antes del siguiente build de Preview.

- Revisión visible de Live R264: se corrigió la tarjeta scratch para omitir Neto y el audio JR para leer Scores y más/menos al par. Pruebas dirigidas de Live actualizadas.

- Live R264: +/- acumulado sólo se muestra en hoyos con score; pruebas dirigidas actualizadas.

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
