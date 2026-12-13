#!/usr/bin/env bash
#
# Publicador seguro de TRAZA.
#
# Modos:
#   preview  Muestra el estado y lo que se publicaría. No modifica Git.
#   stage    Prepara únicamente las rutas indicadas con --path.
#   verify   Compara el índice staged con un manifiesto esperado.
#
# Este script NUNCA ejecuta `git commit` ni `git push`, y NUNCA usa
# `git add -A` ni `git add .`. La publicación queda bajo control humano.
#
# Uso:
#   scripts/publicar.sh preview [--expected-staged <manifiesto>]
#   scripts/publicar.sh stage --expected-staged <manifiesto> --path <archivo> [--path <archivo> ...]
#   scripts/publicar.sh verify --expected-staged <manifiesto>
#
# El manifiesto esperado es la salida de:
#   git diff --cached --name-status
#
set -Eeuo pipefail

readonly SCRIPT_NAME="$(basename "$0")"

die() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

usage() {
  cat <<'MSG'
Publicador seguro de TRAZA.

Modos:
  preview  Muestra el estado y lo que se publicaría. No modifica Git.
  stage    Prepara únicamente las rutas indicadas con --path.
  verify   Compara el índice staged con un manifiesto esperado.

Uso:
  scripts/publicar.sh preview [--expected-staged <manifiesto>]
  scripts/publicar.sh stage --expected-staged <manifiesto> --path <archivo> [--path <archivo> ...]
  scripts/publicar.sh verify --expected-staged <manifiesto>

El manifiesto esperado es la salida de:
  git diff --cached --name-status

Nunca ejecuta git commit ni git push, ni usa git add -A / git add .
MSG
}

warn() {
  printf 'ADVERTENCIA: %s\n' "$*" >&2
}

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [ -z "$ROOT" ]; then
  die "no estás dentro de un repositorio Git."
fi
cd "$ROOT"

WORK_TMP="$(mktemp -d "${TMPDIR:-/tmp}/traza-publicar.XXXXXX")"
trap 'rm -rf "$WORK_TMP"' EXIT

MODE="${1:-}"
if [ -z "$MODE" ] || [ "$MODE" = "-h" ] || [ "$MODE" = "--help" ]; then
  usage
  exit 0
fi
shift

EXPECTED=""
PATHS=()

while [ "$#" -gt 0 ]; do
  case "$1" in
    --expected-staged)
      [ "$#" -ge 2 ] || die "--expected-staged requiere un archivo."
      EXPECTED="$2"
      shift 2
      ;;
    --path)
      [ "$#" -ge 2 ] || die "--path requiere una ruta."
      PATHS+=("$2")
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      die "opción no reconocida: $1"
      ;;
  esac
done

# ---------------------------------------------------------------------------
# Utilidades de solo lectura
# ---------------------------------------------------------------------------

staged_manifest() {
  git diff --cached --name-status --no-ext-diff
}

staged_paths() {
  staged_manifest | awk -F '\t' '
    $1 ~ /^[RC]/ { print $3; next }
    { print $2 }
  ' | LC_ALL=C sort
}

require_expected() {
  [ -n "$EXPECTED" ] || die "este modo exige --expected-staged <manifiesto>."
  [ -f "$EXPECTED" ] || die "no existe el manifiesto esperado: $EXPECTED"
}

verify_expected() {
  require_expected
  local actual
  actual="$(mktemp "$WORK_TMP/staged.XXXXXX")"
  staged_manifest > "$actual"
  if diff -u "$EXPECTED" "$actual" >/dev/null; then
    printf 'OK: el índice staged coincide con el manifiesto esperado.\n'
    return 0
  fi
  printf 'ERROR: el índice staged NO coincide con el manifiesto esperado.\n' >&2
  diff -u "$EXPECTED" "$actual" >&2 || true
  return 2
}

# ---------------------------------------------------------------------------
# Validación de rutas
# ---------------------------------------------------------------------------

validate_path() {
  local p="$1"

  [ -n "$p" ] || die "ruta vacía."
  case "$p" in
    /*) die "se rechazan rutas absolutas: $p" ;;
    .|./*|*/./*|*/.) die "se rechaza '.' y cualquier componente './': $p" ;;
  esac
  case "/$p/" in
    */../*) die "se rechaza '..' en la ruta: $p" ;;
  esac

  local abs="$ROOT/$p"
  [ -e "$abs" ] || [ -L "$abs" ] || die "la ruta no existe: $p"
  [ -f "$abs" ] || die "se rechazan directorios o rutas no regulares: $p"

  if git check-ignore -q -- "$p"; then
    die "la ruta está ignorada por Git: $p"
  fi

  case "$p" in
    .git/*|dist/*|node_modules/*|public/pyodide/*|screenshots/*|test-results/*|playwright-report/*|blob-report/*|coverage/*)
      die "ruta protegida: $p"
      ;;
  esac

  local base
  base="$(basename "$p")"
  case "$base" in
    .env.example|.env.sample|.env.template) ;;
    .env|.env.*|*.pem|*.key|*.p12|*.pfx|*.mobileprovision|id_rsa|id_ed25519|id_ecdsa)
      die "archivo potencialmente sensible, bloqueado: $p"
      ;;
  esac

  case "$base" in
    *.pdf|*.zip|*.png|*.jpg|*.jpeg|*.gif|*.webp|*.sqlite|*.db)
      warn "archivo binario/documento que requiere revisión humana: $p"
      ;;
  esac

  local size
  size="$(wc -c < "$abs" | tr -d ' ')"
  if [ "$size" -gt 5242880 ]; then
    warn "archivo grande ($size bytes), revisa su contenido antes de publicarlo: $p"
  fi
}

# ---------------------------------------------------------------------------
# Modos
# ---------------------------------------------------------------------------

print_context() {
  printf 'Repositorio: %s\n' "$ROOT"
  printf 'Rama:        %s\n' "$(git branch --show-current || echo '(detached)')"
  printf 'HEAD:        %s\n' "$(git rev-parse --short HEAD)"
  printf '\n'
}

preview_mode() {
  print_context

  echo "========== ESTADO ACTUAL =========="
  git status --short --branch
  echo ""

  echo "========== YA PREPARADO (staged) =========="
  if git diff --cached --quiet; then
    echo "(índice vacío)"
  else
    git diff --cached --stat
    echo ""
    staged_manifest
  fi
  echo ""

  echo "========== MODIFICADO SIN PREPARAR =========="
  git diff --name-only
  echo ""
  echo "========== NO RASTREADO =========="
  git ls-files --others --exclude-standard
  echo ""

  if [ -n "$EXPECTED" ]; then
    verify_expected || exit $?
  fi

  cat <<'MSG'
AVISO DE SEGURIDAD
Este script solo inspecciona nombres, rutas, tamaño y estado Git. NO analiza el
contenido de los archivos. Un archivo puede contener datos personales, secretos o
información sensible aunque su nombre parezca inocuo. La revisión final es humana.

Este modo no ha modificado el índice ni el árbol de trabajo.
Para preparar rutas concretas:
  scripts/publicar.sh stage --expected-staged <manifiesto> --path <archivo> [...]
Después, la persona responsable decide si ejecuta git commit y git push.
MSG
}

stage_mode() {
  require_expected
  [ "${#PATHS[@]}" -gt 0 ] || die "stage exige al menos un --path."

  # 1. El índice debe coincidir con la base esperada antes de tocar nada.
  verify_expected || exit $?

  # 2. Las rutas seleccionadas no pueden solaparse con lo ya preparado.
  local baseline after selected_abs
  baseline="$WORK_TMP/baseline.txt"
  after="$WORK_TMP/after.txt"
  selected_abs="$WORK_TMP/selected.txt"
  : > "$selected_abs"
  staged_paths > "$baseline"

  local p
  for p in "${PATHS[@]}"; do
    validate_path "$p"
    if grep -Fxq -- "$p" "$baseline"; then
      die "la ruta ya forma parte del índice preparado; no se modifica: $p"
    fi
    printf '%s\n' "$p" >> "$selected_abs"
  done
  LC_ALL=C sort -u -o "$selected_abs" "$selected_abs"

  echo "========== SELECCIÓN =========="
  git status --short -- "${PATHS[@]}"
  echo ""
  echo "Se prepararán SOLO estas rutas:"
  cat "$selected_abs"
  echo ""

  # 3. Preparación explícita, nunca -A ni .
  git add -- "${PATHS[@]}"

  # 4. Comprobación posterior: la base no cambia y solo aparecen las rutas elegidas.
  staged_paths > "$after"
  if ! comm -23 "$baseline" "$after" | grep -q .; then
    :
  else
    printf 'ERROR: se perdió parte de la base staged.\n' >&2
    comm -23 "$baseline" "$after" >&2
    exit 2
  fi
  local unexpected
  unexpected="$(comm -13 "$baseline" "$after" | LC_ALL=C sort)"
  if [ "$unexpected" != "$(cat "$selected_abs")" ]; then
    printf 'ERROR: el índice contiene rutas inesperadas tras preparar.\n' >&2
    diff -u "$selected_abs" <(printf '%s\n' "$unexpected") >&2 || true
    exit 2
  fi
  git diff --cached --check || die "hay problemas de espacios en el índice."

  echo "OK: rutas preparadas sin alterar el resto del índice."
  echo ""
  git diff --cached --stat
  echo ""
  echo "No se ha ejecutado git commit ni git push. Decisión humana pendiente."
}

case "$MODE" in
  preview) preview_mode ;;
  stage) stage_mode ;;
  verify)
    print_context
    verify_expected || exit $?
    ;;
  *)
    die "modo desconocido: $MODE (usa preview, stage o verify)"
    ;;
esac
