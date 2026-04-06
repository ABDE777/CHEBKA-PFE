# Find and stop the process using port 3000

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Port 3000 Conflict Resolver" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Find process using port 3000
Write-Host "Searching for process using port 3000..." -ForegroundColor Yellow
$processInfo = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -First 1

if ($processInfo) {
    $processId = $processInfo.OwningProcess
    $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
    
    Write-Host ""
    Write-Host "Found process:" -ForegroundColor Yellow
    Write-Host "  PID: $processId" -ForegroundColor White
    Write-Host "  Name: $($process.ProcessName)" -ForegroundColor White
    Write-Host "  Path: $($process.Path)" -ForegroundColor White
    Write-Host ""
    
    # Ask user what to do
    Write-Host "What would you like to do?" -ForegroundColor Cyan
    Write-Host "1. Kill the process (recommended)" -ForegroundColor White
    Write-Host "2. Show process details only" -ForegroundColor White
    Write-Host "3. Cancel" -ForegroundColor White
    Write-Host ""
    
    $choice = Read-Host "Enter choice (1-3)"
    
    switch ($choice) {
        "1" {
            Write-Host ""
            Write-Host "Killing process $processId..." -ForegroundColor Yellow
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 1
            
            # Verify it's killed
            $stillRunning = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
            if (-not $stillRunning) {
                Write-Host "✓ Process killed successfully!" -ForegroundColor Green
                Write-Host ""
                Write-Host "You can now start your backend server:" -ForegroundColor Cyan
                Write-Host "  npm run dev" -ForegroundColor White
            } else {
                Write-Host "✗ Failed to kill process. Try running as Administrator." -ForegroundColor Red
            }
        }
        "2" {
            Write-Host ""
            $process | Format-List *
        }
        "3" {
            Write-Host "Cancelled." -ForegroundColor Yellow
        }
        default {
            Write-Host "Invalid choice." -ForegroundColor Red
        }
    }
} else {
    Write-Host "✓ No process is using port 3000" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can safely start your backend server:" -ForegroundColor Cyan
    Write-Host "  npm run dev" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
