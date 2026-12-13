#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
compose_env=/etc/event-booking/compose.env
[[ -r "$compose_env" ]] || { echo 'Missing Compose configuration' >&2; exit 1; }
[[ "$(stat -c '%u:%a' "$compose_env")" == '0:600' ]] || { echo 'Compose environment file must be root-owned mode 0600' >&2; exit 1; }
set -a
. "$compose_env"
set +a
: "${APP_DB_DATA_DIR:?APP_DB_DATA_DIR must be on the verified /data mount}"
: "${BACKUP_S3_BUCKET:=event-booking-db-backups-prashant207}"
mountpoint -q /data || { echo '/data is not mounted' >&2; exit 1; }
case "$(findmnt -n -o TARGET -T "$APP_DB_DATA_DIR")" in /data|/data/*) ;; *) echo 'Database path is not on /data' >&2; exit 1 ;; esac
compose=(docker compose --env-file "$compose_env" -f /opt/event-booking/current/compose.production.yml -f /opt/event-booking/current/compose.aws.yml)
backup_dir=/data/event-booking-backups
install -d -m 0700 "$backup_dir"
stamp=$(date -u +%Y%m%dT%H%M%SZ)
file="$backup_dir/nightly-${stamp}.dump"
"${compose[@]}" exec -T db pg_dump -Fc -U postgres -d event_booking > "$file"
test -s "$file"
"${compose[@]}" exec -T db pg_restore --list - < "$file" >/dev/null
aws s3 cp "$file" "s3://${BACKUP_S3_BUCKET}/backups/$(basename "$file")" --region ap-south-1
rm -f "$file"
echo "Validated database backup uploaded to s3://${BACKUP_S3_BUCKET}/backups/$(basename "$file")"
