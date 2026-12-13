#!/usr/bin/env bash
#
# SCRIPT DEPRECADO.
#
# La versión anterior ejecutaba `git add -A`, creaba un commit y hacía push
# automáticamente. Ese comportamiento se retiró porque podía publicar cambios
# acumulados, evidencia y movimientos preparados sin una revisión explícita.
#
# Este archivo ya NO ejecuta ninguna operación Git de publicación. Solo muestra
# un aviso y termina.
#
set -Eeuo pipefail

cat <<'MSG'
========================================
  subir_traza_github.sh está DEPRECADO
========================================

No se ha ejecutado ninguna operación Git: ni add, ni commit, ni push.

Usa el publicador seguro:

  scripts/publicar.sh preview --expected-staged <manifiesto>
  scripts/publicar.sh stage   --expected-staged <manifiesto> --path <archivo>
  scripts/publicar.sh verify  --expected-staged <manifiesto>

La preparación y la publicación quedan bajo control humano.
MSG

exit 0
