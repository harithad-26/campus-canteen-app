import express from 'express';
import cors from 'cors';
import session from 'express-session';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'campus_cafeteria',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

// Middleware
app.use(cors({
  origin: ['http://localhost:3005', 'http://127.0.0.1:3005', 'http://0.0.0.0:3005'],
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

// Initialize database tables
async function initDatabase() {
  try {
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        college_id VARCHAR(50) UNIQUE,
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255),
        role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'admin')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Menus table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS menus (
        id SERIAL PRIMARY KEY,
        section VARCHAR(20) NOT NULL CHECK (section IN ('cafeteria', 'canteen')),
        item_name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        stock INTEGER DEFAULT 0,
        enabled BOOLEAN DEFAULT true,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(section, item_name, date)
      )
    `);

    // Orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_id VARCHAR(50) UNIQUE NOT NULL,
        student_id VARCHAR(50) NOT NULL,
        section VARCHAR(20) NOT NULL CHECK (section IN ('cafeteria', 'canteen')),
        items JSONB NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'upi')),
        payment_status VARCHAR(20) DEFAULT 'unpaid' CHECK (payment_status IN ('paid', 'unpaid')),
        order_status VARCHAR(20) DEFAULT 'placed' CHECK (order_status IN ('placed', 'ready', 'picked_up')),
        picked_up BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        picked_up_at TIMESTAMP
      )
    `);

    // Create default admin user if not exists
    const adminCheck = await pool.query('SELECT * FROM users WHERE role = $1', ['admin']);
    if (adminCheck.rows.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await pool.query(
        'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3)',
        ['admin@campus.com', hashedPassword, 'admin']
      );
      console.log('Default admin created: admin@campus.com / admin123');
    }

    console.log('Database initialized successfully');
    return true;
  } catch (error) {
    console.error('Database initialization error:', error);
    console.error('Error details:', error.message);
    throw error; // Re-throw to be caught by caller
  }
}

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ success: true, message: 'Database connected', time: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Database connection failed', 
      message: error.message,
      details: error.stack 
    });
  }
});

// Auth Routes
app.post('/api/auth/student/login', async (req, res) => {
  try {
    console.log('Student login request received:', req.body);
    const { collegeId } = req.body;
    if (!collegeId) {
      return res.status(400).json({ error: 'College ID is required' });
    }

    let user = await pool.query('SELECT * FROM users WHERE college_id = $1', [collegeId]);
    
    if (user.rows.length === 0) {
      // Auto-create student user
      console.log('Creating new student user:', collegeId);
      const result = await pool.query(
        'INSERT INTO users (college_id, role) VALUES ($1, $2) RETURNING *',
        [collegeId, 'student']
      );
      user = result;
    }

    req.session.studentId = collegeId;
    req.session.role = 'student';
    
    console.log('Student login successful:', collegeId);
    res.json({ success: true, user: user.rows[0] });
  } catch (error) {
    console.error('Student login error:', error);
    console.error('Error stack:', error.stack);
    const errorMessage = error.message || 'Login failed';
    res.status(500).json({ error: errorMessage, details: process.env.NODE_ENV === 'development' ? error.stack : undefined });
  }
});

app.post('/api/auth/admin/login', async (req, res) => {
  try {
    console.log('Admin login request received:', { email: req.body.email });
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1 AND role = $2', [email, 'admin']);
    if (result.rows.length === 0) {
      console.log('Admin user not found:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!validPassword) {
      console.log('Invalid password for admin:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.session.adminId = user.id;
    req.session.role = 'admin';
    
    console.log('Admin login successful:', email);
    res.json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    console.error('Admin login error:', error);
    console.error('Error stack:', error.stack);
    const errorMessage = error.message || 'Login failed';
    res.status(500).json({ error: errorMessage, details: process.env.NODE_ENV === 'development' ? error.stack : undefined });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/auth/check', (req, res) => {
  if (req.session.role === 'student') {
    res.json({ role: 'student', id: req.session.studentId });
  } else if (req.session.role === 'admin') {
    res.json({ role: 'admin', id: req.session.adminId });
  } else {
    res.json({ role: null });
  }
});

// Menu Routes
app.get('/api/menu/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const today = new Date().toISOString().split('T')[0];
    
    const result = await pool.query(
      'SELECT * FROM menus WHERE section = $1 AND date = $2 AND enabled = true ORDER BY item_name',
      [section, today]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Menu fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

app.post('/api/admin/menu', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { section, itemName, price, stock, enabled, date } = req.body;
    const menuDate = date || new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `INSERT INTO menus (section, item_name, price, stock, enabled, date)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (section, item_name, date)
       DO UPDATE SET price = $3, stock = $4, enabled = $5
       RETURNING *`,
      [section, itemName, price, stock, enabled !== false, menuDate]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Menu creation error:', error);
    res.status(500).json({ error: 'Failed to create/update menu' });
  }
});

app.get('/api/admin/menu/:section', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { section } = req.params;
    const today = new Date().toISOString().split('T')[0];
    
    const result = await pool.query(
      'SELECT * FROM menus WHERE section = $1 AND date = $2 ORDER BY item_name',
      [section, today]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Menu fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// Order Routes
app.post('/api/orders', async (req, res) => {
  try {
    if (req.session.role !== 'student') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { section, items, paymentMethod } = req.body;
    const studentId = req.session.studentId;

    // Validate stock and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuResult = await pool.query(
        'SELECT * FROM menus WHERE id = $1 AND section = $2 AND enabled = true',
        [item.menuId, section]
      );

      if (menuResult.rows.length === 0) {
        return res.status(400).json({ error: `Item ${item.name} not found` });
      }

      const menuItem = menuResult.rows[0];
      if (menuItem.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
      }

      totalAmount += menuItem.price * item.quantity;
      orderItems.push({
        menuId: item.menuId,
        name: item.name,
        price: menuItem.price,
        quantity: item.quantity
      });

      // Reduce stock
      await pool.query(
        'UPDATE menus SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.menuId]
      );
    }

    // Generate order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create order
    const orderResult = await pool.query(
      `INSERT INTO orders (order_id, student_id, section, items, total_amount, payment_method, payment_status, order_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [orderId, studentId, section, JSON.stringify(orderItems), totalAmount, paymentMethod, 'unpaid', 'placed']
    );

    res.json({ success: true, order: orderResult.rows[0] });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.get('/api/orders/my-orders', async (req, res) => {
  try {
    if (req.session.role !== 'student') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const studentId = req.session.studentId;
    const result = await pool.query(
      'SELECT * FROM orders WHERE student_id = $1 ORDER BY created_at DESC LIMIT 10',
      [studentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.get('/api/admin/orders', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await pool.query(
      `SELECT * FROM orders 
       WHERE DATE(created_at) = $1 
       ORDER BY created_at DESC`,
      [today]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const result = await pool.query('SELECT * FROM orders WHERE order_id = $1', [orderId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Order fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.post('/api/orders/:orderId/payment', async (req, res) => {
  try {
    if (req.session.role !== 'student') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { orderId } = req.params;
    const studentId = req.session.studentId;

    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE order_id = $1 AND student_id = $2',
      [orderId, studentId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await pool.query(
      'UPDATE orders SET payment_status = $1 WHERE order_id = $2',
      ['paid', orderId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Payment update error:', error);
    res.status(500).json({ error: 'Failed to update payment' });
  }
});

app.post('/api/admin/orders/:orderId/verify-payment', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { orderId } = req.params;
    await pool.query(
      'UPDATE orders SET payment_status = $1 WHERE order_id = $2',
      ['paid', orderId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

app.post('/api/admin/orders/:orderId/pickup', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { orderId } = req.params;
    const orderResult = await pool.query('SELECT * FROM orders WHERE order_id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];
    if (order.picked_up) {
      return res.status(400).json({ error: 'Order already picked up' });
    }

    await pool.query(
      'UPDATE orders SET picked_up = true, order_status = $1, picked_up_at = CURRENT_TIMESTAMP WHERE order_id = $2',
      ['picked_up', orderId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Pickup verification error:', error);
    res.status(500).json({ error: 'Failed to verify pickup' });
  }
});

app.get('/api/qr/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const orderResult = await pool.query('SELECT * FROM orders WHERE order_id = $1', [orderId]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const qrData = JSON.stringify({ orderId, studentId: orderResult.rows[0].student_id });
    const qrCode = await QRCode.toDataURL(qrData);

    res.json({ qrCode });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

app.get('/api/admin/stats', async (req, res) => {
  try {
    if (req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const today = new Date().toISOString().split('T')[0];
    
    const [totalOrders, pendingPickups, unpaidOrders, stockOverview] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = $1', [today]),
      pool.query('SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = $1 AND picked_up = false', [today]),
      pool.query('SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = $1 AND payment_status = $2', [today, 'unpaid']),
      pool.query('SELECT section, SUM(stock) as total_stock FROM menus WHERE date = $1 GROUP BY section', [today])
    ]);

    res.json({
      totalOrders: parseInt(totalOrders.rows[0].count),
      pendingPickups: parseInt(pendingPickups.rows[0].count),
      unpaidOrders: parseInt(unpaidOrders.rows[0].count),
      stockOverview: stockOverview.rows
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Start server after database initialization
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log('Database connection: OK');
    });
  })
  .catch((err) => {
    console.error('FATAL: Failed to initialize database:', err.message);
    console.error('Please check:');
    console.error('  1. PostgreSQL is running');
    console.error('  2. Database exists: campus_cafeteria');
    console.error('  3. .env file has correct credentials');
    process.exit(1);
  });

