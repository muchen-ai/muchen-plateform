#!/usr/bin/env bash
set -euo pipefail

minimum_available_mb="${MINIMUM_AVAILABLE_MB:-3072}"
available_mb="$(df -Pm / | awk 'NR == 2 { print $4 }')"

command -v docker >/dev/null 2>&1 || { echo 'ERROR: docker is not installed'; exit 1; }
docker compose version >/dev/null 2>&1 || { echo 'ERROR: docker compose is unavailable'; exit 1; }

if (( available_mb < minimum_available_mb )); then
  echo "ERROR: only ${available_mb}MB disk space is available; ${minimum_available_mb}MB is required"
  exit 1
fi

for port in "${ADMIN_PORT:-18400}" "${MOBILE_PORT:-18401}"; do
  if ss -lnt "sport = :${port}" | tail -n +2 | grep -q .; then
    echo "ERROR: port ${port} is already in use"
    exit 1
  fi
done

echo "OK: preflight passed with ${available_mb}MB available"
