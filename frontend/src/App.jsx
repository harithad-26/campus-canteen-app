import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

// Student Components
import StudentLogin from './components/student/StudentLogin';
import SectionSelection from './components/student/SectionSelection';
import MenuBoard from './components/student/MenuBoard';

import Checkout from './components/student/Checkout';
import OrderConfirmation from './components/student/OrderConfirmation';
import MyOrders from './components/student/MyOrders';

// Admin Components
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import MenuManagement from './components/admin/MenuManagement';
import OrderVerification from './components/admin/OrderVerification';

// Configure axios
axios.defaults.withCredentials = true;

function App() {
  const [auth, setAuth] = useState({ role: null, id: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await axios.get('/api/auth/check');
      setAuth(res.data);
    } catch (error) {
      setAuth({ role: null, id: null });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await axios.post('/api/auth/logout');
    setAuth({ role: null, id: null });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-base text-body font-medium">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Student Routes */}
        <Route
          path="/student/login"
          element={auth.role === 'student' ? <Navigate to="/student/sections" /> : <StudentLogin onLogin={checkAuth} />}
        />
        <Route
          path="/student/sections"
          element={auth.role === 'student' ? <SectionSelection /> : <Navigate to="/student/login" />}
        />
        <Route
          path="/student/menu/:section"
          element={auth.role === 'student' ? <MenuBoard onLogout={handleLogout} /> : <Navigate to="/student/login" />}
        />
        <Route
          path="/student/checkout/:section"
          element={auth.role === 'student' ? <Checkout /> : <Navigate to="/student/login" />}
        />
        <Route
          path="/student/order/:orderId"
          element={auth.role === 'student' ? <OrderConfirmation /> : <Navigate to="/student/login" />}
        />
        <Route
          path="/student/orders"
          element={auth.role === 'student' ? <MyOrders onLogout={handleLogout} /> : <Navigate to="/student/login" />}
        />

        {/* Admin Routes */}
        <Route
          path="/admin/login"
          element={auth.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={checkAuth} />}
        />
        <Route
          path="/admin/dashboard"
          element={auth.role === 'admin' ? <AdminDashboard onLogout={handleLogout} /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/menu/:section"
          element={auth.role === 'admin' ? <MenuManagement onLogout={handleLogout} /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/orders"
          element={auth.role === 'admin' ? <OrderVerification onLogout={handleLogout} /> : <Navigate to="/admin/login" />}
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/student/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

