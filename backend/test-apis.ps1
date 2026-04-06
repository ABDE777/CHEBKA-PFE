# Test All New API Endpoints
# Make sure you have a valid token in clipboard first: .\get-token.ps1

$TOKEN = Get-Clipboard

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing API Endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Job Recommendations
Write-Host "1. Testing Job Recommendations..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/v1/recommendations/jobs?limit=5" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✓ Profile Score: $($data.profileScore)" -ForegroundColor Green
    Write-Host "✓ Total Matches: $($data.totalMatches)" -ForegroundColor Green
    Write-Host "✓ Recommendations: $($data.recommendations.Count)" -ForegroundColor Green
    Write-Host "" 
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 2: Get Notifications
Write-Host "2. Testing Notifications..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/v1/notifications?page=1&limit=5" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "✓ Notifications: $($data.notifications.Count)" -ForegroundColor Green
    Write-Host "" 
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "  (Notifications route may not be implemented yet)" -ForegroundColor Yellow
    Write-Host ""
}

# Test 3: Profile Completeness
Write-Host "3. Testing Profile Completeness..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/v1/profiles/completeness" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    if ($data.data) {
        Write-Host "✓ Overall Score: $($data.data.overall)" -ForegroundColor Green
    }
    Write-Host ""
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Test 4: Get Projects
Write-Host "4. Testing Projects List..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/v1/projects" -Headers @{
        "Authorization" = "Bearer $TOKEN"
    } -ErrorAction Stop
    
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Check the results above. If you see green checkmarks (✓), the APIs are working!" -ForegroundColor Yellow
Write-Host ""
