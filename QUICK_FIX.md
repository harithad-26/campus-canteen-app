# QUICK FIX - Get Login Working in 5 Minutes

## The Problem
PostgreSQL database is not installed/running, so login fails.

## Quick Solution (Choose One)

### Option 1: Install PostgreSQL (5 minutes)
1. Download: https://www.postgresql.org/download/windows/
2. Install (remember the password you set)
3. Create file: `backend\.env` with this content:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_cafeteria
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD_HERE
```
4. Create database: Open pgAdmin → Right-click Databases → Create → Name: `campus_cafeteria`
5. Restart backend server

### Option 2: Use Online Database (2 minutes)
Use a free PostgreSQL service like:
- https://www.elephantsql.com/ (free tier)
- Create account → Get connection string
- Update `backend\.env` with the connection details

### Option 3: Manual .env Creation (1 minute)
1. Create file: `backend\.env`
2. Copy this (replace YOUR_PASSWORD):
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_cafeteria
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD_HERE
PORT=5000
SESSION_SECRET=secret-key-change-in-production
```

## After Setup
Restart backend: `cd backend && npm run dev`

The backend will auto-create tables and admin user.

