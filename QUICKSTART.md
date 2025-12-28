# Quick Start Guide

## 1. Install Dependencies

From the root directory:
```bash
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

## 2. Setup Database

1. Create PostgreSQL database:
```sql
CREATE DATABASE campus_cafeteria;
```

2. Update `backend/.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_cafeteria
DB_USER=postgres
DB_PASSWORD=your_password
```

## 3. Start Servers

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## 4. Access the Application

- **Student Portal**: http://localhost:3000
- **Admin Portal**: http://localhost:3000/admin/login

## 5. Default Admin Login

- Email: `admin@campus.com`
- Password: `admin123`

## 6. First Steps

1. **As Admin**:
   - Login to admin portal
   - Go to Dashboard
   - Click "Manage Cafeteria Menu" or "Manage Canteen Menu"
   - Add menu items with prices and stock

2. **As Student**:
   - Login with any College ID (e.g., "STU001")
   - Select Cafeteria or Canteen
   - Add items to cart
   - Checkout and place order
   - View order confirmation with QR code

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check database credentials in `backend/.env`
- Verify database exists

### Port Already in Use
- Backend default: 5000
- Frontend default: 3000
- Change ports in `backend/.env` and `frontend/vite.config.js` if needed

### CORS Errors
- Ensure backend is running before frontend
- Check CORS settings in `backend/server.js`

