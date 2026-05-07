#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage:
  scripts/sync-to-deploy.sh [--dry-run|--apply] [--include-app]

Defaults:
  --dry-run      Preview changes only. No files are written.

Environment overrides:
  DEPLOY_ROOT       Parent directory containing oj-app, oj-backend, oj-frontend.
  DEPLOY_APP        Deployment app directory. Defaults to $DEPLOY_ROOT/oj-app.
  DEPLOY_BACKEND    Deployment backend directory. Defaults to $DEPLOY_ROOT/oj-backend.
  DEPLOY_FRONTEND   Deployment frontend directory. Defaults to $DEPLOY_ROOT/oj-frontend.

Notes:
  - Backend sync maps goj-backend/ -> oj-backend/.
  - Frontend sync maps goj-frontend/ -> oj-frontend/.
  - oj-app is deployment-specific and is not synced unless --include-app is passed.
  - .git, environment files, dependencies, build outputs, logs, and runtime data are excluded.
USAGE
}

MODE="dry-run"
INCLUDE_APP=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)
      MODE="dry-run"
      shift
      ;;
    --apply)
      MODE="apply"
      shift
      ;;
    --include-app)
      INCLUDE_APP=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DEPLOY_ROOT="${DEPLOY_ROOT:-$(cd "$SRC_ROOT/.." && pwd)}"
DEPLOY_APP="${DEPLOY_APP:-$DEPLOY_ROOT/oj-app}"
DEPLOY_BACKEND="${DEPLOY_BACKEND:-$DEPLOY_ROOT/oj-backend}"
DEPLOY_FRONTEND="${DEPLOY_FRONTEND:-$DEPLOY_ROOT/oj-frontend}"

require_dir() {
  local dir="$1"
  if [[ ! -d "$dir" ]]; then
    echo "Required directory does not exist: $dir" >&2
    exit 1
  fi
}

require_dir "$SRC_ROOT/goj-backend"
require_dir "$SRC_ROOT/goj-frontend"
require_dir "$DEPLOY_BACKEND"
require_dir "$DEPLOY_FRONTEND"
if [[ "$INCLUDE_APP" -eq 1 ]]; then
  require_dir "$DEPLOY_APP"
fi

RSYNC_FLAGS=(-a --delete --itemize-changes)
if [[ "$MODE" == "dry-run" ]]; then
  RSYNC_FLAGS+=(--dry-run)
fi

COMMON_EXCLUDES=(
  --exclude ".git/"
  --exclude ".gitlab-ci.yml"
  --exclude ".DS_Store"
  --exclude ".env"
  --exclude ".env.*"
  --exclude "*.log"
  --exclude "node_modules/"
  --exclude "dist/"
  --exclude "tmp/"
)

BACKEND_EXCLUDES=(
  "${COMMON_EXCLUDES[@]}"
  --exclude "/main"
  --exclude "data/"
  --exclude "public/images/avatars/"
)

FRONTEND_EXCLUDES=(
  "${COMMON_EXCLUDES[@]}"
  --exclude "coverage/"
)

APP_EXCLUDES=(
  "${COMMON_EXCLUDES[@]}"
  --exclude "goj-backend/"
  --exclude "goj-frontend/"
  --exclude ".codex"
)

print_git_status() {
  local label="$1"
  local dir="$2"
  if [[ -d "$dir/.git" ]]; then
    echo
    echo "== Git status: $label =="
    git -C "$dir" status --short || true
  fi
}

sync_dir() {
  local label="$1"
  local src="$2"
  local dst="$3"
  shift 3
  local excludes=("$@")

  echo
  echo "== Sync $label =="
  echo "from: $src"
  echo "to:   $dst"
  rsync "${RSYNC_FLAGS[@]}" "${excludes[@]}" "$src/" "$dst/"
}

echo "Source root:  $SRC_ROOT"
echo "Deploy root:  $DEPLOY_ROOT"
echo "Mode:         $MODE"
echo "Include app:  $INCLUDE_APP"

print_git_status "source" "$SRC_ROOT"
print_git_status "oj-backend" "$DEPLOY_BACKEND"
print_git_status "oj-frontend" "$DEPLOY_FRONTEND"
if [[ "$INCLUDE_APP" -eq 1 ]]; then
  print_git_status "oj-app" "$DEPLOY_APP"
fi

sync_dir "backend" "$SRC_ROOT/goj-backend" "$DEPLOY_BACKEND" "${BACKEND_EXCLUDES[@]}"
sync_dir "frontend" "$SRC_ROOT/goj-frontend" "$DEPLOY_FRONTEND" "${FRONTEND_EXCLUDES[@]}"

if [[ "$INCLUDE_APP" -eq 1 ]]; then
  sync_dir "app" "$SRC_ROOT" "$DEPLOY_APP" "${APP_EXCLUDES[@]}"
else
  echo
  echo "== Skip app =="
  echo "oj-app is deployment-specific. Pass --include-app only if you really want to sync root files."
fi

echo
if [[ "$MODE" == "dry-run" ]]; then
  echo "Dry run finished. Review the itemized changes above, then run:"
  echo "  scripts/sync-to-deploy.sh --apply"
else
  echo "Sync finished. Review deployment repo changes with:"
  echo "  git -C \"$DEPLOY_BACKEND\" status --short"
  echo "  git -C \"$DEPLOY_FRONTEND\" status --short"
  if [[ "$INCLUDE_APP" -eq 1 ]]; then
    echo "  git -C \"$DEPLOY_APP\" status --short"
  fi
fi
