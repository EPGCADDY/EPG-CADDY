# GT juniors · R259 · trabajo aislado

Base: EPGCADDY/EPG-CADDY, commit 8a27eccb46b3b596cc652ae205723bf8c7f71449 (R251), confirmado por Vercel para epg-caddy.vercel.app. Rama de trabajo: fix/gt-junior-categories.

Alcance autorizado: agregar JR 7/8, JR 9/10, JR 12/13 y JR 15/18 primero en categorías existentes, conservar su orden anterior, HCP interno fijo 0, sin controles HCP/Neto ni rubros Gross/Neto para juniors. Vocabulario SCORES en tarjeta, audio, exportación y LIVE. Las últimas dos categorías eligen marcas sin asignación automática. La publicación Live y asignación privada deben conservar esas categorías.

Datos: JR 9/10 de San Isidro usa el vector existente de Plateado sin modificarlo y se presenta como JR 9/10. JR 7/8 no tiene vector verificado en la base ni en c52514d (enlace de referencia entregado por el propietario). Se muestra el nombre solicitado sin inventar un yardaje ni asignar otra marca por defecto. Pendiente respuesta del propietario sobre su correspondencia o fuente. En los demás campos, tampoco se fabrican marcas junior.

Intocables de esta tarea: el enlace compartido de Mateo Castillo, rama preview/gt-r252-jr910-four-audio-no-whatsapp-20261202, despliegues existentes, Laboratorio, Golf Tour, datos reales, campos y categorías adultas. No se ha actualizado ninguno de esos refs ni aliases.

Aceptación: cuatro categorías primeras; todas normalizan HCP0 aunque la entrada sea distinta; mayores JR sin marca preseleccionada; todas las salidas juniors sin Gross/Neto/HCP; conservar teclado, scores, resultados por modalidad, categorías adultas y datos. Un cambio es sólo de presentación y selección de categoría; no se sustituye el motor ni el escritor.

Verificación reproducible: node test-gt-junior-categories.mjs (incluye modalidades existentes, tarjetas global/personal, audio, índices LIVE y adultos); node test-scores-ui.mjs; node test-live-view-scores.mjs; node test-r246-live-48h-player-audio-summary.mjs; node test-card-artifacts.mjs; node test-lab-player-double-tap.mjs; node test-r251-two-digit-score.mjs; node test-personal-front-end.mjs; node test-lab-tournament-navigation.mjs. Banco técnico completo scripts/build-manual-lab.mjs PASS antes de los últimos ajustes secundarios; los componentes secundarios se comprobaron después con sus bancos dirigidos. Revisión real Chromium móvil 390x844 PASS con cuatro categorías, tarjeta, rowspan, resumen, audio generado como texto, tarjetas y modalidades General/Match Play/Four Ball/Universales; cero pageerror. La reproducción física de voz en iPhone no se afirma.

Riesgos y rollback: no publicar como completo con la fuente JR7/8 pendiente; ni alterar instalaciones compartidas para entregar este trabajo. Recuperación: conservar R251/8a27ecc y aliases existentes; descartar solamente la rama nueva si fuera necesario. Estado: trabajo en rama aislada, pendiente fuente JR7/8 y revisión del deployment; no instalado en producción.
