# 🚀 Quick Commands - Docker Environment

## Start Services

```powershell
cd backend
docker-compose up -d
```

## Run Migrations

```powershell
.\migrate.ps1
```

## Get Authentication Token

```powershell
.\get-token.ps1
# Token will be copied to clipboard automatically
```

## Test API Endpoints

```powershell
# Get token
.\get-token.ps1
$TOKEN = Get-Clipboard

# Test recommendations
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/recommendations/jobs

# Test notifications
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/v1/notifications

# Test RAG search
$body = @{ query = "My experience"; limit = 5; useHybrid = $true } | ConvertTo-Json
curl -X POST http://localhost:3000/api/v1/rag/query -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d $body
```

## Database Access

```powershell
# Connect to PostgreSQL
$env:PGPASSWORD = "Abde2006."
psql -U abde -d chebka_db -h localhost -p 5444

# Or via Docker
docker exec -it chebka_pgvector psql -U abde -d chebka_db
```

## View Logs

```powershell
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f db
docker-compose logs -f keycloak
```

## Stop Services

```powershell
docker-compose down
```

---

## Connection Details

| Service    | Host      | Port | User  | Password  |
| ---------- | --------- | ---- | ----- | --------- |
| PostgreSQL | localhost | 5444 | abde  | Abde2006. |
| Keycloak   | localhost | 8080 | admin | admin     |
| Redis      | localhost | 6379 | -     | -         |

**Database:** `chebka_db`

---

## Troubleshooting

```powershell
# Check if containers are running
docker-compose ps

# Restart a service
docker-compose restart db

# View container logs
docker logs chebka_pgvector

# Reset everything (WARNING: deletes data!)
docker-compose down -v
docker-compose up -d
.\migrate.ps1
```
