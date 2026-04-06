# Database Migration Script for Docker Environment
# Run this from the backend directory

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PFE Chebka - Database Migration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Database connection details
$DB_USER = "abde"
$DB_NAME = "chebka_db"
$DB_PORT = "5444"
$env:PGPASSWORD = "Abde2006."

Write-Host "Database: $DB_NAME" -ForegroundColor Yellow
Write-Host "User: $DB_USER" -ForegroundColor Yellow
Write-Host "Port: $DB_PORT" -ForegroundColor Yellow
Write-Host ""

# Check if Docker containers are running
Write-Host "Checking Docker containers..." -ForegroundColor Cyan
$containers = docker ps --format "{{.Names}}"
if ($containers -notcontains "chebka_pgvector") {
    Write-Host "ERROR: PostgreSQL container is not running!" -ForegroundColor Red
    Write-Host "Start it with: docker-compose up -d db" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ PostgreSQL container is running" -ForegroundColor Green
Write-Host ""

# Run migration 1: Performance Indexes
Write-Host "Running Migration 1: Performance Indexes..." -ForegroundColor Cyan
psql -U $DB_USER -d $DB_NAME -h localhost -p $DB_PORT -f prisma/migrations/002_add_performance_indexes.sql
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Migration 1 completed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Migration 1 failed" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Run migration 2: Missing Tables
Write-Host "Running Migration 2: Missing Tables..." -ForegroundColor Cyan
psql -U $DB_USER -d $DB_NAME -h localhost -p $DB_PORT -f prisma/migrations/003_add_missing_tables.sql
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Migration 2 completed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Migration 2 failed" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Verify migrations
Write-Host "Verifying migrations..." -ForegroundColor Cyan
psql -U $DB_USER -d $DB_NAME -h localhost -p $DB_PORT -c "SELECT COUNT(*) as index_count FROM pg_indexes WHERE schemaname = 'public';"
psql -U $DB_USER -d $DB_NAME -h localhost -p $DB_PORT -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✓ All migrations completed!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Clear password from environment
Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
