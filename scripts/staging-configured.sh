#!/usr/bin/env bash
# Tells deploy-staging.yml whether a staging host exists to deploy to.
# No setting present: prints configured=false and succeeds, so the deploy skips.
# Some present, some missing: fails and names the missing ones.
set -euo pipefail

required_vars=(
  DATABASE_URL
  JWT_SECRET
  JWT_REFRESH_SECRET
  METRICS_TOKEN
  CORS_ORIGINS
  DEPLOY_HOST
  DEPLOY_USER
  DEPLOY_PATH
  DEPLOY_KNOWN_HOSTS
  HEALTHCHECK_URL
)

missing=()
for variable in "${required_vars[@]}"; do
  if [[ -z "${!variable:-}" ]]; then
    missing+=("$variable")
  fi
done

if [[ "${#missing[@]}" -eq "${#required_vars[@]}" ]]; then
  echo "configured=false"
  exit 0
fi

if [[ "${#missing[@]}" -gt 0 ]]; then
  echo "Staging is only partly configured. Missing GitHub environment secrets:" >&2
  printf -- '- %s\n' "${missing[@]}" >&2
  exit 1
fi

echo "configured=true"
