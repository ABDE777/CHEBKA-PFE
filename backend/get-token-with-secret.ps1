# Get Keycloak Token - Using Client Secret
# Make sure to update the CLIENT_SECRET below

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Get Token (With Client Secret)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$KEYCLOAK_URL = "http://localhost:8080"
$REALM = "chebka-realm"
$CLIENT_ID = "chebka-backend"

# TODO: Replace with your actual client secret from Keycloak
# Get it from: Keycloak Admin → chebka-realm → Clients → chebka-backend → Credentials tab
$CLIENT_SECRET = "chebka-secret-key-123"

if ($CLIENT_SECRET -eq "REPLACE_WITH_YOUR_CLIENT_SECRET") {
    Write-Host "⚠️  You need to update the CLIENT_SECRET in this script!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Steps:" -ForegroundColor Cyan
    Write-Host "1. Go to: http://localhost:8080/admin" -ForegroundColor White
    Write-Host "2. Select realm: chebka-realm" -ForegroundColor White
    Write-Host "3. Go to Clients → chebka-backend" -ForegroundColor White
    Write-Host "4. Go to Credentials tab" -ForegroundColor White
    Write-Host "5. Copy the Client secret" -ForegroundColor White
    Write-Host "6. Update line 16 in this file" -ForegroundColor White
    Write-Host ""
    $CLIENT_SECRET = Read-Host "Or paste your client secret now"
}

Write-Host ""
Write-Host "Getting token for student_test..." -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod -Uri "$KEYCLOAK_URL/realms/$REALM/protocol/openid-connect/token" -Method Post -Body @{
        client_id = $CLIENT_ID
        client_secret = $CLIENT_SECRET
        username = "student_test"
        password = "password123"
        grant_type = "password"
    } -ContentType "application/x-www-form-urlencoded"

    $TOKEN = $response.access_token
    $TOKEN | Set-Clipboard

    Write-Host ""
    Write-Host "✓ Success! Token copied to clipboard!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Token expires in: $($response.expires_in) seconds" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  .\test-apis.ps1" -ForegroundColor White
    Write-Host ""

} catch {
    Write-Host ""
    Write-Host "✗ Failed to get token" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Check:" -ForegroundColor Yellow
    Write-Host "  1. Client secret is correct" -ForegroundColor White
    Write-Host "  2. User 'student_test' exists" -ForegroundColor White
    Write-Host "  3. Direct access grants is ON" -ForegroundColor White
}
