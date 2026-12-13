#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 || ! "$1" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "Usage: APP_ENV_FILE=/absolute/path RELEASE_TAG=<tag> $0 <tag>" >&2
  exit 2
fi
: "${APP_ENV_FILE:?Set APP_ENV_FILE to the production environment file}"

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_dir"
tag="$1"
previous=""
[[ ! -f deploy/current-release ]] || previous="$(cat deploy/current-release)"
export BACKEND_IMAGE="event-booking-backend:$tag"
export FRONTEND_IMAGE="event-booking-web:$tag"
export MIGRATION_IMAGE="event-booking-migrate:$tag"
image_registry="${IMAGE_REGISTRY:-}"
export BACKEND_IMAGE="${image_registry}${BACKEND_IMAGE}"
export FRONTEND_IMAGE="${image_registry}${FRONTEND_IMAGE}"
export MIGRATION_IMAGE="${image_registry}${MIGRATION_IMAGE}"
compose_args=(-f compose.production.yml)
if [[ -n "${COMPOSE_OVERRIDE:-}" ]]; then compose_args+=(-f "$COMPOSE_OVERRIDE"); fi
health_base="${APP_HEALTH_BASE_URL:-http://127.0.0.1:${APP_HTTP_PORT:-80}}"

# Migrations must be backward-compatible because database changes are not reversed by image rollback.
docker compose "${compose_args[@]}" --profile migrate run --rm migrate

rollback_on_failure() {
  echo "Release $tag failed health checks; restoring previous containers" >&2
  if [[ -n "$previous" ]]; then
    export BACKEND_IMAGE="${image_registry}event-booking-backend:$previous"
    export FRONTEND_IMAGE="${image_registry}event-booking-web:$previous"
    docker compose "${compose_args[@]}" up -d --no-build backend web
  else
    docker compose "${compose_args[@]}" stop backend web
  fi
}
trap rollback_on_failure ERR
docker compose "${compose_args[@]}" up -d --no-build backend web
for attempt in {1..30}; do
  if curl --fail --silent "${health_base}/nginx-health" >/dev/null && \
     curl --fail --silent "${health_base}/ready" >/dev/null; then
    trap - ERR
    if [[ -n "$previous" ]]; then printf '%s\n' "$previous" > deploy/previous-release; fi
    printf '%s\n' "$tag" > deploy/current-release
    echo "Release $tag healthy"
    exit 0
  fi
  sleep 2
done
false
