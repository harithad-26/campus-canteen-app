# Database Setup Script for Campus Cafeteria App
# This script helps you set up PostgreSQL for the application

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Campus Cafeteria - Database Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "Checking for PostgreSQL..." -ForegroundColor Yellow
$pgService = Get-Service | Where-Object {$_.Name -like "*postgres*"}
$psqlExists = Get-Command psql -ErrorAction SilentlyContinue

if (-not $pgService -and -not $psqlExists) {
    Write-Host "✗ PostgreSQL is NOT installed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install PostgreSQL:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor White
    Write-Host "2. Run the installer" -ForegroundColor White
    Write-Host "3. Remember the password you set for 'postgres' user" -ForegroundColor White
    Write-Host "4. Run this script again after installation" -ForegroundColor White
    Write-Host ""
    Write-Host "Press any key to open download page..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    Start-Process "https://www.postgresql.org/download/windows/"
    exit
}

Write-Host "✓ PostgreSQL found!" -ForegroundColor Green
Write-Host ""

# Check if service is running
Write-Host "Checking PostgreSQL service..." -ForegroundColor Yellow
$service = Get-Service | Where-Object {$_.Name -like "*postgres*"} | Select-Object -First 1

if ($service) {
    if ($service.Status -eq 'Running') {
        Write-Host "✓ PostgreSQL service is running" -ForegroundColor Green
    } else {
        Write-Host "✗ PostgreSQL service is stopped" -ForegroundColor Red
        Write-Host "Starting PostgreSQL service..." -ForegroundColor Yellow
        try {
            Start-Service -Name $service.Name
            Write-Host "✓ Service started!" -ForegroundColor Green
        } catch {
            Write-Host "✗ Failed to start service. Please start it manually from Services (services.msc)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "⚠ Could not find PostgreSQL service. It may be installed but service name is different." -ForegroundColor Yellow
}

Write-Host ""

# Check database connection
Write-Host "Testing database connection..." -ForegroundColor Yellow
$testConnection = Test-NetConnection -ComputerName localhost -Port 5432 -InformationLevel Quiet -WarningAction SilentlyContinue

if ($testConnection) {
    Write-Host "✓ Port 5432 is accessible" -ForegroundColor Green
} else {
    Write-Host "✗ Port 5432 is NOT accessible" -ForegroundColor Red
    Write-Host "  PostgreSQL may not be running or configured correctly" -ForegroundColor Yellow
}

Write-Host ""

# Create .env file
Write-Host "Creating .env file..." -ForegroundColor Yellow
$envPath = "backend\.env"

if (Test-Path $envPath) {
    Write-Host "⚠ .env file already exists" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne 'y') {
        Write-Host "Skipping .env file creation" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Current .env contents:" -ForegroundColor Cyan
        Get-Content $envPath
        exit
    }
}

$dbPassword = Read-Host "Enter PostgreSQL password for 'postgres' user" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword)
)

$envContent = @"
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_cafeteria
DB_USER=postgres
DB_PASSWORD=$dbPasswordPlain

PORT=5000
SESSION_SECRET=secret-key-change-in-production
"@

try {
    Set-Content -Path $envPath -Value $envContent -Force
    Write-Host "✓ .env file created successfully!" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to create .env file: $_" -ForegroundColor Red
}

Write-Host ""

# Instructions for creating database
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Create the database by running this in PostgreSQL:" -ForegroundColor Yellow
Write-Host "   psql -U postgres" -ForegroundColor White
Write-Host "   CREATE DATABASE campus_cafeteria;" -ForegroundColor White
Write-Host "   \q" -ForegroundColor White
Write-Host ""
Write-Host "   OR use pgAdmin (GUI tool that comes with PostgreSQL)" -ForegroundColor White
Write-Host ""
Write-Host "2. Restart the backend server:" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "3. The backend will automatically:" -ForegroundColor Yellow
Write-Host "   - Create all required tables" -ForegroundColor White
Write-Host "   - Create admin user (admin@campus.com / admin123)" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

