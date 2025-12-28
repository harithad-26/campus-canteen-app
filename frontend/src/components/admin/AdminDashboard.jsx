import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingPickups: 0,
    unpaidOrders: 0,
    stockOverview: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/admin/orders')}
              className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
            >
              Orders
            </button>
            <button
              onClick={onLogout}
              className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-700">Loading...</div>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white border-2 border-primary rounded-2xl p-6">
                <div className="text-3xl font-bold text-primary mb-2">{stats.totalOrders}</div>
                <div className="text-gray-600 font-semibold">Total Orders Today</div>
              </div>
              <div className="bg-white border-2 border-yellow-500 rounded-2xl p-6">
                <div className="text-3xl font-bold text-yellow-600 mb-2">{stats.pendingPickups}</div>
                <div className="text-gray-600 font-semibold">Pending Pickups</div>
              </div>
              <div className="bg-white border-2 border-red-500 rounded-2xl p-6">
                <div className="text-3xl font-bold text-red-600 mb-2">{stats.unpaidOrders}</div>
                <div className="text-gray-600 font-semibold">Unpaid Orders</div>
              </div>
            </div>

            {/* Stock Overview */}
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Stock Overview</h2>
              <div className="grid grid-cols-2 gap-4">
                {stats.stockOverview.map((stock) => (
                  <div key={stock.section} className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-600 mb-1 capitalize">{stock.section}</div>
                    <div className="text-2xl font-bold text-primary">{stock.total_stock || 0}</div>
                    <div className="text-xs text-gray-500">Total Stock</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => navigate('/admin/menu/cafeteria')}
                className="bg-primary text-white rounded-2xl p-8 text-left hover:bg-primary-dark transition-colors"
              >
                <div className="text-4xl mb-3">☕</div>
                <div className="text-2xl font-bold mb-2">Manage Cafeteria Menu</div>
                <div className="text-sm opacity-90">Add items, set prices, manage stock</div>
              </button>

              <button
                onClick={() => navigate('/admin/menu/canteen')}
                className="bg-primary text-white rounded-2xl p-8 text-left hover:bg-primary-dark transition-colors"
              >
                <div className="text-4xl mb-3">🍽️</div>
                <div className="text-2xl font-bold mb-2">Manage Canteen Menu</div>
                <div className="text-sm opacity-90">Add items, set prices, manage stock</div>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;

