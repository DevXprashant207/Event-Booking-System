#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

if [[ $# -ne 4 ]]; then
  echo 'Usage: deploy-ec2.sh RELEASE_TAG BACKEND_IMAGE@DIGEST FRONTEND_IMAGE@DIGEST MIGRATION_IMAGE@DIGEST' >&2
  exit 2
fi
tag=$1
backend_image=$2
frontend_image=$3
migration_image=$4
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || { echo 'Invalid release tag' >&2; exit 2; }
for image in "$backend_image" "$frontend_image" "$migration_image"; do
  [[ "$image" =~ ^[0-9]{12}\.dkr\.ecr\.ap-south-1\.amazonaws\.com/event-booking/(backend|frontend|migration)@sha256:[a-f0-9]{64}$ ]] || {
    echo 'Expected an ap-south-1 ECR image pinned by digest' >&2; exit 2;
  }
done

root=/opt/event-booking
release_dir="$root/releases/$tag"
state="$root/deployed-release.env"
previous_state="$root/previous-release.env"
compose_env=/etc/event-booking/compose.env
[[ -d "$release_dir" && -f "$release_dir/compose.production.yml" && -f "$release_dir/compose.aws.yml" ]] || { echo 'Release bundle is incomplete' >&2; exit 1; }
[[ ! -e "$root/current" || -L "$root/current" ]] || { echo 'Refusing to replace a non-symlink current path' >&2; exit 1; }
[[ -r "$compose_env" ]] || { echo 'Missing protected /etc/event-booking/compose.env' >&2; exit 1; }
[[ "$(stat -c '%u:%a' "$compose_env")" == '0:600' ]] || { echo 'Compose environment file must be root-owned mode 0600' >&2; exit 1; }
set -a
# This root-owned file contains only Compose paths and port settings, not application secrets.
. "$compose_env"
set +a
: "${APP_ENV_FILE:?APP_ENV_FILE is required}"
: "${APP_DB_DATA_DIR:?APP_DB_DATA_DIR must point to the verified persistent database directory}"
: "${APP_DB_PASSWORD_FILE:?APP_DB_PASSWORD_FILE is required}"
: "${APP_TLS_DIR:?APP_TLS_DIR is required}"
: "${APP_ACME_DIR:?APP_ACME_DIR is required}"
: "${BACKUP_S3_BUCKET:=event-booking-db-backups-prashant207}"
[[ -r "$APP_ENV_FILE" && -r "$APP_DB_PASSWORD_FILE" ]] || { echo 'Application env or database password file is unreadable' >&2; exit 1; }
[[ "$(stat -c '%u:%a' "$APP_ENV_FILE")" == '0:600' && "$(stat -c '%u:%a' "$APP_DB_PASSWORD_FILE")" == '0:600' ]] || { echo 'Application env and database password files must be root-owned mode 0600' >&2; exit 1; }
[[ -d "$APP_DB_DATA_DIR" ]] || { echo 'Database directory must already exist; verify it on the mounted EBS volume before deployment' >&2; exit 1; }
mountpoint -q /data || { echo '/data is not a mounted filesystem; refusing deployment' >&2; exit 1; }
case "$(findmnt -n -o TARGET -T "$APP_DB_DATA_DIR")" in /data|/data/*) ;; *) echo 'Database path is not on /data' >&2; exit 1 ;; esac
[[ -r "$APP_TLS_DIR/fullchain.pem" && -r "$APP_TLS_DIR/privkey.pem" ]] || { echo 'TLS certificate files are missing' >&2; exit 1; }
[[ "$(stat -c '%u:%a' "$APP_TLS_DIR/privkey.pem")" == '0:600' ]] || { echo 'TLS private key must be root-owned mode 0600' >&2; exit 1; }

compose=(docker compose --project-name event-booking --env-file "$compose_env" -f "$release_dir/compose.production.yml" -f "$release_dir/compose.aws.yml")
# Release directories previously supplied Compose's implicit project name. Remove
# those old project containers and networks before reusing the persistent PGDATA
# bind mount. `down` deliberately omits --volumes so the EBS database is retained.
for stale_dir in "$root"/releases/*; do
  [[ -d "$stale_dir" && "$stale_dir" != "$release_dir" ]] || continue
  [[ -f "$stale_dir/compose.production.yml" && -f "$stale_dir/compose.aws.yml" ]] || continue
  stale_tag=${stale_dir##*/}
  [[ "$stale_tag" =~ ^[A-Za-z0-9._-]+$ ]] || continue
  docker compose --project-name "$stale_tag" --env-file "$compose_env" \
    -f "$stale_dir/compose.production.yml" -f "$stale_dir/compose.aws.yml" \
    down --remove-orphans
done
export APP_ENV_FILE APP_DB_DATA_DIR APP_DB_PASSWORD_FILE APP_TLS_DIR APP_ACME_DIR
export BACKEND_IMAGE="$backend_image" FRONTEND_IMAGE="$frontend_image" MIGRATION_IMAGE="$migration_image"
export APP_HTTP_PORT="${APP_HTTP_PORT:-80}" APP_HTTPS_PORT="${APP_HTTPS_PORT:-443}"
registry="${backend_image%%/*}"
docker_config="$(mktemp -d /run/event-booking-docker.XXXXXX)"
export DOCKER_CONFIG="$docker_config"
cleanup() { docker logout "$registry" >/dev/null 2>&1 || true; rm -rf "$docker_config"; }
trap cleanup EXIT
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin "$registry" >/dev/null
docker pull "$backend_image"
docker pull "$frontend_image"
docker pull "$migration_image"

# Start/check the database first and archive it to S3 before any schema change.
"${compose[@]}" up -d --wait db
backup_dir=/data/event-booking-backups
install -d -m 0700 "$backup_dir"
backup_file="$backup_dir/${tag}-$(date -u +%Y%m%dT%H%M%SZ).dump"
"${compose[@]}" exec -T db pg_dump -Fc -U postgres -d event_booking > "$backup_file"
test -s "$backup_file"
"${compose[@]}" exec -T db pg_restore --list < "$backup_file" >/dev/null
backup_key="backups/$(basename "$backup_file")"
aws s3 cp "$backup_file" "s3://${BACKUP_S3_BUCKET}/${backup_key}" --region ap-south-1
rm -f "$backup_file"
echo "Database backup uploaded: s3://${BACKUP_S3_BUCKET}/${backup_key}"

"${compose[@]}" --profile migrate run --rm migrate
old_backend="" old_frontend="" old_migration=""
if [[ -r "$state" ]]; then
  # This file is generated below and contains only image digests and release ID.
  old_backend=$(sed -n 's/^BACKEND_IMAGE=//p' "$state")
  old_frontend=$(sed -n 's/^FRONTEND_IMAGE=//p' "$state")
  old_migration=$(sed -n 's/^MIGRATION_IMAGE=//p' "$state")
  cp "$state" "$previous_state"
fi
rollback_app() {
  rc=$?
  trap - ERR
  echo "Release $tag failed after migrations; database schema is unchanged by rollback and may be newer" >&2
  if [[ -n "$old_backend" && -n "$old_frontend" ]]; then
    export BACKEND_IMAGE="$old_backend" FRONTEND_IMAGE="$old_frontend"
    [[ -n "$old_migration" ]] && export MIGRATION_IMAGE="$old_migration"
    "${compose[@]}" up -d --no-build backend web || true
  fi
  return "$rc"
}
trap rollback_app ERR
"${compose[@]}" up -d --no-build backend web
health_url="https://127.0.0.1:${APP_HTTPS_PORT}/ready"
for attempt in $(seq 1 30); do
  if curl --insecure --fail --silent "https://127.0.0.1:${APP_HTTPS_PORT}/nginx-health" >/dev/null && \
     curl --insecure --fail --silent "$health_url" >/dev/null; then
    break
  fi
  sleep 2
done
curl --insecure --fail --silent "$health_url" >/dev/null
tmp_state=$(mktemp "$root/.deployed-release.XXXXXX")
printf 'RELEASE_TAG=%s\nBACKEND_IMAGE=%s\nFRONTEND_IMAGE=%s\nMIGRATION_IMAGE=%s\n' \
  "$tag" "$backend_image" "$frontend_image" "$migration_image" > "$tmp_state"
chmod 0600 "$tmp_state"
mv "$tmp_state" "$state"
ln -sfn "$release_dir" "$root/current"
trap - ERR
echo "Release $tag is healthy and recorded"
