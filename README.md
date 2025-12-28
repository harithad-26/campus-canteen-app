# Campus Cafeteria & Canteen Ordering Web App

A web application for students to pre-order food from campus cafeteria and canteen, with admin management capabilities.

## Features

### Student Features
- Login with College ID (no password required)
- Select between Cafeteria and Canteen
- Browse menu with real-time stock indicators
- Add items to cart with quantity selection
- Checkout with Cash on Delivery or UPI payment
- View order confirmation with QR code
- Track order status
- View order history

### Admin Features
- Login with email and password
- Manage daily menu (Cafeteria & Canteen)
- Set prices and stock quantities
- Enable/disable menu items
- View all orders
- Verify payments
- Mark orders as picked up
- View dashboard with statistics

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Authentication**: Session-based (Admin), Token-based (Students)

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE campus_cafeteria;
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `backend` directory:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campus_cafeteria
DB_USER=postgres
DB_PASSWORD=your_password
SESSION_SECRET=your_session_secret_key_here
UPI_ID=your_upi_id@paytm
UPI_NAME=Your Name
```

4. Start the backend server:
```bash
npm run dev
```

The backend will automatically create all necessary database tables on first run.

**Default Admin Credentials:**
- Email: `admin@campus.com`
- Password: `admin123`

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Usage

### For Students

1. Go to `http://localhost:3000`
2. Enter your College ID to login
3. Select Cafeteria or Canteen
4. Browse menu and add items to cart
5. Proceed to checkout
6. Choose payment method (Cash or UPI)
7. View order confirmation with QR code
8. Show QR code or Order ID at pickup

### For Admins

1. Go to `http://localhost:3000/admin/login`
2. Login with admin credentials
3. Access dashboard to view statistics
4. Manage menu items for Cafeteria or Canteen
5. View and verify orders
6. Mark orders as picked up

## Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── student/
│   │   │   │   ├── StudentLogin.jsx
│   │   │   │   ├── SectionSelection.jsx
│   │   │   │   ├── MenuBoard.jsx
│   │   │   │   ├── Checkout.jsx
│   │   │   │   ├── OrderConfirmation.jsx
│   │   │   │   └── MyOrders.jsx
│   │   │   └── admin/
│   │   │       ├── AdminLogin.jsx
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── MenuManagement.jsx
│   │   │       └── OrderVerification.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/student/login` - Student login
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/check` - Check authentication status

### Menu
- `GET /api/menu/:section` - Get menu for section (student)
- `GET /api/admin/menu/:section` - Get menu for section (admin)
- `POST /api/admin/menu` - Create/update menu item

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get student's orders
- `GET /api/orders/:orderId` - Get order details
- `GET /api/admin/orders` - Get all orders (admin)
- `POST /api/orders/:orderId/payment` - Mark order as paid (student)
- `POST /api/admin/orders/:orderId/verify-payment` - Verify payment (admin)
- `POST /api/admin/orders/:orderId/pickup` - Mark order as picked up

### QR Code
- `GET /api/qr/:orderId` - Get QR code for order

### Statistics
- `GET /api/admin/stats` - Get dashboard statistics

## Key Features Implementation

### Stock Management
- Real-time stock updates when orders are placed
- Stock indicators: 🟢 Available, 🟡 Few Left, 🔴 Sold Out
- Stock validation before order placement

### Order Flow
1. **Placed** - Order created
2. **Ready** - Order prepared (can be extended)
3. **Picked Up** - Order collected

### Payment Flow
- **Cash on Delivery**: Admin verifies at pickup
- **UPI**: Student marks as paid, admin verifies at pickup

### Pickup Verification
- QR code or Order ID required
- Duplicate pickup prevention
- One order → one pickup enforcement

## Canteen Operating Hours

- **Lunch Time**: 12:50 PM - 1:25 PM
- Canteen is only available for ordering during these hours
- Cafeteria is available during working hours

## Development

### Running Both Servers

From the root directory:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

## Notes

- The app uses session-based authentication for admin and token-based for students
- Cart is stored in localStorage for persistence
- Database tables are auto-created on first server start
- Default admin user is created automatically if none exists

## License

ISC

