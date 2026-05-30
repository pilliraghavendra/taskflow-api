#!/bin/sh
set -e

echo "Waiting for MySQL..."
until nc -z "${DB_HOST:-mysql}" "${DB_PORT:-3306}"; do
  sleep 1
done
echo "MySQL is up"

if [ "$SKIP_DB_MIGRATE" != "true" ]; then
  echo "Running migrations..."
  npx sequelize-cli db:migrate
else
  echo "Skipping migrations (SKIP_DB_MIGRATE=true)"
fi

echo "Starting TaskFlow API..."
exec "$@"
