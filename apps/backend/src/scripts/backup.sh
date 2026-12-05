#!/bin/bash
# Backup script for PostgreSQL
# Requires POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, and SQL_HOST environment variables

set -e

BACKUP_DIR="/app/backups"
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql.gz"

echo "Starting database backup to $BACKUP_FILE..."

# PGPASSWORD allows pg_dump to authenticate without a prompt
PGPASSWORD=$SQL_ADMIN_PASSWORD pg_dump -h "$SQL_HOST" -U "$SQL_ADMIN_USER" -d "$SQL_DB_NAME" -F p | gzip > "$BACKUP_FILE"

echo "Backup created successfully."

# Remove backups older than 7 days
find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +7 -exec rm {} \;
echo "Old backups cleaned up."
