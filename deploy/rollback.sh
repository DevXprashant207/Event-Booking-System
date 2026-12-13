#!/usr/bin/env bash
set -euo pipefail
: "${APP_ENV_FILE:?Set APP_ENV_FILE to the production environment file}"
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_dir"
tag="$(cat deploy/previous-release)"
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || { echo 'No valid previous release' >&2; exit 1; }
export BACKEND_IMAGE="${IMAGE_REGISTRY:-}event-booking-backend:$tag"
export FRONTEND_IMAGE="${IMAGE_REGISTRY:-}event-booking-web:$tag"
compose_args=(-f compose.production.yml)
if [[ -n "${COMPOSE_OVERRIDE:-}" ]]; then compose_args+=(-f "$COMPOSE_OVERRIDE"); fi
health_base="${APP_HEALTH_BASE_URL:-http://127.0.0.1:${APP_HTTP_PORT:-80}}"
docker compose "${compose_args[@]}" up -d --no-build backend web
curl --fail --silent "${health_base}/ready" >/dev/null
printf '%s\n' "$tag" > deploy/current-release
echo "Rolled back containers to $tag; database migrations remain applied"
