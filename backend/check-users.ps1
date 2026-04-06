# Check if Keycloak users exist in PostgreSQL database

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  User Sync Checker" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Database connection
$env:PGPASSWORD = "Abde2006."

Write-Host "Checking users in database..." -ForegroundColor Yellow
Write-Host ""

# Get all users from database
$users = psql -U abde -d chebka_db -h localhost -p 5444 -t -c "SELECT id, username, email, global_role FROM users ORDER BY username;" 2>$null

if ($users) {
    Write-Host "Users in database:" -ForegroundColor Green
    Write-Host $users -ForegroundColor White
    Write-Host ""
    
    # Check for test users
    $testUsers = @("student_test", "recruiter_test", "admin_test")
    foreach ($testUser in $testUsers) {
        if ($users -match $testUser) {
            Write-Host "✓ $testUser exists in database" -ForegroundColor Green
        } else {
            Write-Host "✗ $testUser NOT FOUND in database" -ForegroundColor Red
            Write-Host "  You need to create this user in PostgreSQL!" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "✗ No users found or connection failed" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# Clear password
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
