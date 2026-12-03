## R201 · ingreso de torneo LAB desde Producción sobre Stableford R200 · 7 de octubre de 2026

- Producción R200 Stableford conservaba el ingreso cruzado sólo para código inválido, pero no cuando el endpoint local devolvía `PERSONAL_ACCESS_NOT_ENABLED`.
- `personal-events.js` reintenta LAB/Producción también ante `PERSONAL_ACCESS_NOT_ENABLED`, sin consumir el código durante inspección.
- R201 mantiene el build Stableford R200 y sólo corrige el fallback de código de torneo.
- Estado: gates dirigidos, build y publicación R201 pendientes.

## R200 · Tarjetas digitales Stableford sin hándicap · 7 de octubre de 2026

- Stableford Global y Personal omiten HCP, HDCP y Neto; Gross queda en blanco y los puntos por hoyo y por vuelta en verde.
- RESULTADOS presenta IN, OUT y COMPLETA con Gross y Puntos. Se conserva la lógica de otras modalidades.
- Regresión dirigida: `test-card-artifacts.mjs` y `test-lab-r60-card-mode-purity.mjs`; pruebas R198 PASS. Build combinado R200 publicado.

## R194 · QuickType en nombres: retirar transformación a mayúsculas · 7 de octubre de 2026

- La prueba física R193 seguía fallando aun después de actualizar el alias del Laboratorio.
- Causa raíz confirmada: reglas CSS de `.new-round-card input` y `.stableford-player-grid input` aplicaban `text-transform: uppercase` al nombre. WebKit documenta que QuickType deja de insertar candidatos en inputs con esa transformación.
- Corrección: sólo los campos de nombre de Registro y Stableford usan `text-transform: none`; las demás entradas mantienen su formato.
- Regresión `test-r194-ios-quicktype-uppercase-style.mjs` bloquea la regresión CSS; la prueba R193 valida además la persistencia del valor final.
- Estado: CSS Y PRUEBAS DIRIGIDAS PASS; BUILD INTEGRAL/PREVIEW R194 PENDIENTES; NUEVA PRUEBA IPHONE PENDIENTE; PRODUCCIÓN INTACTA.

## R193 · QuickType: aceptar y guardar la sustitución del teclado iOS · 7 de octubre de 2026

- R192 no pasó la prueba real del usuario: al tocar la palabra sugerida en iPhone, el campo no la aceptó.
- Se quitó `inputmode="text"` y `autocomplete="name"` de los nombres para dejar el teclado de texto estándar de iOS con autocorrección.
- En `beforeinput` se detecta `insertReplacementText` y se guarda el valor final en la siguiente tarea, después de que WebKit aplica la sugerencia; no se rerenderiza el campo. Aplica a Registro y Stableford.
- Regresión `test-r193-ios-quicktype-replacement.mjs`: simula evento previo a sustitución, aplicación posterior de la sugerencia y persistencia del texto final.
- Estado: REGRESIÓN Y BUILD PENDIENTES; VISTA PREVIA R193 POR GENERAR; ESPERANDO NUEVA PRUEBA FÍSICA; PRODUCCIÓN INTACTA.

## R192 · Teclado y dictado nativo del iPhone en Registro · 7 de octubre de 2026

- Estado: corrección y regresión automatizada preparadas para el teclado predictivo y dictado del sistema iOS. No reactiva permisos de micrófono web, captura de audio ni servicios remotos.
- Control: `test-r192-ios-keyboard-entry.mjs` valida la aceptación de `insertReplacementText`, composición final, acentos, persistencia del borrador y campos Stableford.
- Puerta física: probar QuickType y dictado azul del teclado en iPhone Safari instalado/web, incluido nombre simple y frase nombre+HDCP+marcas. Hasta esa prueba, Preview/producción no se declara certificado.

## R191 · Código de torneo entre ambientes · 7 de octubre de 2026

- Estado: corrección implementada en el candidato R191; inspección/registro pueden validar códigos activos de LAB y Producción y conservar el ambiente origen durante la sesión.
- Regresión automatizada: `test-r191-cross-environment-tournament-entry.mjs`. Publicación sujeta a matriz LAB → READY → revisión → Producción.

## R190 · Registro de campo y código de entrada de torneo · 7 de octubre de 2026

- Estado: correcciones integradas en la entrega R190.
- En Registro, cambiar campo durante edición guarda el campo seleccionado, conserva los gross y renueva los netos y el resultado oficial.
- Al crear torneo, no hay acceso directo a Score Card: `CÓDIGO INGRESO` copia el código, sin navegación ni asignación automática.
- Controles: `test-lab-edit-round-mode.mjs` y `test-organizer-tournament-entry.mjs`.

# Golf Score Card GT — Roadmap Maestro de Pendientes y Upgrades

**Corte vigente:** V361 sincroniza el parser natural V360 con score visible y persistido inmediatamente durante el mismo dictado, continuidad de ronda, AI UNIVERSAL `voiceOnly`, voz masculina recuperable y circuito Cedar. Auditoría, Preview y prueba física son puertas separadas. LIVE V353 conserva su E2E aprobado

**Fuente normativa:** `GOLF_SCORE_CARD_GT_GRUPAL_MANUAL_MAESTRO.md`

**Aplicación permanente:** `https://epg-caddy.vercel.app/`

## Política de acceso vigente · orden del propietario · 30 septiembre 2026

La entrada a la aplicación es libre: Registro, Score Card local y Scores no requieren cuenta, correo, contraseña, autenticación como propietario ni código global. R147 fija como regresión permanente que `/`, `/index.html`, `/inicio` y la ruta de Registro abran directamente la aplicación. El acceso opcional a respaldos y la autorización de torneos privados son capacidades separadas por recurso; no pueden bloquear la pantalla inicial. Se conserva la invitación compartida de prueba de 48 horas como herramienta opcional e independiente; nunca es un requisito de entrada.

Este documento contiene únicamente funciones reales del producto pendientes o previstas. No incluye auditorías, ramas, publicaciones, permisos, facturación ni administración.

## Candado de ramas — MANDATORIO

- **PRODUCCIÓN** = rama `produccion` fijada en `8a3107221b3e84388aadf9c5d23018251ebdf9c9`.
- **PRODUCCIÓN NO SE TOCA POR NINGÚN MOTIVO.** Queda prohibido desarrollar, probar, corregir, experimentar, hacer commits o desplegar cambios desde esa rama salvo autorización expresa del propietario para reemplazar producción.
- **LABORATORIO** = rama `laboratorio`, creada como copia exacta de PRODUCCIÓN en el mismo SHA inicial.
- **TODO DESARROLLO NUEVO** se hace exclusivamente en `laboratorio`.
- Antes de cualquier cambio, verificar que la rama activa sea `laboratorio`; si no lo es, detener la ejecución.
- **FLUJO OBLIGATORIO DE PROMOCIÓN:** LABORATORIO → desarrollo → prueba técnica → prueba física aprobada → preparación de actualización → autorización del propietario → PRODUCCIÓN.
- PRODUCCIÓN no recibe cambios directos de desarrollo. Sólo recibe una versión ya aprobada mediante el mecanismo de actualización de la aplicación.
- Después de una actualización aprobada, PRODUCCIÓN y LABORATORIO deben volver a quedar funcionalmente alineadas antes de iniciar el siguiente desarrollo.
- Ningún cambio de laboratorio puede llegar a producción por accidente, automatismo, merge, redeploy o reutilización de `main`.


## Matriz operativa — Torneo LIVE 25 grupos / 100 jugadores

**Objetivo:** operar un torneo de **25 grupos × 4 jugadores = 100 jugadores** con una Score Card por grupo y un centro único de posiciones LIVE.

### Capacidad y arquitectura confirmadas

- Cada Score Card admite de 1 a 6 jugadores.
- El backend LIVE fija `MAX_TOURNAMENT_PLAYERS=100`; 25 grupos de 4 jugadores caben exactamente en el límite oficial.
- Cada grupo publica un stream independiente con `groupLabel` propio.
- Todos los streams se enlazan a un único torneo mediante el código privado de torneo.
- El Centro LIVE consulta la General cada 3 segundos y pagina hasta reunir todos los streams del torneo.
- La clasificación se recalcula con los scores recibidos sin editar las tarjetas originales.

### Procedimiento oficial del torneo

1. **Organizador:** crea una sola vez el TORNEO LIVE desde `COMPARTIR LIVE`.
2. El sistema entrega:
   - enlace General del torneo;
   - código de unión del torneo;
   - credencial privada del organizador.
3. **Cada uno de los 25 grupos:** una persona abre su Score Card, registra exactamente a sus cuatro jugadores con categoría, HDCP y marcas, e inicia la ronda.
4. Esa persona activa `COMPARTIR LIVE` para el grupo, escribe el mismo código de torneo y asigna un identificador único: `GRUPO 01` … `GRUPO 25`.
5. Al quedar unido, cada score guardado en la Score Card se publica automáticamente al torneo; no se vuelve a digitar en la tabla de posiciones.
6. El organizador abre `TORNEO LIVE / CENTRO LIVE` para consultar las posiciones.

### Vistas obligatorias del Centro LIVE

- **GENERAL:** todos los jugadores del torneo, ordenados por resultado y hoyos jugados.
- **CATEGORÍAS:** filtro independiente para `CAMPEONATO, A, B, C, D, FEMENINA, SENIOR, S.SENIOR`; nunca mezcla categorías.
- **INDIVIDUAL / MI TABLERO:** monitor personalizado con los jugadores o grupos elegidos.
- **AGREGAR A MI TABLERO:** al buscar un jugador en la General, el botón `+ SEGUIR` lo agrega al monitor individual; también se puede agregar un grupo o un enlace LIVE externo autorizado.

### Navegación esperada

`CENTRO DE TORNEOS → TORNEO → JUGADORES → GENERAL/CATEGORÍA → + SEGUIR → MI TABLERO`

La vista GENERAL y el filtro de CATEGORÍA pertenecen al mismo monitor de jugadores. `MI TABLERO` es la vista individual personalizada.

### Criterios de aceptación antes de usarlo en torneo real

- 25 grupos conectados simultáneamente.
- 100 jugadores visibles sin duplicados.
- Cada grupo identificado de `GRUPO 01` a `GRUPO 25`.
- Cambio de score reflejado en General en la siguiente ventana de refresco.
- Filtros de todas las categorías correctos.
- `+ SEGUIR` agrega jugador al MI TABLERO y no crea consultas duplicadas cuando el jugador ya pertenece a la General.
- Reinicio/recarga de un teléfono no pierde la ronda ni rompe su vínculo LIVE.
- Sin señal: el grupo conserva su ronda y la publicación se reintenta al recuperar conexión.
- Ninguna vista LIVE puede editar scores.
- Prueba física obligatoria con carga equivalente a 25 grupos antes del torneo oficial.

**Estado actual:** arquitectura y límites de código CONFIRMADOS. La prueba física/concurrente real de 25 grupos y 100 jugadores todavía debe ejecutarse antes de declarar el operativo 100% aprobado.


## Mapa único del producto

Todas las configuraciones y combinaciones pertenecen a una sola arquitectura:

`ENTRADA → VALIDACIÓN → OPERACIÓN → CÁLCULO → GUARDADO → RENDER → RESULTADO`

General y Stableford, control manual y voz, ronda nueva y recuperada, uno o seis jugadores, cualquier campo y cualquier categoría deben utilizar esta misma línea operacional.

## Base cerrada — no es pendiente

- ✅ Aplicación oficial alojada permanentemente como **Golf Score Card GT**.
- ✅ General acepta de uno a seis jugadores.
- ✅ General contiene El Pulté, Country Club, San Isidro, Mayan Golf, Hacienda Nueva, Alta Vista y La Reunión.
- ✅ San Isidro y Alta Vista están cargados dentro de la misma arquitectura de campos.
- ✅ Stableford contiene Country Club, El Pulté, San Isidro y Mayan Golf para torneo.
- ✅ General y Stableford comparten Control Manual, voz, escritor de scores, persistencia y navegación.
- ✅ El hoyo activo avanza automáticamente cuando todos los jugadores tienen score o `X`.
- ✅ El Control Manual común contiene `ANTERIOR`, selección directa de hoyo y `SIGUIENTE`, sin perder scores guardados ni omitir el `ENTER` de una edición pendiente.
- ✅ Voz corrida acepta varios jugadores y varios hoyos sin exigir el número del hoyo.
- ✅ La `X` sólo se registra mediante vocabulario explícito y puede corregirse posteriormente.
- ✅ Los scores válidos ya capturados se conservan aunque después se escuche conversación ajena al vocabulario.
- ✅ El aviso `Falta NOMBRE` depende de inactividad real y el micrófono se cierra durante reportes.
- ✅ Todas las tarjetas muestran `OUT`, `IN` y `TOTAL`.
- ✅ Existen regreso a datos, ronda previa, regreso a ronda actual, nueva ronda y BORRAR TODO confirmado en Registro y tarjeta compartida.
- ✅ Existen Tarjeta Global y tarjetas personales con exportación PNG, PDF individual, PDF conjunto y hoja nativa para guardar o compartir.
- ✅ El historial privado local permite buscar tarjetas oficiales por ronda, fecha, campo, torneo, modalidad y jugador sin reemplazar la ronda actual.
- ✅ El historial incluye consultas estadísticas escritas de Gross, Neto, consistencia, tendencia, comparación y puntos Stableford sobre el historial local.
- ✅ Stableford calcula Gross y puntos por jugador para `OUT`, `IN` y `TOTAL`.
- ✅ Stableford conserva localmente el torneo de cuatro fechas y clasificación por mejores tres resultados.
- ✅ Una ronda cerrada puede corregirse mediante versión oficial nueva, conservando original, motivo, responsable, fecha, SHA-256 y recálculo General/Stableford.

## Orden real de ejecución

### 1. Estabilización física de la voz

**Estado:** EN VALIDACIÓN FÍSICA

- Mantener escucha continua durante tandas largas sin retardar, perder ni saltar nombres o scores.
- Aplicar visualmente cada score al recibirlo, mientras el micrófono continúa abierto.
- Evitar que `Falta NOMBRE` interrumpa una tanda que todavía está siendo dictada.
- Mantener el micrófono completamente cerrado durante anuncios de `OUT`, `IN` y `TOTAL`.
- Ignorar en silencio cualquier conversación fuera del vocabulario sin pausar ni interrumpir el reporte.
- Mantener exactamente el mismo comportamiento en General y Stableford.
- Afinar nombres, ruido de campo, pausas naturales, bloqueo de pantalla, cambio de aplicación y reconexión.
- V275 ancla cada bloque al hoyo inicial, protege frases concurrentes y confirma el silencio antes de anunciar un jugador faltante.

### 2. Movimiento manual entre hoyos

**Estado:** SOLVENTADO V276

- ✅ Botones visibles `ANTERIOR` y `SIGUIENTE` en el Control Manual.
- ✅ Selección directa del hoyo que se desea corregir o completar.
- ✅ Conservación intacta de scores existentes al moverse.
- ✅ Bloqueo de navegación cuando existe una edición pendiente de `ENTER`.
- ✅ Avance automático cuando se completa el hoyo.
- ✅ Controles idénticos en General y Stableford.

### 3. Historial permanente central

**Estado:** PENDIENTE

- Crear acceso de propietario, operador y jugador con permisos definidos.
- Activar la sincronización autenticada entre el dispositivo y la base central ya creada.
- Migrar las rondas existentes del almacenamiento local al historial permanente.
- Recuperar rondas desde cualquier dispositivo autorizado.
- Resolver conflictos sin duplicar, mezclar ni sobrescribir rondas.
- Eliminar datos locales únicamente después de recibir confirmación íntegra del servidor.
- Mantener en el teléfono sólo ronda activa, caché necesaria y operaciones todavía no sincronizadas.

### 4. Jugadores, contactos y privacidad

**Estado:** PENDIENTE

- Crear perfiles centrales de jugadores sin duplicados.
- Permitir asociar contacto únicamente con consentimiento explícito.
- Permitir editar o retirar el consentimiento.
- Recuperar jugadores autorizados al cambiar de dispositivo.
- Mantener separados los datos personales, deportivos y de entrega.

### 5. Stableford central multi-dispositivo

**Estado:** PENDIENTE

- Guardar torneo, fechas, campos, categorías y resultados Stableford en la base central.
- Compartir la misma clasificación oficial entre dispositivos autorizados.
- Incorporar resultados externos mediante una única ruta controlada.
- Mantener el cálculo de mejores tres fechas a partir de resultados oficiales, sin duplicados.
- Conservar General y Stableford dentro del mismo historial y distinguirlos sólo por modalidad y reglas de cálculo.

### 6. Archivos finales de tarjetas

**Estado:** SOLVENTADO V279

- ✅ Exportar Tarjeta Global y tarjetas personales como imagen PNG real.
- ✅ Exportar Tarjeta Global y tarjetas personales como PDF real.
- ✅ Entregar la imagen a la hoja nativa para seleccionar `Guardar imagen` cuando el dispositivo lo permita.
- ✅ Descargar un PDF conjunto multipágina con Global y todas las personales.
- ✅ Crear un historial privado local de tarjetas por ronda, fecha, campo, torneo, modalidad y jugador.

### 7. Correcciones oficiales

**Estado:** SOLVENTADO V277

- ✅ Pantalla única para corregir una ronda cerrada.
- ✅ Conservación permanente de la versión original.
- ✅ Registro de motivo, responsable, fecha, nueva versión y SHA-256.
- ✅ Recálculo General o Stableford y regeneración de archivos vigentes.
- ✅ La versión corregida queda disponible para abrir, descargar y compartir; la original queda en consulta.

### 8. Entrega directa

**Estado:** POSTERIOR

- Enviar tarjetas por correo desde un proveedor transaccional real.
- Enviar tarjetas por WhatsApp Business con consentimiento.
- Mostrar estados reales: pendiente, enviado, entregado o fallido.
- Reintentar sin duplicar envíos.
- Evitar afirmar entrega mientras el proveedor no la confirme.

### 9. Consulta histórica completa

**Estado:** EN PROGRESO · CONSULTA LOCAL SOLVENTADA V280

- ✅ Crear una pantalla escrita local para buscar rondas por jugador, fecha, campo, torneo y modalidad.
- Conectar las consultas de voz al mismo historial central cuando se habilite la sincronización autenticada.
- ✅ Comparar localmente periodos, vueltas, campos, torneos y jugadores.
- ✅ Mostrar promedios, mejores, peores, consistencia, tendencia, categorías de score y puntos Stableford.
- ✅ Abrir desde el historial cada ronda oficial y sus tarjetas correspondientes.

### 10. Preparación comercial

**Estado:** FINAL

- Definir términos de uso y política de privacidad visibles en la aplicación.
- Crear recuperación segura de cuenta y de rondas.
- Crear soporte funcional para propietarios, operadores y jugadores.
- Definir disponibilidad, continuidad y conservación de datos del servicio.

### 11. Reglas de Golf integradas

**Estado:** V328-R2 EN BANCO · centro USGA/The R&A y consulta básica offline implementados; voz física pendiente · `PEND-REG-001`

- Adaptar las Reglas de Golf a la aplicación y al manual sin crear un motor paralelo.
- Buscar y formalizar un enlace oficial/autorizado con USGA y sus Reglas de Golf, sujeto a licencia, atribución, vigencia y capacidades técnicas comprobadas.
- Permitir consultas naturales por escrito y micrófono, con respuestas breves y una explicación ampliada localizable.
- Diferenciar reglas generales, modalidad activa y Reglas Locales del campo o torneo.
- Cubrir penalidades, alivios, bola perdida o provisional, fuera de límites, áreas de penalidad, bola injugable, búnker, green, bola movida/equivocada, orden de juego, concesiones y cierres de Match Play.
- Mostrar fuente, edición y fecha vigente; no inventar decisiones ni aplicar penalidades automáticamente.
- Exigir confirmación expresa antes de modificar un score, registrar una penalidad o cerrar una ronda.
- Conservar el detalle operativo en `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/COLA_DE_PENDIENTES.md`.
- **Implementado V328:** acceso global `REGLAS`; consultas naturales escritas y habladas; búsqueda restringida a fuentes oficiales USGA/The R&A; contexto de campo/modalidad; fuentes visibles; edición 2023 y clarificaciones vigentes; cero escritura de score o penalidad.
- **Banco V328:** 15 situaciones reglamentarias, filtro de dominios, aislamiento de tarjeta, continuidad texto/voz, compilación JavaScript y manual de 74 páginas en 4K/300 dpi aprobados.
- **Preview V328-R1:** deployment `dpl_3Sa4NnueMXBqB2kCm69WdwhH83bv` READY, 86 paquetes aprobados y árbol remoto idéntico al probado; cada build ejecuta además modelo real, búsqueda web, autoridad oficial y `scoreChanged:false`.
- **Modo básico V328-R2:** guarda localmente sólo respuestas ya confirmadas con fuente USGA/The R&A, hasta 24 entradas por 90 días, sin conservar la pregunta completa; exige misma modalidad y coincidencia suficiente, muestra fecha y nunca sustituye una consulta oficial nueva cuando hay conexión.
- **Banco offline V328-R2:** prueba fuentes oficiales, vencimiento, límite, privacidad, modalidad, coincidencias negativas y cero escritura de score. Ya no queda pendiente el modo básico sin conexión; permanece la conversación física hablada.
- **Pendiente real:** prueba física por voz y revisión de condiciones de uso si se pretende una integración comercial o de marca más profunda. No se declara alianza oficial.

### 12. Clima sincronizado por campo

**Estado:** EN PROGRESO · V356 corrige 30 min/1 h/3 h/mañana/próxima semana y prohíbe sustituir futuro por actual; comparación externa, artefactos y validación física pendientes · `PEND-CLI-002`

- Asociar cada campo con coordenadas y zona horaria oficiales verificadas.
- Mostrar el clima en Configuración inmediatamente después de elegir el campo y conservarlo dentro de la tarjeta activa.
- Consultar primero el GPS autorizado del teléfono y guardar la lectura con la ronda; usar la ubicación del campo como respaldo.
- Mostrar condición, temperatura, sensación, humedad, lluvia, viento, ráfagas, hora y fuente en tarjeta activa y artefactos oficiales.
- Conservar snapshots climáticos de inicio y cierre sin reescribir una tarjeta histórica.
- Compartir la misma integración entre General, Stableford, Match Play, Four Ball y Práctica.
- Permitir consultas climáticas por micrófono sin modificar scores ni resultados.
- **Implementado V314:** la primera pantalla muestra condición, temperatura, sensación, lluvia, viento y hora usando primero el GPS. Al abrir una tarjeta activa también muestra y guarda el clima, lo renueva cada diez minutos y nunca actualiza una tarjeta cerrada; si no hay GPS usa el campo seleccionado como respaldo.
- Mantener operativa la ronda cuando el clima no esté disponible y rotular claramente cualquier dato anterior.
- Comparar WeatherKit, Tomorrow.io y OpenWeather mediante mediciones en los clubes; WeatherKit es candidato inicial, no proveedor aprobado sin piloto.
- Conservar el detalle operativo en `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/COLA_DE_PENDIENTES.md`.

### 13. Caddie/Support conversacional humano

**Estado:** V361 sincronizado; transporte local inmediato, render y persistencia por cada score mientras continúa el dictado, multi-hoyo/dos jugadores, AI UNIVERSAL hablada sin texto, voz masculina recuperable y reintentos protegidos; Preview y prueba física iPhone separados · `PEND-VOZ-003`

- Convertir el micrófono y el buscador del Manual vivo en conversación natural por texto o voz, con especialidad prioritaria en golf.
- **Fallo real V325:** tráfico futuro y consumo eléctrico dejaron el micrófono rojo abierto sin reacción. La detección semántica paciente no entregó el final del turno y el watchdog existente todavía no había comenzado.
- **Implementado V326:** las órdenes de registro y score conservan cierre rápido de un segundo; AI UNIVERSAL ∞ usa cierre conversacional de 2.2 segundos, guardián de entrada de 15 segundos con límite duro de 90 segundos y guardián de respuesta de 30 segundos. La captura atascada se desmonta y el rojo se apaga; nunca queda escuchando indefinidamente. El micrófono sigue disponible durante respuestas sanas, permite interrupción confirmada, vuelve inmediatamente a escuchar y sólo se cierra por 30 minutos reales de inactividad.
- **Fallo real V326-R2:** después de unas seis consultas, búsquedas web y tráfico podían terminar correctamente en servidor, pero un `stopped` tardío de iPhone desautorizaba el follow-up antes de su audio; además `speech_stopped` retiraba demasiado pronto la vigilancia de transcripción.
- **Implementado V327:** conserva la vigilancia hasta la transcripción, distingue el cierre fuente del audio final, vigila 60 segundos la reproducción y muestra una recuperación si la herramienta pierde el canal. La telemetría técnica excluye preguntas, transcripciones, nombres, ubicación y claves.
- **Aprobado en Preview V327-R1:** 44 llamadas reales, 24 materias, ocho turnos de memoria, clima futuro, investigación web, tráfico actual/futuro y cinco fallos controlados; compilación de 85 paquetes, 310 fuentes, 550 transiciones de voz y cero errores 5xx. La prueba física del micrófono de iPhone sigue siendo obligatoria.
- **Aceptación pendiente obligatoria:** repetir en iPhone tráfico mañana desde El Pulté hacia colonia Oakland zona 10 a las 12:30 PM, tráfico actual El Pulté Golf → Pradera Concepción, consumo eléctrico aproximado de aire acondicionado, persona conocida en Colima y conversación multitema prolongada. No montar antes del PASS físico.
- **Calidad permanente pendiente:** programar una matriz interna obligatoria para que cada respuesta sustantiva sea estudiada, investigada cuando corresponda, profunda, formal, precisa y accionable sin que el usuario tenga que pedirlo nuevamente.
- **Corte físico pendiente:** reproducir y corregir el fallo observado en la quinta conversación, cuando dejó de completar el ciclo después de terminar la pregunta.
- **Aviso bilateral pendiente:** mostrar únicamente `ESCUCHANDO` y `RESPONDIENDO` en rojo visible y parpadeante; eliminar `CADDIE RESPONDIENDO` y cualquier texto adicional de esos dos estados.
- **Fallo físico V346-R1:** Safari activó el respaldo y envió la pregunta, pero la matriz quedó debajo de las seis filas manuales; OpenAI agotó saldo y no existió un intento de Gateway utilizable.
- **Control V347:** matriz viva inmediatamente debajo del micrófono, estados exactos sin texto adicional, error explícito de saldo que confirma que Internet sí funciona y telemetría privada del respaldo.
- **Fallo físico V347:** a las 07:20 el inicio local genérico quedó fuera del respaldo; a las 07:21 el respaldo sí produjo transcripción, pero mostró `PROCESANDO…` y la respuesta terminó bloqueada por `credit_balance_exhausted`.
- **Control V348:** cualquier fallo técnico recuperable de apertura intenta el respaldo; permiso y dispositivo siguen diferenciados; después de reconocer, la matriz pasa directamente de `ESCUCHANDO` a `RESPONDIENDO`; la telemetría privada separa solicitud, inicio y fallo.
- **Fallo físico V348:** el respaldo entregó transcripción a las 08:36, pero la lista repetida fue rechazada, se desvió a respuestas generales y un error de precedencia ocultó el diagnóstico real bajo `PROCESANDO…`.
- **Control V349:** acepta repeticiones idénticas, entiende “otro jugador”, muestra el mensaje real y reinicia cualquier lock al volver a tocar.
- **Fallo físico V349:** a las 08:59 mostró `RESPONDIENDO`, no llenó jugadores y desvió el dictado a respuestas generales, que informó saldo agotado.
- **Control V350:** el micrófono de Registro de jugadores nunca sale hacia AI UNIVERSAL; admite conectores naturales, registra telemetría aplicada/rechazada desde cliente y termina localmente con resultado o instrucción.
- **Fallo físico V350:** Safari convirtió “catorce” en `XIV`; el parser lo incorporó al nombre y aplicó `JAIME XIV BLANCAS JORGE · 6 · AZULES` en una sola fila.
- **Control V351:** interpreta romanos canónicos I–LIV sólo como hándicap de registro, reproduce `Jaime XIV blancas Jorge seis azules` y mantiene la `X` de score fuera de esta conversión.
- **Fallo físico posterior:** a las 07:05–07:06 el respaldo Safari aplicó Registro y un hoyo individual, pero no varios hoyos; la consulta General llegó a `/api/universal-ai` con 200 y quedó invisible o sin audio.
- **Control V354:** si existe un solo jugador activo, `Hoyo uno cuatro, hoyo dos cinco, hoyo tres cinco` aplica tres celdas sin repetir el nombre; acepta `hoyo/hoyos`; una consulta General abre primero el panel AI, deja la respuesta visible y vigila si Safari inicia el audio.
- **Control V355:** ENVIAR y los micrófonos habilitan la síntesis dentro del gesto original; `Ancas Gustavo, 15 blancas` dictado dentro de NOMBRE se distribuye en NOMBRE/HDCP/MARCAS. Frases incompletas y HDCP inválidos no se autocompletan.
- **Control V356:** una consulta hablada no muestra pregunta ni respuesta en el historial visible. Realtime y respaldo usan `Cedar`, velocidad `1.15`, locutor masculino adulto y español internacional neutro. El respaldo llama `/api/voice-speech`, intenta OpenAI directo y recupera mediante AI Gateway; nunca elige una voz femenina o una voz española genérica. Las consultas escritas conservan respuesta escrita.
- **Calidad V356:** tráfico directo se calcula con Google Maps Routes `TRAFFIC_AWARE_OPTIMAL`; clima directo usa Open-Meteo estructurado; AI UNIVERSAL usa GPT-5.6, perfil deep cuando corresponde, búsqueda web para datos cambiantes y respuesta hablada concisa sin perder conclusión, evidencia, límite ni recomendación.
- **Control V357:** Safari/iPhone inicia `webkitSpeechRecognition` dentro del toque y no después del `await` de Realtime. Captura continua, cinco alternativas, cierre tras tres segundos de silencio, reinicio por final natural y dos reintentos de transporte conservan Registro, multi-hoyos y preguntas universales incluso cuando `/api/session-grupal` devuelve 429. La telemetría no guarda transcripción, nombres, audio ni ubicación.
- **Control V358:** cada score completo reconocido pasa durante `onresult` al escritor incremental oficial, se persiste y aparece sin esperar el cierre del micrófono. Una ambigüedad revierte; AI UNIVERSAL nunca toca scores; la ronda activa sólo cambia al confirmar `INICIAR RONDA`.
- **Orden de ejecución:** registrar estas tres correcciones y retomarlas después de continuar con la configuración y prueba de SKINS, WOLF, VEGAS y DOTS.

- **Candado de privacidad V312:** no hay activación automática, huella de voz ni reconocimiento biométrico; el jugador debe abrir primero el micrófono con el botón.
- Separar rigurosamente score, consulta, navegación, conocimiento de golf, clima vivo, conversación general y orientación de salud.
- Abrir la página exacta cuando la pregunta pertenezca al Manual y mantener el buscador local como recuperación inmediata.
- Consultar clima actual por ubicación autorizada o campo activo mediante `PEND-CLI-002`; no inventar datos vivos.
- Responder salud con límites médicos seguros: orientación general, preguntas mínimas, señales de alarma y derivación profesional; nunca diagnóstico o prescripción automática.
- Responder con conocimiento aprobado y fuente; reconocer cuando no exista respaldo suficiente.
- Exigir confirmación independiente antes de toda acción que cambie la ronda.
- Conservar score y navegación básica sin conexión y reservar respuestas abiertas para la capa conectada.
- Validar texto, voz, preguntas de Golf, Manual, clima, conversación general y salud, además de ruido, acentos, latencia, exactitud y falsas acciones.
- Conservar el detalle operativo en `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/COLA_DE_PENDIENTES.md`.

### 14. Guía Rápida del Manual

**Estado:** PENDIENTE · `PEND-MAN-004`

- Crear una versión corta, visual y entendible para un niño de 10 años a partir del Manual vigente.
- Incluir los recorridos principales, enlaces exactos al Manual completo, versión web, PDF y acceso desde Support.

### 15. Tránsito y tiempo de llegada por voz

**Estado:** PROVEEDOR Y CREDENCIAL ACTIVOS · V356 corrige salida futura y rótulo previsto; Preview, comparación independiente Waze/iPhone y campo pendientes · `PEND-TRA-005`

- AI UNIVERSAL ∞ ya enruta voz y texto a Google Maps Routes con `TRAFFIC_AWARE_OPTIMAL` y resume ETA, demora, distancia y hora sin mostrar mapa ni revelar coordenadas.
- Waze no entrega silenciosamente estos datos a una web común; sus Deep Links abren Waze y su Transport SDK requiere asociación, aplicación nativa aprobada y atribución.
- Timeout, proveedor caído, falta de GPS o permiso regresan una respuesta recuperable para que el micrófono pueda continuar.
- La ruta exacta El Pulté Golf → Pradera Concepción devolvió 15 km y aproximadamente 33 minutos en la medición del diagnóstico. `Concepción` por sí solo es ambiguo y debe generar una única pregunta breve.
- En el banco desplegado V327-R1, El Pulté Golf → Pradera Concepción devolvió 16.1 km y 31 minutos; la salida futura El Pulté Golf → colonia Oakland zona 10 a las 12:30 p. m. devolvió 21.6 km, 48 minutos y 13 minutos de demora prevista.
- No se cierra todavía: requiere pruebas físicas prolongadas en iPhone y comparación de varias rutas/horarios reales en Guatemala contra Waze.

### 16. Juegos y apuestas: Skins, Wolf, Vegas y Dots

**Estado:** V330-R3 APROBÓ SELECCIÓN ÚNICA EN IPHONE; V331 PREVIEW READY; V332 BANCO INTEGRAL PASS, PREVIEW PENDIENTE · `PEND-SKI-006`

- ✅ Skins Gross/Neto, Wolf, Vegas y Dots reutilizan el score oficial, de dos a seis jugadores según el juego, sin segundo capturador.
- ✅ La ventana de opciones conserva a la izquierda las modalidades anteriores y ubica a la derecha los juegos nuevos; la tarjeta principal no cambia de formato.
- ✅ Match Play y Four Ball aceptan hasta tres parejas: Verde 1–2, Oro 3–4 y Azul 5–6.
- ✅ V332 ofrece dos radios excluyentes por juego: `Q · QUETZALES` o `$ · DÓLARES`; la moneda elegida se conserva sin conversión en toda la arquitectura.
- ✅ V331 documenta Wolf como Con pareja/Lobo solitario/Lobo ciego; muestra riesgo, pendientes, carry, unidades netas, dinero movido y pago por diferencia.
- ✅ V331 muestra el cálculo Vegas por hoyo, birdies simultáneos configurables, score de 10 o más, volteos, águilas, topes y puntos movidos.
- ✅ Dots configura eventos y valores con definición en español, puntos positivos/negativos y registros automáticos/manuales; Ferret, `Amigo`, izquierda y derecha son reglas de grupo apagadas por defecto.
- ✅ Correcciones, X, cierre, snapshot SHA-256, Global, personales, Historial, voz, respaldo y restauración cubiertos por V329/V330.
- ✅ Preview `dpl_4k5V9rFwkVXVwuRwktBjtgG4arAv` READY: 89 paquetes, 322 fuentes, tres PDF, cero vulnerabilidades y puerta viva de Reglas aprobados.
- ❌ Prueba física R2: `WOLF` abrió su configuración, pero `RONDA NORMAL` permaneció verde simultáneamente.
- ✅ Prueba física R3: únicamente `WOLF` quedó verde, Ronda Normal se desmarcó y la configuración se abrió.
- ✅ V331 publicada en Preview desde `35898aaaee0c1b32510f47bebb88a2c823e605a6`; despliegue `dpl_7UZ7uKSJQz9hiDdGzrPE2JGDPLKk` en estado `READY`.
- ✅ Banco dirigido V332: moneda, símbolos, estados, acumulados, dinero movido, líder, riesgo, neto a liquidar, cierre, corrección, tarjetas y persistencia aprobados.
- ✅ Auditoría integral V332: 89 paquetes, 325 fuentes y tres inventarios PDF sellados.
- ⏳ Falta publicación del Preview V332.
- ⏳ Falta probar físicamente acuerdos, estados, métricas, acumulados, corrección y liquidación por juego.
- ⏳ Falta revisión visual táctil y una ronda física por juego en iPhone antes de montar.

### 17. Fichas didácticas por modalidad y esquema

**Estado:** PENDIENTE DE DISEÑO, REDACCIÓN, VALIDACIÓN Y PUBLICACIÓN · `PEND-DID-017`

- Crear una hoja web/PDF para Ronda Normal, Stableford, Match Play, Four Ball, Práctica, Skins, Wolf, Vegas, Dots y cada variante que cambie el cálculo.
- Escribir para comprensión de 10 años, con ejemplo completo, estrategia, glosario, errores comunes, estados, acumulados y liquidación.
- Garantizar impresión real en blanco y negro: no depender del color para entender jugadores, ganadores, riesgos ni estados.
- Mantener siempre visible el cálculo monetario general —casillas excluyentes Q/$, unidad, multiplicador, tope y liquidación—; cada grupo decide cuál moneda usa o si juega sólo con puntos/unidades sin liquidar dinero.
- Validar cada ejemplo contra el motor real y versionar las hojas junto con las reglas.
- Especificación: `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/PEND_DID_017_FICHAS_MODALIDADES_PARA_APRENDER.md`.

### 18. Apple Watch y otros smartwatches

**Estado:** PENDIENTE · `PEND-WAT-007`

- Priorizar Apple Watch enlazado con iPhone y evaluar después Wear OS.
- Consultar hoyo y resultado esencial, y registrar scores con toque o voz mediante el mismo motor oficial.
- Resolver sincronización interrumpida, duplicados, funcionamiento sin conexión, batería, permisos y pruebas de ronda completa.

### 19. Hándicap oficial ASOGOLF/GHIN

**Estado:** PENDIENTE DE AUTORIZACIÓN/INTEGRACIÓN · `PEND-HCP-008`

- Resolver API autorizada, exportación oficial o ingreso manual marcado `NO VERIFICADO` para Guatemala.
- Mantener separados índice oficial e índice interno, con fuente, vigencia, fecha y trazabilidad.
- No presentar como oficial ningún dato sin permiso verificable de ASOGOLF/GHIN o la autoridad correspondiente.

### 20. Campos de golf mundiales

**Estado:** PENDIENTE · `PEND-CAM-009`

- Seleccionar proveedor licenciado con tarjetas, tees, par, handicap de hoyo, yardajes/metros, rating, slope, ubicación y zona horaria.
- Conservar fuentes y versiones, evitar duplicados y no inventar datos faltantes.
- Mantener intacta la matriz oficial de Guatemala y aplicar el mismo motor a cualquier país.

### 21. GPS de golf

**Estado:** PENDIENTE; GPS efímero de clima/tráfico ya existe · `PEND-GPS-010`

- Mostrar distancia a frente, centro y fondo de green usando posición autorizada y datos deportivos licenciados.
- Medir precisión, batería, privacidad, señal degradada y operación offline en rondas físicas.
- Enlazar posteriormente con Apple Watch sin duplicar campo, hoyo ni scores.

### 22. Nube, cuentas y seguridad

**Estado:** BASE PREPARADA; OPERACIÓN CENTRAL PENDIENTE · `PEND-NUB-011`

- Activar roles, autenticación, recuperación, sincronización idempotente, respaldo, auditoría y privacidad.
- Recuperar rondas y perfiles autorizados entre dispositivos sin duplicar, mezclar ni perder datos.
- Endurecer secretos, sesiones, cifrado, eliminación y respuesta a incidentes antes de comercializar.

### 23. Estadísticas avanzadas

**Estado:** CONSULTA LOCAL BÁSICA ENTREGADA; CAPA CENTRAL PENDIENTE · `PEND-EST-012`

- Agregar fairways, GIR, putts, penalidades, sand saves, scrambling y análisis por periodo/campo/hoyo.
- Mantener captura opcional breve por voz/manual y explicar todo dato inferido.
- Sincronizar y comparar únicamente datos autorizados cuando exista historial central.

### 24. Monetización y operación comercial

**Estado:** PENDIENTE · `PEND-COM-013`

- Definir niveles, precios, restauración/cancelación, términos, privacidad y soporte.
- Integrar proveedores reales de cobro y medir costos de IA, clima, tráfico, mapas y almacenamiento.
- Validar App Store, Google Play, impuestos y continuidad antes de ofrecer el servicio.

### 25. Banco final y certificación integral

**Estado:** OBLIGATORIO Y CONTINUO · `PEND-QA-014`

- Cada versión debe pasar regresión automática, visual y física en sus dispositivos y modalidades reales.
- Probar ruido, acentos, pausas, conexión intermitente, bloqueo, segundo plano, recuperación y ronda completa.
- Un solo `FAIL` impide montaje; Producción sólo cambia después de PASS completo conforme a la autorización permanente del propietario.

### 26. Detección automática del campo por GPS

**Estado:** PENDIENTE · `PEND-UBI-015`

- Comparar la ubicación autorizada del iPhone contra coordenadas y perímetros verificados de los campos disponibles.
- Proponer el campo probable, exigir confirmación o permitir selección manual y no cambiar una ronda activa.
- Mantener separado este objetivo de clima/tráfico y de las distancias deportivas frente/centro/fondo.
- Especificación: `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/PEND_UBI_015_DETECCION_CAMPO_POR_GPS.md`.

### 27. Sincronización verificable de Reglas de Golf

**Estado:** PENDIENTE DE DISEÑO/CONDICIONES DE USO · `PEND-RSG-016`

- Detectar ediciones y clarificaciones oficiales USGA/The R&A mediante un mecanismo permitido y verificable.
- Guardar manifiesto de versión, fecha efectiva, fuente, SHA-256, caché local y reversión.
- Separar Reglas generales, modalidad, Comité y Reglas Locales; nunca modificar scores automáticamente.
- Especificación: `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/PEND_RSG_016_SINCRONIZACION_REGLAS_GOLF.md`.

### 28. GOLF SCORE CARD GT. LIVE

**Estado:** V352 CENTRAL Y PREVIEW E2E PASS; V353 CENTRO LIVE LOCAL/PREVIEW/E2E/OBSERVABILIDAD PASS; INSPECCIÓN VISUAL Y PRUEBA FÍSICA IPHONE PENDIENTES · `PEND-LIVE-018`

- Compartir por enlace privado una vista de sólo lectura de un jugador o del grupo completo, siempre con permiso explícito y revocable.
- Permitir visitantes sin aplicación, seguimiento bilateral en otra ventana y cola offline sin alterar la Score Card activa.
- Reunir torneos con grupos paginados y sin máximo fijo de producto; cada grupo autoriza y publica su propia tarjeta de uno a seis jugadores.
- Ofrecer `1 · MONITOR GENERAL` para todo el torneo y `2 · MONITOR INDIVIDUAL` para cualquier jugador o grupo; buscar por nombre, seguir con un toque y reutilizar la General sin consultas extra.
- Asegurar un Capitán de Tarjeta por grupo y rechazar un segundo publicador activo del mismo grupo.
- Compartir ♾️ el vínculo con invitados en cualquier país por WhatsApp, Mensajes, correo, AirDrop, X u otra aplicación.
- Separar secretos de publicación/lectura, guardar sólo SHA-256 y excluir contactos, ubicación, audio, IA, clima detallado y apuestas.
- Especificación: `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/PEND_LIVE_018_GOLF_SCORE_CARD_GT_LIVE.md`.

### 29. Invitación compartida opcional de 48 horas · CONSERVADA

**Estado:** CONSERVADA POR ACLARACIÓN DEL PROPIETARIO · 30 septiembre 2026. Invitación compartida, con vencimiento a las 48 horas y hasta 5 accesos y sesión de invitado aislada. No es requisito de entrada; Registro y Score Card abren libremente.

El panel de administración puede conservar autenticación propietaria para emitir, consultar o revocar invitaciones. No abre la aplicación ni protege la pantalla inicial. El vencimiento limita sólo la sesión invitada. Los códigos propios de un torneo siguen siendo permisos por evento, separados de la entrada general.

## Mejoras continuas

- Cobertura de vocabulario, nombres, acentos, ruido y pausas de dictado.
- Funcionamiento estable en iPhone, Android, pantalla bloqueada, segundo plano y reconexión.
- Incorporación de nuevos campos únicamente con información oficial completa.
- Coherencia visual y operacional entre Registro, General, Stableford, Control Manual, tarjeta y resultados.
- Rendimiento con seis jugadores, dieciocho hoyos, historial amplio y conexión intermitente.

## No reabrir ni duplicar

- No crear arquitecturas separadas para General y Stableford.
- No crear escritores separados para control manual y voz.
- No volver a exigir el número del hoyo durante el dictado normal.
- No colocar `X` automáticamente por tiempo ni por silencio.
- No crear una tarjeta personal independiente de la Tarjeta Global oficial.
- No cambiar la línea gráfica aprobada salvo orden expresa.
- No crear una segunda ruta para una operación que ya existe en el motor común.

## Próximo punto obligatorio

**Control V358 de continuidad:** conserva íntegro V357 y da prioridad visual a la ronda persistida; entrar por `inicio=1` no abre Registro cuando ya existe tarjeta activa. Preview y prueba física iPhone permanecen obligatorios.

**Control V359 del parser físico:** V358 queda rechazado por `parser_rejected` en dos tandas reales con Jaime y Gustavo. V359 admite `hoyo número`, `golpes`, `tiró` y el hoyo al final sólo con asignación inequívoca; una palabra desconocida continúa bloqueando toda escritura. Falta PASS físico iPhone.

**Integración V360:** une sobre un solo árbol la escritura visual progresiva de cada score, continuidad de tarjeta V358 y parser natural V359. Ninguna rama paralela queda fuera. Sólo `browser_fallback_score_applied` observado en el iPhone cierra la puerta.

**Consolidación V361:** conserva íntegra V360 y exige `persist()` + `render()` inmediatamente después de cada score recibido, sin esperar que cierre el micrófono. AI UNIVERSAL de voz permanece sin transcripción visible; la recuperación espera el catálogo masculino de iOS y evita repetir durante diez minutos un Cedar que ya respondió 429/503. El cierre sigue requiriendo prueba física iPhone.

**Recuperación física V362:** conserva V354–V361, restaura AI ∞ de un toque y corrige el respaldo hablado con un modelo realmente disponible: Cedar directo primero y Onyx masculino por `openai/tts-1-hd` si el directo falla. Safari deja de poder quedar indefinidamente en `ESCUCHANDO` sin primer resultado. El score progresivo conserva guardado/render inmediato y ahora consume y reproduce el resultado de primera vuelta y ronda completa. Banco automático, Preview y prueba física iPhone son puertas separadas; Producción permanece intacta.

**Intocables V363:** la ronda General, Match Play o Four Ball configurada se guarda además bajo una identidad canónica y reaparece tras cerrar o recargar hasta confirmar `INICIAR RONDA`. Match Play comunica cada vuelta con nombre y posición; Ronda Normal conserva sin cambios su reporte Gross/Neto/par. `Intocables/` convierte ambas conductas y la recuperación de voz V362 en gate AND obligatorio. Preview y prueba física iPhone siguen pendientes; Producción permanece intacta.

**RC-035 móvil V363:** las capturas `IMG_2168`/`IMG_2169` rechazaron V362 por safe area, controles flotantes, instalación superpuesta y `ESCUCHANDO` sin cierre acreditado. V363 incorpora aislamiento modal y guard independiente sin `onend`; la prueba automática está grabada e inventariada, pero no sustituye el nuevo recorrido físico Safari/iPhone.

La ejecución activa es **28. GOLF SCORE CARD GT. LIVE V353 · CENTRO LIVE**. Preview `dpl_2g6KPHDjaWbXuRfR8Ky88ai2U24F` y E2E de 20 grupos/80 jugadores quedaron PASS, con cero errores de runtime y limpieza Neon confirmada. V353 no requiere migración porque reutiliza el esquema V352. La inspección visual y la prueba física iPhone permanecen abiertas y Producción no se monta. La estabilización física de voz continúa registrada. Ningún punto debe duplicar motores ni separar General, Stableford, manual y voz.

## Corte V345-ICONS · estado verificable

- Golf Score y Manual SCG tienen iconos independientes, RGB y versionados en 180, 192 y 512 px.
- El banco V345 rechaza un Manual casi blanco y obliga a mantener manifiestos, HTML, Service Worker y caché alineados.
- RC-018 está desplegado en el Preview READY `1026a3e`; no se cierra hasta instalar ambos accesos desde ese entorno en un iPhone real.
- Voz física prolongada, artefactos/contraste de clima y repetición real del tráfico V344 continúan abiertos. Producción permanece intacta.

## Hotfix final OIDC · comunicación universal

- Producción V363 confirma tarjeta/persistencia pero falla AI UNIVERSAL con 503 por saldo agotado.
- `api/_lib/vercel-gateway-auth.js` obtiene el token OIDC administrado sin exponer credenciales; AI UNIVERSAL y voz lo usan como respaldo.
- Estado: código y banco local preparados; Preview, tres corridas externas del mismo deployment y conversación física iPhone continúan bloqueantes. Producción no cambia.

## V365/V366 · continuidad y entrada principal

- **RC-037:** `IMG_2186.png` demuestra que una copia vacía podía vencer a la tarjeta viva de Score Cabo. V365 exige 1–6 jugadores, recupera la tarjeta archivada con sus scores y repara la clave canónica.
- **RC-038:** `IMG_2193.png` demuestra que el Preview anterior mostraba `RONDA EN CURSO` vacía. V366 impone `Inicio` sin ronda operativa en arranque y ciclo de vida, sin cubrir una tarjeta válida.
- Registro, uno/múltiples hoyos, comunicación universal, cierres de primera/segunda vuelta, acumulados y LIVE Match Play permanecen en el mismo árbol integrado y en la auditoría.
- Estado: PASS automático; Preview integrado, comprobación externa y recorrido físico iPhone pendientes. Producción no cambia.

## V367 · comunicación universal audible sin cambiar pantalla

- RC-039 elimina la apertura automática del panel AI en consultas habladas desde Inicio, Registro o tarjeta.
- La misma ruta `voiceOnly:true` conserva contexto, respuesta Cedar/Onyx, privacidad y acceso de un toque.
- Estado: PASS automático; nuevo Preview y recorrido físico iPhone pendientes. Producción no cambia.

## V368 · entrada web canónica y tarjeta viva instalada

- `/`, `/index.html` y `/inicio` abren Registro aunque exista una ronda válida guardada; abrir Inicio no borra ni sustituye esa tarjeta.
- La aplicación instalada conserva `/index-grupal.html?source=pwa`, por lo que cerrar y reabrir el acceso del escritorio devuelve la tarjeta viva.
- `standaloneApp` se inicializa antes de `openSetup()` y elimina el `ReferenceError` reproducido por navegador.
- V368 nace sobre `fix-v366-integrated-main` (`03ca12e`) y conserva recuperación de ronda, OIDC, AI UNIVERSAL sin pantalla, Match Play, multihoyos, reportes y LIVE.
- Estado: navegador local PASS y banco enfocado pendiente de auditoría integral; Preview y prueba física iPhone pendientes. Producción no se modifica en V368.

## V369 · activación LIVE de rondas existentes

- Corrige RC-041: `p1..p6` dejan de ser rechazados por la API LIVE.
- Mantiene privados los enlaces, secretos y datos prohibidos; sólo amplía compatibilidad de IDs internos ya generados por Score Card.
- Banco enfocado `test-v352-live.mjs` PASS; publicación y prueba física del enlace quedan como cierre.

## V370 · presentación LIVE Match Play

- El mismo enlace activo debe mostrar Jaime VS Gustavo y `MATCH POR INICIAR` sin scores al inicio.
- Match Play no reutiliza la plantilla General; al jugar sólo publica estados `UP`, `DOWN` o `AS`.
- Estado: bancos enfocados PASS; despliegue y reapertura física del enlace pendientes.

## V371 · visor Match completo y micrófono intocable

- Cada casilla LIVE Match muestra Gross y resultado del hoyo sin revelar Neto.
- El encabezado declara la posición de ambos jugadores; no se cuentan flechas.
- Hoyo ganado/perdido: flecha + posición acumulada. Hoyo empatado: `—`, sin flecha repetida.
- `MICROFONO_APROBADO.lock.json` y INT-05 bloquean cualquier cambio en el transporte o los once bancos aprobados de Registro/Score/multihoyos.
- Producción sólo cambia después de auditoría integral, despliegue READY y verificación externa del visor.

## V397 · Historial simplificado por fecha

- Mostrar hasta ocho rondas por página, ordenadas de más reciente a más antigua; `ANTERIOR` y `SIGUIENTE` son navegación, no acciones de tarjeta.
- Doble toque sobre cualquier ronda abre su Score Card Global original.
- La pantalla principal del Historial no muestra acciones de tarjeta. `ENVIAR TARJETA DIGITAL` aparece únicamente dentro de la Score Card Global abierta y usa compartir nativo con PNG para elegir WhatsApp.
- `ATRÁS` permanece libre de LIVE, REGLAS, AI ∞ y Support mientras el Historial está abierto.
- Nombre/correo se recuerdan al escribir; la contraseña puede mostrarse, pero nunca se almacena.
- Pendiente: Preview LAB READY y recorrido físico en iPhone. Producción permanece intacta.

## V397 · control bloqueante IN/OUT y ATRÁS

- Revocados todos los PASS anteriores de tarjetas.
- Regla del propietario: IN = hoyos 1–9; OUT = hoyos 10–18; TOTAL = 1–18.
- Inventario inicial: 16 vistas, 16 FAIL, cero PASS hasta evidencia visual individual posterior.
- Cada captura debe mostrar modalidad, IN, OUT, TOTAL y `ATRÁS` simultáneamente.
- El retorno debe conservar datos y no montar, duplicar, reiniciar ni borrar controles.
- Medio de esta ejecución: navegador real Chrome remoto; no se presentará como iPhone físico.
- Producción queda excluida e intacta.
# V404 LAB · eliminación sin selección nativa

- ✅ La ronda del Historial y todos sus textos quedan no seleccionables desde el inicio de la pulsación prolongada; Safari no debe mostrar `Copiar / Buscar selección` antes ni después de abrir `ELIMINAR RONDA`.
- ⏳ Pendiente: confirmar físicamente en iPhone sobre el Preview LAB V404.
# V405 LAB · actualización permanente

- ✅ Botón `ACTUALIZAR` apagado cuando no existe versión nueva.
- ✅ Botón verde y parpadeante cuando el build publicado difiere del instalado.
- ✅ Al actualizar, persiste la ronda antes de recargar el mismo dominio.
- ⏳ Pendiente: Preview LAB y comprobación visible del estado apagado; la activación real requiere publicar el siguiente build.

## V405-R2 LAB · limpieza total de Registro y Tarjeta Digital móvil

- ✅ `BORRAR TODO` vacía conjuntamente nombre, HDCP y marcas de los seis espacios del Registro.
- ✅ El borrado queda limitado al borrador de Registro; no elimina Historial, ronda previa ni ronda activa.
- ✅ La Tarjeta Digital móvil oculta controles flotantes, apila sus acciones y contiene la tabla dentro de desplazamiento horizontal propio.
- ⏳ Pendiente físico: abrir y capturar Normal, Stableford, Match Play y Four Ball en iPhone; una prueba automática no sustituye esas cuatro vistas.
# R19 · Seguridad de invitaciones

- CERRADO EN CANDIDATO LAB: cada enlace de invitado se consume únicamente en el primer dispositivo y no puede reutilizarse ni reenviarse después del canje.


## R166 · torneos visibles y Scores del grupo para dueño legacy
- Recuperar eventos del propietario original cuando falta la fila de membresía; conservar denegación a terceros y códigos de uso único.
- Corregir sincronización de release en `release.json`, `service-worker.js` e `index-grupal.html`.
- Automático: pruebas PostgreSQL R162, permisos personales, R158 Scores grupo, administración y Gate 0 PASS. Build Preview y recorrido visual completo siguen pendientes; Producción intacta.


## Regla global permanente — acceso libre desde la raíz
Las rutas de entrada de la aplicación y PWA abren sin credenciales de propietario. La autenticación se conserva dentro de operaciones privadas. Se verifica mediante G0-12 y `test-global-public-entry-policy.mjs`.


## R188-B1 · desbloquear eliminación del torneo propio
- Al confirmar borrar, recuperar identidad de dispositivo validada cuando la cookie de sesión ya venció; mantener permiso por torneo y rechazo a terceros.
- `test-event-administration.mjs` y `test-lab-device-event-identity.mjs`: PASS dirigidos. Primer build detectó y corrigió escape de cookie; rebuild integral, LAB y publicación pendientes.
## R197 · Recuperar ingreso a torneo después de una sesión vencida

- Al validar un código de torneo, una cookie de código inválida, vencida o revocada no bloquea el flujo de identidad anónima del dispositivo.
- Sólo se conserva una identidad de dispositivo si su cookie y registro son válidos. Si no existe y se consulta `identity`, se genera una nueva identidad segura. Esto no concede permisos sobre torneos.
- Regresión: `test-lab-device-event-identity.mjs` valida recuperación, inspección sin consumo del código y aislamiento de terceros.
- Estado de la corrección: dirigida PASS; build, navegador LAB y publicación pendientes.

## R198 · sesión vencida al preparar ingreso por código
- R197 en LAB fue confirmado por el propietario; en Producción, con R197, falló la inspección del código de torneo (`ACCOUNT_UNAUTHORIZED`).
- `api/personal-events.js` recupera identidad de dispositivo para la acción de lectura `inspect-tournament-code`; no consume código ni entrega membresía. `join-code` conserva la autorización existente.
- `test-lab-device-event-identity.mjs`: cuenta vencida sin cookie de dispositivo, código no consumido y dispositivo ajeno denegado.
- R198 sincroniza app, `release.json`, Service Worker y caché exclusiva. Regresión dirigida PASS; gates y prueba física en LAB pendientes. Producción sigue en R197.

## R199 · ingreso cruzado Producción/LAB consume código con identidad segura · 8 octubre 2026

- Defecto observado: en Producción R198 el código `6D5ECEC172` seguía mostrando `NO SE PUDO PREPARAR EL EVENTO · REINTENTA`. La API de Producción respondió `LIVE_JOIN_CODE_INVALID`; el código mostrado en la tarjeta pertenecía a LAB.
- Causa raíz: el cliente sí reintentaba el código en el otro ambiente, pero la llamada final `join-code` podía llegar al ambiente dueño sin cookie same-site persistida. R198 cubría la inspección segura, pero no el consumo/unión del código en ese mismo contexto.
- Corrección: `resolveEventIdentity()` permite crear una identidad de dispositivo segura también en `join-code` cuando no hay sesión de cuenta válida. La membresía sigue dependiendo de poseer el código, de la configuración campo/modalidad y de capacidad; sólo se consume el código dentro de la unión oficial.
- Control permanente: `test-lab-device-event-identity.mjs` ahora reproduce inspección sin consumir y unión sin cookie previa; confirma cookie de dispositivo nueva, consumo de código de un solo uso y rechazo a terceros. `test-r191-cross-environment-tournament-entry.mjs` conserva el reintento Producción→LAB.
- Estado: regresión dirigida PASS local; despliegue LAB y Producción R199 pendiente.


## Respaldo original bloqueado · 5 noviembre 2026 · candidato local
Fuente exacta cf33bdfe / R249, alias epg-caddy.vercel.app conserva dpl_EQegYvHveV1XreFDskdezkMmTmsL. IMG_8991 confirma tres envíos pendientes; SQL de sólo lectura en rama original br-late-wind-avhgi9s3 no encuentra respaldos de la cuenta del propietario posteriores a 8 octubre. No se infiere pérdida ni cierre incorrecto de la ronda del 4 noviembre. Falta respuesta real del envío en el iPhone; logs de sync últimas dos horas sin entradas.
Defecto reproducido: ante HTTP401/503, flushMasterSyncQueue ejecuta masterSyncBlockedUntilte.now() y lanza ReferenceError. Corrección de una expresión: masterSyncBlockedUntil=Date.now()+300000. No elimina ni altera payloads/cola/historial ni cambia permisos. test-backup-queue-response-recovery.mjs ejecuta función real en VM: baseline FAIL ReferenceError; candidato PASS con ambos estados, tres payloads intactos, lock liberado y error original conservado. No certifica sincronización exitosa ni recuperación de ronda real. Candidato sin publicación; pruebas integrales y navegador pendientes. Reversión restituye una expresión; original no se modifica sin aprobación de publicación.
Archivos: `index-grupal.html`, `test-backup-queue-response-recovery.mjs`, `GOLF_SCORE_CARD_GT_PENDING_MATRIX.md`, `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`, `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`.


## Candidato R250 local · historial, nube personal y tarjeta La Reunión · 5 noviembre 2026 Guatemala
Fuente cf33bdfe / R249 publicada en epg-caddy.vercel.app, dpl_EQegYvHveV1XreFDskdezkMmTmsL. Reparación previa 7f7d230 de cola HTTP401/503 conservada. Usuario autoriza trabajar guardado18 inmediato, nueve completos tras45min sin score, buscar ronda Jessie Kirste/Rebeca de4nov y sincronizar historial por cuenta sin depender sólo de iPhone; orden vigente NO usar Vercel hasta terminar revisión, incluida física y tarjeta. Ningún deployment, alias, variable ni escritura remota ejecutado en esta revisión.
Correcciones: sync/backup exigen identidad real de correo (ownerOnly en helper significa cuenta auténtica, no privilegio comercial); middleware también la verifica y no sustituye por cookie de torneo/dispositivo. Consulta de respaldo incorpora ID de cuenta y preserva aislamiento. Cola mantiene datos ante fallos. Recuperación automática al conectar cuenta, conservación local y mensaje explícito cuando devuelve cero. Rescate local de rondas completas desde archivo, copias activas y payloads pendientes: mismo ID/scores, sin resucitar IDs borrados, sin cierre inventado si faltan scores.
Autosave usa cierre oficial existente: 18 completos inmediato; nueve IN o OUT completos a45min desde último score, incluso al reabrir/reanudar. Ningún score del resto se inventa; seguimiento holesPlayed recorre snapshot/respaldo; tarjeta9 se identifica como9. TIMER9 cambia de20 a45. X conserva política existente de cierre (no cuenta como score terminado); no se afirma cobertura de cierre automático de una ronda con X.
Nube personal propuesta, aún sin habilitar: LAB con GSC_PERSONAL_CLOUD_ORIGIN=https://epg-caddy.vercel.app; Producción con GSC_PERSONAL_CLOUD_LEGACY_ORIGIN=https://golf-sc-gt-lab.vercel.app. Ambos endpoints validan cuenta auténtica; origen heredado usa ?legacy=1 sin relay/reentrada. Unión de respaldos sólo para el mismo ID de cuenta, deduplicación por clientRoundId y versión/fecha; no mezcla bases de torneos ni edición Amigos. Sin flags queda ruta local anterior. No se han configurado estos valores remotos.
Búsqueda real de sólo lectura: rama principal br-late-wind-avhgi9s3 contiene39 rondas del ID propietario conocido, último updated_at8oct; no halló ronda4nov con Jessie/Rebeca en rounds ni en current_snapshot Live normal/privado. Rama LAB br-small-mouse-av0f24o9 tampoco halló esa ronda en rounds por nombres; registros encontrados son anteriores. No significa pérdida en teléfono. Capturas IMG_8994-96: cuenta conectada, recuperación0 y una ronda27sept; IMG_9004 LAB: una ronda7oct. Dos orígenes mantienen localStorage separado y bases aisladas; versión igual no sincroniza datos. La ronda real no se declara recuperada.
La Reunión: dos fotos originales preservadas con SHA256,36 yardajes verificados, nueve repetidos, par36/72, cuatro colores explícitos incluyendo Negro negro. Sumas por vuelta:3547/3318/3029/2704 (Negro/Azul/Blanco/Rojo); impresos2743 y2528 de blanco/rojo NO coinciden. HCP impreso15,13,17,11,1,7,3,5,9 repetido en ambas vueltas NO es permutación1..18. Datos de tees/par nuevos incorporados a constantes del candidato, configured:false conservado hasta aclarar HCP para no publicar netos incorrectos; no inventar Rating/Slope, índices pares ni declarar activado.
Pruebas: test-round-auto-save y cierre/artefactos PASS; test-backup-queue-response-recovery PASS; test-backup-account-roundtrip ejecuta fuentes reales de auth/API y PostgreSQL/PGlite con pgcrypto PASS, cuenta real gana a código/dispositivo, replay idempotente, recuperaciónmismos18scores/hash, terceros denegados. test-personal-cloud-route PASS unión misma cuenta y dominios fijos sin llamadas remotas. test-la-reunion-new-card PASS transcripción/hashes/sumas y candado HCP. test-backup-browser-roundtrip PASS Chromium real móvil local: escritor último score, archivo18/reload, navegador vacío recupera de PostgreSQL, reparación de ronda completa sin cierre, nueve tras45min reloj suspendido, cero excepciones. Identidades/datos son sintéticos. NO es prueba física de iPhone.
Auditoría integral scripts/build-manual-lab.mjs primer recorrido PASS tras corregir middleware (había bypass de prueba y un import incompatible con VM; ahora autentica en guard). Recorrido final con nuevos candados incorporados en curso al crear este registro. Pruebas legacy V279/V305 no se presentan como aprobadas: una espera IDs retirados; no son evidencia del estado físico del teléfono. Cero FAIL requerido para publicar.
Riesgos/bloqueos: prueba física iPhone pendiente; confirmación HCP La Reunión pendiente; ronda real anterior no recuperada todavía; consultas de respaldo y archivo conservan límite120; nube no sincroniza sin conexión ni sin sesión real. Antes de publicar: revisar manual vigente, mismo commit LAB/Producción, source/inventory gates, historial y permisos negativos. Rollback sólo restauraría deployment anterior y flags, sin borrar datos; no ejecutar hasta nueva verificación y aprobación final.
Archivos de esta fase:
- `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`: implementación, prueba o evidencia de este alcance.
- `CONTROL_PROYECTO_SCIRE/04_MATRIZ_DE_CAMPOS/course-source-registry.json`: implementación, prueba o evidencia de este alcance.
- `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`: implementación, prueba o evidencia de este alcance.
- `GOLF_SCORE_CARD_GT_PENDING_MATRIX.md`: implementación, prueba o evidencia de este alcance.
- `ROADMAP_A_DETALLE.md`: implementación, prueba o evidencia de este alcance.
- `ROADMAP_OVERALL.md`: implementación, prueba o evidencia de este alcance.
- `account-backup.js`: implementación, prueba o evidencia de este alcance.
- `api/_lib/personal-cloud.js`: implementación, prueba o evidencia de este alcance.
- `api/backup.js`: implementación, prueba o evidencia de este alcance.
- `api/sync.js`: implementación, prueba o evidencia de este alcance.
- `card-artifacts.js`: implementación, prueba o evidencia de este alcance.
- `data/courses/la-reunion/card-20261105.json`: implementación, prueba o evidencia de este alcance.
- `data/courses/la-reunion/sources/41536679-4dca-4094-90cc-96169af0474e.jpeg`: implementación, prueba o evidencia de este alcance.
- `data/courses/la-reunion/sources/IMG_8993.jpeg`: implementación, prueba o evidencia de este alcance.
- `docs/quality/20261105-history-auto-save.md`: implementación, prueba o evidencia de este alcance.
- `index-grupal.html`: implementación, prueba o evidencia de este alcance.
- `master-data-sync.js`: implementación, prueba o evidencia de este alcance.
- `middleware.js`: implementación, prueba o evidencia de este alcance.
- `round-auto-save.js`: implementación, prueba o evidencia de este alcance.
- `round-closure.js`: implementación, prueba o evidencia de este alcance.
- `scripts/build-manual-lab.mjs`: implementación, prueba o evidencia de este alcance.
- `scripts/build-mobile-web.mjs`: implementación, prueba o evidencia de este alcance.
- `service-worker.js`: implementación, prueba o evidencia de este alcance.
- `test-backup-account-roundtrip.mjs`: implementación, prueba o evidencia de este alcance.
- `test-backup-browser-roundtrip.mjs`: implementación, prueba o evidencia de este alcance.
- `test-la-reunion-new-card.mjs`: implementación, prueba o evidencia de este alcance.
- `test-personal-cloud-route.mjs`: implementación, prueba o evidencia de este alcance.
- `test-round-auto-save.mjs`: implementación, prueba o evidencia de este alcance.
- `timer-inactivity.js`: implementación, prueba o evidencia de este alcance.

Directorios nuevos: `data/`, `data/courses/`, `data/courses/la-reunion/`, `data/courses/la-reunion/sources/`; fuentes físicas recibidas, nunca generadas ni recortadas.


## Cierre de desarrollo local R250 · evidencia y bloqueos vigentes
Estado: NINGUNA PUBLICACIÓN NI CAMBIO VERCEL. R249 remoto intacto. R250 es candidato local, release.json.candidate=true; identidad/meta/SW coherentes para una publicación futura, no realizada.
Pruebas unitarias y PostgreSQL reales locales PASS: cuenta de correo frente a cookies de código/dispositivo, respaldar y recuperar18, SHA/scores idénticos, replay, aislamiento entre cuentas y conflicto de instalación. Browser Chromium390 PASS con página y escritores reales: último score18, cierre automático sin botón, persistencia/reapertura, recuperación desde almacenamiento vacío; rescate de archivo completo sin snapshot y también con bandera de cierre pero sin snapshot; nueve hoyos a45min después de suspensión, sin hoyos inventados. Son fixtures locales. NO equivale a prueba física en iPhone ni a recuperación de la ronda real de Jessie y Rebeca.
Fuentes La Reunión: par/tees/yardas transcritos a constantes inactivas y archivo de fuentes,9 repetidos. Revisión de datos, sumas/hashes y navegador real con cuatro tees en escenario visual local/HCP0 PASS. Se corrigió legibilidad de texto para Negro conservando marca negra y se evitó que el wrapper de Stableford convierta Rating/Slope desconocidos en0. Netos de La Reunión NO habilitados: índices impares duplicados asignan16tiros aHCP15. Necesita confirmación de reparto de hándicap por club; no inventar los pares. Total impreso Blanco2743/Rojo2528 difiere de suma3029/2704.
Nube común: rutas propuestas explícitas y opt-in para LAB/Producción, con identidad validada, endpoint heredado sin recursión y unión deduplicada por cuenta/versión. Edición Amigos excluida. Flags remotos SIN configurar. Ningún dato ni instalación remota se migró o borró. El código local contempla lectura de legado LAB para conservar rondas ya respaldadas allí; no supone que mismos dominios compartan localStorage.
Auditoría: perfil integral pasó antes del cambio de etiqueta R250; al actualizar etiqueta detectó cuatro tests con fechas fijas8/9octubre. Sus criterios de permisos/funciones se conservaron y sólo formato de fecha pasó a8dígitos con candado de coherencia release/app/SW. Prefijo y sufijo de auditoría PASS tras corregir esos candados. Se lanza un último recorrido del árbol funcional congelado, con resultado que se registrará al completarse. No se presenta una reanudación como evidencia física.
Los límites de retención120 y obligación de sesión/conexión para respaldo remoto se conservan. No hay certificación comercial íntegra. Pendientes reales: HCP La Reunión, prueba física de iPhone y recuperación/inspección de datos de la ronda4nov en el dispositivo. Error HTTP de esa cola particular no fue capturado; bug401/503 reproducido y corregido, identidad discordante reproducida y corregida, sin adjudicar causalidad única no verificada.
Archivos adicionales o actualizados:
- `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`: desarrollo, evidencia o control de esta entrega local.
- `CONTROL_PROYECTO_SCIRE/04_MATRIZ_DE_CAMPOS/INDICE_TARJETAS_ORIGINALES.md`: desarrollo, evidencia o control de esta entrega local.
- `CONTROL_PROYECTO_SCIRE/04_MATRIZ_DE_CAMPOS/course-source-registry.json`: desarrollo, evidencia o control de esta entrega local.
- `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`: desarrollo, evidencia o control de esta entrega local.
- `GOLF_SCORE_CARD_GT_PENDING_MATRIX.md`: desarrollo, evidencia o control de esta entrega local.
- `ROADMAP_A_DETALLE.md`: desarrollo, evidencia o control de esta entrega local.
- `ROADMAP_OVERALL.md`: desarrollo, evidencia o control de esta entrega local.
- `account-backup.js`: desarrollo, evidencia o control de esta entrega local.
- `api/_lib/personal-cloud.js`: desarrollo, evidencia o control de esta entrega local.
- `api/backup.js`: desarrollo, evidencia o control de esta entrega local.
- `api/sync.js`: desarrollo, evidencia o control de esta entrega local.
- `card-artifacts.js`: desarrollo, evidencia o control de esta entrega local.
- `data/courses/la-reunion/card-20261105.json`: desarrollo, evidencia o control de esta entrega local.
- `data/courses/la-reunion/sources/41536679-4dca-4094-90cc-96169af0474e.jpeg`: desarrollo, evidencia o control de esta entrega local.
- `data/courses/la-reunion/sources/IMG_8993.jpeg`: desarrollo, evidencia o control de esta entrega local.
- `docs/quality/20261105-history-auto-save.md`: desarrollo, evidencia o control de esta entrega local.
- `index-grupal.html`: desarrollo, evidencia o control de esta entrega local.
- `master-data-sync.js`: desarrollo, evidencia o control de esta entrega local.
- `middleware.js`: desarrollo, evidencia o control de esta entrega local.
- `release.json`: desarrollo, evidencia o control de esta entrega local.
- `round-auto-save.js`: desarrollo, evidencia o control de esta entrega local.
- `round-closure.js`: desarrollo, evidencia o control de esta entrega local.
- `scripts/build-manual-lab.mjs`: desarrollo, evidencia o control de esta entrega local.
- `scripts/build-mobile-web.mjs`: desarrollo, evidencia o control de esta entrega local.
- `service-worker.js`: desarrollo, evidencia o control de esta entrega local.
- `stableford.js`: desarrollo, evidencia o control de esta entrega local.
- `test-backup-account-roundtrip.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-backup-browser-roundtrip.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-la-reunion-new-card.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-personal-cloud-route.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-project-control-matrix.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-r223-negative-handicap-campeonato-a.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-r224-scorecard-no-48h-owner-controls.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-r226-whatsapp-entry-code-prefill.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-r227-guest48h-organizer-groups.mjs`: desarrollo, evidencia o control de esta entrega local.
- `test-round-auto-save.mjs`: desarrollo, evidencia o control de esta entrega local.
- `timer-inactivity.js`: desarrollo, evidencia o control de esta entrega local.


### Resultado final local y estado de entrega
Auditoría completa scripts/build-manual-lab.mjs: último recorrido terminado exit0,232 líneas PASS (log local /tmp/gsc-r250-frozen-integral.log). Regresión adicional posterior de normalización server-side: test-backup-account-roundtrip PASS con fuente original inmutable,9 expirados recuperados oficialmente sin teléfono original; test-backup-browser-roundtrip PASS18/reapertura/segundo dispositivo/9a45min/rescatelegacy/consola. El servidor materializa desde los scores ya recibidos una tarjeta elegible usando el mismo cierre oficial, no modifica la fila fuente ni inventa hoyos. Sin un respaldo previo recibido no puede reconstruir scores desconocidos del teléfono.
R250 permanece local y no publicado. Alias/DBs remotos sin cambios. La Reunión continúa configured:false por HCP no confirmado; fotos y yardas incorporadas correctamente a repositorio/candidato y examinadas en navegador real con habilitación temporal sólo de prueba/HCP0. Negro legible, marca negra con borde; Rating/Slope desconocidos son guiones. Prueba física iPhone y recuperación de ronda real Jessie/Rebeca pendientes; no vender como totalmente certificado.
Archivos finales de la entrega:
- `CONTROL_PROYECTO_SCIRE/01_DIRECTRICES_PEDIDOS_Y_ORDENES_PENDIENTES/REGISTRO_REINCIDENCIAS_CALIDAD.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `CONTROL_PROYECTO_SCIRE/04_MATRIZ_DE_CAMPOS/INDICE_TARJETAS_ORIGINALES.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `CONTROL_PROYECTO_SCIRE/04_MATRIZ_DE_CAMPOS/course-source-registry.json`: alcance local, pruebas, datos o evidencia de esta versión.
- `CONTROL_PROYECTO_SCIRE/INVENTARIOS_V311.lock.json`: alcance local, pruebas, datos o evidencia de esta versión.
- `GOLF_SCORE_CARD_GT_PENDING_MATRIX.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `ROADMAP_A_DETALLE.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `ROADMAP_OVERALL.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `account-backup.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `api/_lib/backup-snapshot.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `api/_lib/personal-cloud.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `api/backup.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `api/sync.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `card-artifacts.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `data/courses/la-reunion/card-20261105.json`: alcance local, pruebas, datos o evidencia de esta versión.
- `data/courses/la-reunion/sources/41536679-4dca-4094-90cc-96169af0474e.jpeg`: alcance local, pruebas, datos o evidencia de esta versión.
- `data/courses/la-reunion/sources/IMG_8993.jpeg`: alcance local, pruebas, datos o evidencia de esta versión.
- `docs/quality/20261105-history-auto-save.md`: alcance local, pruebas, datos o evidencia de esta versión.
- `index-grupal.html`: alcance local, pruebas, datos o evidencia de esta versión.
- `master-data-sync.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `middleware.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `release.json`: alcance local, pruebas, datos o evidencia de esta versión.
- `round-auto-save.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `round-closure.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `scripts/build-manual-lab.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `scripts/build-mobile-web.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `service-worker.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `stableford.js`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-backup-account-roundtrip.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-backup-browser-roundtrip.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-la-reunion-new-card.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-personal-cloud-route.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-project-control-matrix.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-r223-negative-handicap-campeonato-a.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-r224-scorecard-no-48h-owner-controls.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-r226-whatsapp-entry-code-prefill.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-r227-guest48h-organizer-groups.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `test-round-auto-save.mjs`: alcance local, pruebas, datos o evidencia de esta versión.
- `timer-inactivity.js`: alcance local, pruebas, datos o evidencia de esta versión.


### Continuación final solicitada por el propietario · 5 noviembre 2026
El propietario confirmó con captura que se llegó al hoyo18 y ordenó «olvida ese tema». Se cierra la investigación de la ronda real Jessie/Rebeca por instrucción expresa, sin afirmar recuperación ni atribuir causa definitiva. Se termina el resto del alcance local: guardado automático18 numéricos y9 numéricos tras45min, recuperación por cuenta y fuentes La Reunión. La política heredada de X no se modifica en esta continuación; no afirmar que X equivale a un resultado numérico completo ni que todas las rondas con X cierran oficialmente.
Revalidación de navegador real local: test-backup-browser-roundtrip.mjs PASS, escritora real del score18, reapertura, segundo dispositivo vacío, misma SHA/scores, reparación legacy,9hoyos a45min y cero errores JS. PostgreSQL local PASS, incluidas cuentas aisladas y materialización server-side9 sin teléfono original. No es prueba física iPhone.
Bloqueos externos conservados: La Reunión permanece inactiva hasta confirmar distribución oficial de HCP; los índices repetidos entregan16tiros aHCP15. No se inventa Rating/Slope. Sincronización entre dominios está implementada y probada localmente, no activada en remoto. Retención120 conservada. No se toca Vercel, no se hace push, no se cambia ninguna base remota. La publicación y validación remota quedan pendientes conforme a la orden de revisar primero fuera de Vercel.


### Orden posterior: La Reunión habilitada como nueve hoyos repetidos
El propietario aclaró expresamente: «el Campo sólo tiene nueve hoyos ... para jugar18 ... repiten los mismos. Entonces así hazlo». Esta orden sustituye el bloqueo anterior de activación. Se habilita La Reunión en index-grupal.html, con par/yardas/colores y SI impresos idénticos en ambas vueltas. No se modifica ninguna fotografía. La aplicación distribuye el hándicap18 usando el índice impreso en primera vuelta y su siguiente ordinal en segunda exclusivamente para la matriz repetida de nueve índices impares; la tarjeta sigue mostrando los originales. Es política de reparto de la aplicación, no afirmación de una matriz distinta impresa por el club. test-la-reunion-new-card.mjs prueba todos los HCP -73..73: suma exacta y diferencia máxima de un tiro entre vueltas; HCP15 suma15, no16. El resto de matrices usa la fórmula anterior. test-backup-browser-roundtrip.mjs exige ahora el campo habilitado de verdad, sin habilitación temporal. Rating/Slope permanecen desconocidos, no inventados. Fuentes y política registradas en data/courses/la-reunion/card-20261105.json. Vercel y bases remotas siguen intactas.

Paridad adicional de activación: `live-hub.html` habilita La Reunión en Crear torneo con el mismo catálogo. El test existente test-tournament-course-selector.mjs detectó la discrepancia y no se debilitó: se corrigió el selector real y se repite el sufijo integral desde esa puerta.


### Cierre verificable de esta continuación local
Resultado: PASS de navegador real local y PostgreSQL (test-backup-browser-roundtrip.mjs); PASS de reparto repetido9 para HCP -73..73 y fuentes/hash/yardas (test-la-reunion-new-card.mjs); PASS del motor previo, HCP plus, nube común y auto-save9/18. Perfil integral original completo PASS antes de activar el campo; después de activarlo, prefijo integral PASS hasta el selector; el selector detectó una disponibilidad distinta y se corrigió live-hub.html sin debilitar su test. Todo el sufijo integral desde test-tournament-course-selector.mjs hasta paridad de manual volvió a ejecutarse y terminó exit0 (164 líneas, /tmp/gsc-final-reunion-suffix.log). G0, pruebas negativas y matriz de control PASS. No se afirma un recorrido integral monolítico posterior: evidencia dividida por la corrección puntual. No hay prueba física iPhone ni validación remota posterior porque no se desplegó. La investigación de la ronda real sigue cancelada por orden del propietario. Estado final: desarrollo local revisado y guardado, publicación/sincronización remota aún NO ACTIVADA; no certificar como instalada ni comercialmente íntegra.


### Publicación R250 autorizada · 5 noviembre 2026 Guatemala
Orden expresa del propietario: proceder, ejecutar y culminar actualizando Producción, Laboratorio y comercial con mínimo consumo Vercel. release.json retira candidate:true al preparar el paquete autorizado. vercel.json ejecuta en servidor sólo integridad G0, doble ROADMAP, sello, entrada pública y matriz release; la auditoría funcional completa ya ejecutada y sus regresiones de cambio están registradas arriba. Instalación production sin scripts/paquetes dev ni Python, porque no se construye otra vez el manual ni se repite PGlite en el servidor. No elimina ninguna puerta local. Revisión comercial local adicional PASS con cliente de membresía y almacenamiento por cuenta auténticos del despliegue comercial, sesiones de prueba sintéticas y PostgreSQL local:18,9a45min, reapertura/segundo dispositivo, bloqueo offline conserva historial y cero erroresJS. No es iPhone físico ni pago real. Se conservan middleware privado, ocho días, planes999/7200centavos, panel e identidad separada. Paquetes se preparan con origen/commit/hashes comprobados; no se publican credenciales. Estado de despliegues pendiente hasta obtener READY y revisar sus respuestas reales.


## R251 · Sólo1 espera, dos dígitos avanzan · 8 noviembre2026 Guatemala
Fuente canónica: R250 desplegada, commit remoto fec9ce101057eec92c420bd0d868a7c136cf1238, árbol3e23bc1080c02abd34207d56054ad57b4f43faf2; checkout recuperado tras mantenimiento automático, no se atribuye borrado al propietario. Scope fijado por dos aclaraciones expresas: ÚNICAMENTE1 queda pendiente. 1+clic a otra casilla confirma1 y selecciona esa casilla;1+0..9 escribe10..19 una sola vez y selecciona al siguiente jugador.2–9 conservan su avance anterior. No se extiende la espera a2/3 ni se cambia el límite del motor de30. Se conservan0omisión/Xborrado y corrección individual de un dígito. Las correcciones de dos cifras avanzan al siguiente jugador por la orden nueva, sin modificar su score existente.
Causa: cada tecla era un score definitivo y movía el cursor antes del segundo dígito. Solución preventiva: buffer únicamente para1 en el contrato compartido; no pasa por el escritor ni genera snapshots hasta que otro dígito o selección confirme el valor. Se usa applyManualScoreEntries como único escritor. Buffer visible sobrevive a render del mismo hoyo y se vincula a ID de ronda para impedir contaminación. Cambiar casilla/hoyo o ENTER confirma1; X cancela/borrar según estado. No hay temporizador de adivinación, segundo escritor ni cambios a membresías/pagos/arquitectura de nube/modalidades.
Siete entradas: fuente/alcance arriba; aceptación=1manual/10–19automático/2–9igual; referencia=orden propietario; riesgo=score parcial, avance erróneo y cierre prematuro18; pruebas=writer real y navegador real más auditoría; reversión=reasignar aliases a deployments R250 de cada edición, sin reconstruir.
Evidencia PASS: test-r251-two-digit-score.mjs, escritor real enVM:1–6jugadores,10..19,confirmación1,2–9inmediatos, foco/correcciones,0/X, aislamiento de ronda, una sola escritura. TestR32 conserva1–6jugadores/18hoyos/par3/4/5/Gross/Neto/resultado y ronda cerrada (12474escrituras). test-r251-two-digit-browser.mjs, Chromium real móvil390x844: teclas reales en General/Stableford/Match/Fourball/Universales;1+clic,10..19,2–9, render/reapertura conservan12, ENTERconfirma1, score18no cierra al primer1 y archiva11 tras segundo1; cero erroresJS. No es iPhone físico ni prueba de voz.
Auditoría integral: prefijo pasó hasta test-lab-deployment-gate.mjs, que todavía esperaba la configuración remota costosa anterior aR250. Se actualizó exclusivamente su expectativa al pipeline aprobado de bajo consumo existente, manteniendo inyección negativa de fallo en TODAS las puertas y comprobando que la batería funcional sigue en el perfil local. El sufijo desde esa puerta hasta paridad de manual terminóexit0. No se cambió vercel.json ni se repitieron pruebas en Vercel durante desarrollo. G0, regresiones negativas, matriz de control, matrizrelease y entrada pública PASS. Navegador del sistema no inició en el entorno restringido; se usó Chromium headless compatible y fuentes OpenSans de su paquete. La espera de texto renderizado y selección de la ronda por ID corrigieron expectativas de la prueba, sin ocultar fallos de código funcional.
Estado: paquete local verificado; publicación R251 pendiente a este punto. Autorización permanente de actualización en las tres ediciones conserva scope previo y coste mínimo; no hay nueva autorización que pedir. No tocar miembros ni cuentas bancarias.

Archivos de esta versión:
- `index-grupal.html`: implementación, regresión o trazabilidad de esta corrección.
- `score-entry-contract.js`: implementación, regresión o trazabilidad de esta corrección.
- `release.json`: implementación, regresión o trazabilidad de esta corrección.
- `service-worker.js`: implementación, regresión o trazabilidad de esta corrección.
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


## R264 · acumulado visible en Live y tarjeta compartida

Alcance: audio de tarjeta local y Live; subtotales de IN (1–9), OUT (10–18) y total (1–18) en resumen de grupo Live, tarjeta compartida y vista del organizador 48H. El +/- en cada hoyo del Live se presenta acumulado. Hándicap 0: audio sólo Gross. Hándicap positivo/negativo: Gross, Neto y más/menos al par. JR 7/8, 9/10, 12/13, 15/18: Scores y +/-; ocultar referencias HCP, Gross y Neto en Live. Verificaciones automatizadas dirigidas PASS; Preview READY y navegador pendientes. Producción intacta.
