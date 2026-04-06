# Get Keycloak Token for API Testing
# This script retrieves a valid JWT token from Keycloak

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Keycloak Token Generator" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Keycloak configuration
$KEYCLOAK_URL = "http://localhost:8080"
$REALM = "chebka-realm"
$CLIENT_ID = "chebka-backend"
$USERNAME = Read-Host "Enter your username"
$PASSWORD = Read-Host "Enter your password" -AsSecureString

# Convert secure string to plain text
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($PASSWORD)
$PLAIN_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

Write-Host ""
Write-Host "Requesting token from Keycloak..." -ForegroundColor Cyan

# Request token
try {
    $response = Invoke-RestMethod -Uri "$KEYCLOAK_URL/realms/$REALM/protocol/openid-connect/token" -Method Post -Body @{
        client_id = $CLIENT_ID
        username = $USERNAME
        password = $PLAIN_PASSWORD
        grant_type = "password"
    } -ContentType "application/x-www-form-urlencoded"

    $TOKEN = $response.access_token

    Write-Host ""
    Write-Host "✓ Token retrieved successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your Token:" -ForegroundColor Yellow
    Write-Host $TOKEN -ForegroundColor White
    Write-Host ""
    
    # Copy to clipboard
    $TOKEN | Set-Clipboard
    Write-Host "✓ Token copied to clipboard!" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Example usage:" -ForegroundColor Cyan
    Write-Host "curl -H `"Authorization: Bearer $TOKEN`" http://localhost:3000/api/v1/recommendations/jobs" -ForegroundColor White
    Write-Host ""
    
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  Ready to test APIs!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green

} catch {
    Write-Host ""
    Write-Host "✗ Failed to retrieve token" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Make sure:" -ForegroundColor Yellow
    Write-Host "  1. Keycloak is running (docker-compose ps)" -ForegroundColor Yellow
    Write-Host "  2. Username and password are correct" -ForegroundColor Yellow
    Write-Host "  3. Realm and client ID are correct" -ForegroundColor Yellow
}

# Clear password from memory
$PLAIN_PASSWORD = $null
