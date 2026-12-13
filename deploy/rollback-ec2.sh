#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
root=/opt/event-booking
state="$root/previous-release.env"
compose_env=/etc/event-booking/compose.env
[[ -r "$state" && -r "$compose_env" ]] || { echo 'No saved previous release or Compose configuration' >&2; exit 1; }
[[ "$(stat -c '%u:%a' "$compose_env")" == '0:600' && "$(stat -c '%u:%a' "$state")" == '0:600' ]] || { echo 'Compose and release state files must be root-owned mode 0600' >&2; exit 1; }
set -a
. "$compose_env"
set +a
set -a
. "$state"
set +a
: "${BACKEND_IMAGE:?Missing previous backend image}"
: "${FRONTEND_IMAGE:?Missing previous frontend image}"
: "${MIGRATION_IMAGE:?Missing previous migration image}"
release_dir="$root/releases/$RELEASE_TAG"
compose=(docker compose --env-file "$compose_env" -f "$release_dir/compose.production.yml" -f "$release_dir/compose.aws.yml")
export APP_ENV_FILE APP_DB_DATA_DIR APP_DB_PASSWORD_FILE APP_TLS_DIR APP_ACME_DIR
export APP_HTTP_PORT="${APP_HTTP_PORT:-80}" APP_HTTPS_PORT="${APP_HTTPS_PORT:-443}"
"${compose[@]}" up -d --no-build backend web
for attempt in $(seq 1 30); do
  if curl --insecure --fail --silent "https://127.0.0.1:${APP_HTTPS_PORT}/ready" >/dev/null; then
    if [[ -r "$root/deployed-release.env" ]]; then
      cp "$root/deployed-release.env" "$root/.previous-release.env.tmp"
      mv "$root/.previous-release.env.tmp" "$root/previous-release.env"
    fi
    cp "$state" "$root/.deployed-release.env.tmp"
    chmod 0600 "$root/.deployed-release.env.tmp"
    mv "$root/.deployed-release.env.tmp" "$root/deployed-release.env"
    ln -sfn "$release_dir" "$root/current"
    echo "Application containers rolled back to $RELEASE_TAG. Database migrations were not reversed."
    exit 0
  fi
  sleep 2
done
echo 'Rollback containers did not become ready' >&2
exit 1
