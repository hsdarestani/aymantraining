#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required for schema preflight}"
output="${MIGRATION_SQL_OUTPUT:-/tmp/bedifferent-schema-diff.sql}"

npx prisma migrate diff \
  --from-url "$DATABASE_URL" \
  --to-schema-datamodel prisma/schema.prisma \
  --script >"$output"

if grep -Eiq '(^|[[:space:];])(DROP[[:space:]]+(TABLE|COLUMN|TYPE)|TRUNCATE|DELETE[[:space:]]+FROM)' "$output"; then
  echo "BLOCKED: destructive schema operation found in generated diff" >&2
  exit 1
fi

echo "SAFE_SCHEMA_DIFF $output"
