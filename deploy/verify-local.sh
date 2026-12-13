#!/usr/bin/env bash
set -euo pipefail

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
state_dir="${VERIFY_STATE_DIR:-/private/tmp/event-booking-phase2}"
project="event-booking-phase2"
action="${1:-}"

if [[ "$action" != start && "$action" != stop && "$action" != status && "$action" != smoke ]]; then
  echo "Usage: $0 start|smoke|status|stop" >&2
  exit 2
fi

cd "$repo_dir"
if [[ "$action" == start ]]; then
  mkdir -p "$state_dir"
  chmod 700 "$state_dir"
  if [[ ! -f "$state_dir/local.env" ]]; then
    db_password="$(openssl rand -hex 24)"
    jwt_secret="$(openssl rand -hex 48)"
    admin_password="$(openssl rand -hex 18)"
    printf '%s\n' "$db_password" > "$state_dir/db-password"
    cat > "$state_dir/local.env" <<EOF
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://postgres:${db_password}@db:5432/event_booking_verify?schema=public
JWT_SECRET=${jwt_secret}
JWT_EXPIRES_IN=1h
BCRYPT_SALT_ROUNDS=10
FRONTEND_URL=https://localhost:8443
GOOGLE_CLIENT_ID=local-verification-only
GOOGLE_CLIENT_SECRET=local-verification-only
GOOGLE_CALLBACK_URL=https://localhost:8443/api/auth/google/callback
ADMIN_NAME=Local Verification Admin
ADMIN_EMAIL=phase2-admin@example.invalid
ADMIN_PASSWORD=${admin_password}
EOF
    chmod 600 "$state_dir/local.env" "$state_dir/db-password"
  fi
  if [[ ! -f "$state_dir/cert.pem" || ! -f "$state_dir/key.pem" ]]; then
    openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj /CN=localhost \
      -addext 'subjectAltName=DNS:localhost' \
      -keyout "$state_dir/key.pem" -out "$state_dir/cert.pem" >/dev/null 2>&1
    chmod 600 "$state_dir/key.pem" "$state_dir/cert.pem"
  fi
fi

[[ -f "$state_dir/local.env" && -f "$state_dir/db-password" ]] || { echo 'Run start first' >&2; exit 1; }
export APP_ENV_FILE="$state_dir/local.env"
export VERIFY_DB_PASSWORD="$(cat "$state_dir/db-password")"
export VERIFY_TLS_CERT="$state_dir/cert.pem"
export VERIFY_TLS_KEY="$state_dir/key.pem"
export APP_HTTP_PORT=127.0.0.1:18080
export BACKEND_IMAGE=event-booking-backend:phase2
export FRONTEND_IMAGE=event-booking-web:phase2
export MIGRATION_IMAGE=event-booking-migrate:phase2
compose=(docker compose -p "$project" -f compose.production.yml -f deploy/compose.verify.yml)

case "$action" in
  start)
    docker build --target runtime -t "$BACKEND_IMAGE" ./Backend
    docker build --target migrate -t "$MIGRATION_IMAGE" ./Backend
    docker build --target runtime --build-arg VITE_API_BASE_URL= -t "$FRONTEND_IMAGE" ./frontend
    "${compose[@]}" up -d db
    "${compose[@]}" --profile migrate run --rm migrate
    "${compose[@]}" --profile migrate run --rm migrate npm run prisma:seed
    "${compose[@]}" up -d --wait backend web tls
    "${compose[@]}" ps
    ;;
  stop)
    "${compose[@]}" down
    ;;
  status)
    "${compose[@]}" ps
    ;;
  smoke)
    export VERIFY_ADMIN_EMAIL="$(sed -n 's/^ADMIN_EMAIL=//p' "$APP_ENV_FILE")"
    export VERIFY_ADMIN_PASSWORD="$(sed -n 's/^ADMIN_PASSWORD=//p' "$APP_ENV_FILE")"
    python3 deploy/smoke.verify.py
    ;;
esac
