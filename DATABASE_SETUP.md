# Database Setup Guide

## Problem
The login is failing because PostgreSQL database is not running or not configured.

## Solution: Set Up PostgreSQL

### Option 1: Install PostgreSQL (Recommended)

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Download and install PostgreSQL for Windows
   - During installation, remember the password you set for the `postgres` user

2. **Start PostgreSQL Service:**
   - Open Services (Win + R, type `services.msc`)
   - Find "postgresql-x64-XX" service
   - Right-click → Start (if not running)

3. **Create Database:**
   - Open pgAdmin (comes with PostgreSQL) or use command line:
   ```sql
   CREATE DATABASE campus_cafeteria;
   ```

4. **Create `.env` file:**
   - Copy `backend/.env.example` to `backend/.env`
   - Update with your PostgreSQL password:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=campus_cafeteria
   DB_USER=postgres
   DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE
   ```

5. **Restart Backend Server:**
   - The backend will automatically create tables and default admin user

### Option 2: Use Command Line (if PostgreSQL is installed)

1. **Open Command Prompt as Administrator**

2. **Start PostgreSQL service:**
   ```powershell
   net start postgresql-x64-XX
   ```
   (Replace XX with your PostgreSQL version number)

3. **Connect to PostgreSQL:**
   ```bash
   psql -U postgres
   ```

4. **Create database:**
   ```sql
   CREATE DATABASE campus_cafeteria;
   \q
   ```

5. **Create `.env` file** (same as Option 1, step 4)

### Quick Test

After setup, test the connection:
```powershell
curl http://localhost:5000/api/test-db
```

You should see: `{"success":true,"message":"Database connected",...}`

## Default Admin Credentials (Auto-created)

After database setup, the backend automatically creates:
- **Email:** `admin@campus.com`
- **Password:** `admin123`

## Troubleshooting

### Error: "ECONNREFUSED"
- PostgreSQL service is not running
- Start the service from Windows Services

### Error: "password authentication failed"
- Check your `.env` file has the correct password
- Default user is `postgres`

### Error: "database does not exist"
- Run: `CREATE DATABASE campus_cafeteria;` in PostgreSQL

### Can't find PostgreSQL
- Make sure PostgreSQL is installed
- Check if it's in your PATH
- Try reinstalling PostgreSQL

