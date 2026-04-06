# Get token and test APIs in one script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Get Token & Test APIs" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get fresh token
Write-Host "Getting fresh token..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/realms/chebka-realm/protocol/openid-connect/token" -Method Post -Body @{
        client_id = "chebka-backend"
        client_secret = "chebka-secret-key-123"
        username = "student_test"
        password = "password123"
        grant_type = "password"
    } -ContentType "application/x-www-form-urlencoded" -ErrorAction Stop

    $TOKEN = $response.access_token
    
    Write-Host "✓ Token obtained (expires in $($response.expires_in)s)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Failed to get token: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test APIs
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing API Endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Job Recommendations
Write-Host "1. Testing Job Recommendations..." -ForegroundColor Yellow
try {
    $result = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/recommendations/jobs?limit=5" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    Write-Host "✓ Status: 200" -ForegroundColor Green
    Write-Host "✓ Profile Score: $($result.profileScore)" -ForegroundColor Green
    Write-Host "✓ Total Matches: $($result.totalMatches)" -ForegroundColor Green
    Write-Host "✓ Recommendations: $($result.recommendations.Count)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 2: Notifications
Write-Host "2. Testing Notifications..." -ForegroundColor Yellow
try {
    $result = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/notifications?page=1&limit=5" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    Write-Host "✓ Status: 200" -ForegroundColor Green
    Write-Host "✓ Notifications: $($result.notifications.Count)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 3: Projects
Write-Host "3. Testing Projects..." -ForegroundColor Yellow
try {
    $result = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/projects" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    Write-Host "✓ Status: 200" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
