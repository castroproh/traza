#!/bin/bash

set -Eeuo pipefail

echo ""
echo "========================================"
echo "       TRAZA - SUBIDA COMPLETA"
echo "========================================"
echo ""

# 1. Verificar repositorio
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "ERROR: No estás dentro de un repositorio Git."
    exit 1
fi

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

BRANCH="$(git branch --show-current)"

if [ -z "$BRANCH" ]; then
    echo "ERROR: Estás en detached HEAD. No se cambiará tu estado."
    exit 1
fi

# 2. Verificar remoto
REMOTE="$(git remote get-url origin 2>/dev/null || true)"

if [ -z "$REMOTE" ]; then
    echo "ERROR: No existe un remoto llamado origin."
    echo "Configura primero el repositorio de GitHub."
    git remote -v
    exit 1
fi

echo "Repositorio: $ROOT"
echo "Rama actual: $BRANCH"
echo "Remoto:      $REMOTE"
echo ""

# 3. Comprobar visibilidad si GitHub CLI está disponible
if command -v gh >/dev/null 2>&1; then
    VISIBILITY="$(gh repo view --json visibility --jq '.visibility' 2>/dev/null || true)"

    if [ "$VISIBILITY" = "PUBLIC" ]; then
        echo "ADVERTENCIA: El repositorio parece ser PUBLICO."
        echo "Esto puede exponer todo el código y la documentación."
        read -r -p "Escribe PUBLICAR para continuar: " ANSWER

        if [ "$ANSWER" != "PUBLICAR" ]; then
            echo "Operación cancelada."
            exit 1
        fi
    elif [ "$VISIBILITY" = "PRIVATE" ]; then
        echo "Visibilidad: PRIVADO"
    else
        echo "No se pudo verificar la visibilidad."
        echo "Compruébala en GitHub antes de continuar."
        read -r -p "¿Deseas continuar? (s/N): " ANSWER
        case "$ANSWER" in
            s|S) ;;
            *) exit 1 ;;
        esac
    fi
else
    echo "ADVERTENCIA: No está instalado GitHub CLI."
    echo "Comprueba manualmente que el repositorio sea privado."
fi

echo ""

# 4. Mostrar estado inicial
echo "========== ESTADO ACTUAL =========="
git status --short
echo ""

# 5. Buscar archivos sensibles
echo "========== REVISIÓN DE ARCHIVOS SENSIBLES =========="

BLOCKED=0

while IFS= read -r -d '' FILE; do
    BASE="$(basename "$FILE")"

    case "$BASE" in
        .env|.env.*)
            case "$BASE" in
                .env.example|.env.sample|.env.template)
                    ;;
                *)
                    echo "BLOQUEADO: $FILE"
                    BLOCKED=1
                    ;;
            esac
            ;;
        *.pem|*.key|*.p12|*.pfx|*.mobileprovision)
            echo "BLOQUEADO: $FILE"
            BLOCKED=1
            ;;
        id_rsa|id_ed25519|id_ecdsa)
            echo "BLOQUEADO: $FILE"
            BLOCKED=1
            ;;
        *service-account*.json|*credentials*.json)
            echo "REVISAR CREDENCIALES: $FILE"
            BLOCKED=1
            ;;
    esac
done < <(git ls-files --cached --others --exclude-standard -z)

if [ "$BLOCKED" -ne 0 ]; then
    echo ""
    echo "Se encontraron archivos potencialmente sensibles."
    echo "No se realizará el commit ni el push."
    echo "Revisa los archivos y actualiza .gitignore."
    exit 1
fi

echo "No se encontraron nombres de archivo sensibles conocidos."
echo "Esto no sustituye una revisión del contenido de los archivos."
echo ""

# 6. Comprobar errores de formato
echo "========== VALIDACIÓN =========="

if ! git diff --check; then
    echo "ERROR: Hay problemas de espacios o formato en los cambios."
    exit 1
fi

# 7. Preparar TODO lo no ignorado
echo "========== PREPARANDO ARCHIVOS =========="
git add -A

if ! git diff --cached --check; then
    echo "ERROR: Hay problemas en los cambios preparados."
    exit 1
fi

if git diff --cached --quiet; then
    echo "No hay cambios nuevos que confirmar."
else
    echo ""
    echo "========== RESUMEN DEL COMMIT =========="
    git diff --cached --stat

    echo ""
    echo "Archivos que se incluirán:"
    git diff --cached --name-status

    echo ""
    echo "REVISA especialmente:"
    echo "- Documentos personales."
    echo "- Archivos PDF."
    echo "- Archivos ZIP."
    echo "- Capturas."
    echo "- Configuración."
    echo "- Eliminaciones."
    echo "- Datos que puedan ser privados."

    echo ""
    read -r -p "Escribe CONFIRMAR para crear el commit: " ANSWER

    if [ "$ANSWER" != "CONFIRMAR" ]; then
        echo "Operación detenida."
        echo "Los archivos permanecen preparados en Git."
        exit 1
    fi

    git commit -m "chore: sincroniza estado completo de TRAZA"
fi

# 8. Subir la rama actual
echo ""
echo "========== SUBIENDO A GITHUB =========="

git push -u origin "$BRANCH"

echo ""
echo "========================================"
echo "       SUBIDA COMPLETADA"
echo "========================================"
echo ""
echo "Rama subida: $BRANCH"
echo "Remoto: $REMOTE"
echo ""

git status --short
git log -1 --oneline

echo ""
echo "Verificación adicional:"
git remote -v

