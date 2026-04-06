# 🐳 Docker Environment Setup Guide

**For PFE Chebka Platform with Docker-based PostgreSQL, Keycloak, and Redis**

---

## 📋 Services Overview

| Service    | Container Name    | Port | Credentials                     |
| ---------- | ----------------- | ---- | ------------------------------- |
| PostgreSQL | `chebka_pgvector` | 5444 | User: `abde`, Pass: `Abde2006.` |
| Keycloak   | `chebka_keycloak` | 8080 | Admin: `admin/admin`            |
| Redis      | `chebka_redis`    | 6379 | No password                     |

**Database Name:** `chebka_db`

---

## 🚀 Quick Start

### 1. Start All Services

```bash
cd backend
docker-compose up -d
```

### 2. Check Services Are Running

```bash
docker-compose ps
```

Expected output:

```
NAME                STATUS         PORTS
chebka_pgvector     Up (healthy)   5432/tcp, 0.0.0.0:5444->5432/tcp
chebka_keycloak     Up             0.0.0.0:8080->8080/tcp
chebka_redis        Up             0.0.0.0:6379->6379/tcp
```

---

## 🗄️ Database Migrations

### Option 1: Using PowerShell Script (Recommended)

```powershell
cd backend
.\migrate.ps1
```

This script will:

- ✅ Check if PostgreSQL container is running
- ✅ Run migration 1 (performance indexes)
- ✅ Run migration 2 (new tables)
- ✅ Verify migrations
- ✅ Show results

### Option 2: Manual Commands

```powershell
# Set password (Windows)
$env:PGPASSWORD = "Abde2006."

# Run migrations
psql -U abde -d chebka_db -h localhost -p 5444 -f prisma/migrations/002_add_performance_indexes.sql
psql -U abde -d chebka_db -h localhost -p 5444 -f prisma/migrations/003_add_missing_tables.sql

# Clear password
Remove-Item Env:PGPASSWORD
```

### Option 3: Using Docker Exec

```bash
# Copy migration files to container
docker cp prisma/migrations/002_add_performance_indexes.sql chebka_pgvector:/tmp/
docker cp prisma/migrations/003_add_missing_tables.sql chebka_pgvector:/tmp/

# Execute migrations
docker exec -it chebka_pgvector psql -U abde -d chebka_db -f /tmp/002_add_performance_indexes.sql
docker exec -it chebka_pgvector psql -U abde -d chebka_db -f /tmp/003_add_missing_tables.sql
```

---

## 🔑 Get Keycloak Token

### Option 1: Using PowerShell Script

```powershell
cd backend
.\get-token.ps1
```

This will:

- Prompt for username/password
- Request token from Keycloak
- Copy token to clipboard
- Show example usage

### Option 2: Using curl/wget

```bash
# Windows PowerShell
$response = Invoke-RestMethod -Uri "http://localhost:8080/realms/chebka/protocol/openid-connect/token" -Method Post -Body @{
    client_id = "chebka-client"
    username = "YOUR_USERNAME"
    password = "YOUR_PASSWORD"
    grant_type = "password"
} -ContentType "application/x-www-form-urlencoded"

$TOKEN = $response.access_token
$TOKEN | Set-Clipboard
Write-Host "Token copied to clipboard!"

# Use token
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/recommendations/jobs
```

### Option 3: Via Keycloak Admin UI

1. Open: http://localhost:8080
2. Login with: `admin` / `admin`
3. Go to your realm → Clients → chebka-client
4. Use the "Evaluate" tab to generate tokens

---

## 🧪 Testing APIs

### 1. Get Recommendations

```powershell
# Get token first
.\get-token.ps1

# Use token (replace with your actual token)
$TOKEN = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIi..."

# Test recommendations endpoint
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/recommendations/jobs
```

### 2. Get Notifications

```powershell
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/notifications
```

### 3. Hybrid RAG Search

```powershell
$body = @{
    query = "What is my experience?"
    limit = 5
    useHybrid = $true
} | ConvertTo-Json

curl -X POST http://localhost:3000/api/v1/rag/query `
  -H "Authorization: Bearer $TOKEN" `
  -H "Content-Type: application/json" `
  -d $body
```

---

## 🔍 Database Management

### Connect to PostgreSQL

```bash
# Using psql
$env:PGPASSWORD = "Abde2006."
psql -U abde -d chebka_db -h localhost -p 5444

# Using Docker
docker exec -it chebka_pgvector psql -U abde -d chebka_db
```

### Useful Commands

```sql
-- List all tables
\dt

-- Check indexes
SELECT indexname, tablename FROM pg_indexes WHERE schemaname = 'public';

-- Check table sizes
SELECT
    table_name,
    pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) as size
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY pg_total_relation_size(quote_ident(table_name)) DESC;

-- Check notification preferences
SELECT * FROM notification_preferences;

-- Check recent notifications
SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10;
```

### Backup Database

```bash
# Backup
docker exec -it chebka_pgvector pg_dump -U abde chebka_db > backup_$(Get-Date -Format "yyyy-MM-dd").sql

# Restore
docker exec -i chebka_pgvector psql -U abde chebka_db < backup_2026-04-06.sql
```

---

## 🐛 Troubleshooting

### PostgreSQL Connection Issues

```bash
# Check if container is running
docker ps | grep chebka_pgvector

# View logs
docker logs chebka_pgvector

# Restart container
docker-compose restart db

# Check port is accessible
Test-NetConnection -ComputerName localhost -Port 5444
```

### Keycloak Issues

```bash
# Check Keycloak logs
docker logs chebka_keycloak

# Restart Keycloak
docker-compose restart keycloak

# Access admin console
# http://localhost:8080/admin
# Username: admin
# Password: admin
```

### Redis Issues

```bash
# Check Redis is running
docker exec -it chebka_redis redis-cli ping
# Should return: PONG

# View Redis logs
docker logs chebka_redis

# Clear all Redis data
docker exec -it chebka_redis redis-cli FLUSHALL
```

### Backend Can't Connect to Database

Check your `.env` file:

```env
DATABASE_URL=postgresql://abde:Abde2006.@localhost:5444/chebka_db
REDIS_URL=redis://localhost:6379
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=chebka
KEYCLOAK_CLIENT_ID=chebka-client
```

---

## 📊 Monitoring

### Check Container Resource Usage

```bash
docker stats
```

### View Service Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f db
docker-compose logs -f keycloak
docker-compose logs -f redis
```

### Database Health Check

```bash
# Check database size
docker exec -it chebka_pgvector psql -U abde -d chebka_db -c "SELECT pg_size_pretty(pg_database_size('chebka_db'));"

# Check active connections
docker exec -it chebka_pgvector psql -U abde -d chebka_db -c "SELECT count(*) FROM pg_stat_activity;"
```

---

## 🔄 Common Workflows

### Daily Development

```powershell
# 1. Start services
docker-compose up -d

# 2. Start backend
cd backend
npm run dev

# 3. Start frontend
cd ../frontend
npm run dev

# 4. Run migrations (if needed)
.\migrate.ps1
```

### Testing New Features

```powershell
# 1. Get fresh token
.\get-token.ps1

# 2. Test endpoint
$TOKEN = Get-Clipboard
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/recommendations/jobs | ConvertFrom-Json | ConvertTo-Json -Depth 10

# 3. Check database
docker exec -it chebka_pgvector psql -U abde -d chebka_db -c "SELECT * FROM recommendations ORDER BY created_at DESC LIMIT 5;"
```

### Reset Everything

```bash
# Stop all containers
docker-compose down

# Remove volumes (WARNING: deletes all data!)
docker-compose down -v

# Start fresh
docker-compose up -d

# Run migrations
.\migrate.ps1
```

---

## 🔐 Environment Variables

### Backend `.env` File

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://abde:Abde2006.@localhost:5444/chebka_db

# Redis
REDIS_URL=redis://localhost:6379

# Keycloak
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=chebka
KEYCLOAK_CLIENT_ID=chebka-client
KEYCLOAK_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----

# Python Service
PYTHON_SERVICE_URL=http://localhost:8000

# JWT
JWT_ALGORITHM=RS256
```

---

## 📚 Additional Resources

- **PostgreSQL Docs:** https://www.postgresql.org/docs/
- **Keycloak Docs:** https://www.keycloak.org/documentation
- **Redis Docs:** https://redis.io/docs/
- **Docker Docs:** https://docs.docker.com/

---

## ✅ Quick Reference

```powershell
# Start services
docker-compose up -d

# Run migrations
.\migrate.ps1

# Get token
.\get-token.ps1

# Test API
$TOKEN = Get-Clipboard
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/recommendations/jobs

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

**Need Help?** Check the main documentation files:

- `API_DOCUMENTATION.md` - API reference
- `INTEGRATION_GUIDE.md` - Integration steps
- `COMPLETE_SUMMARY.md` - Full project summary
