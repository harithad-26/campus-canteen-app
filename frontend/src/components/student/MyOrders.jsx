import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function MyOrders({ onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/orders/my-orders');
      setOrders(res.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'placed': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Placed' },
      'ready': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', label: 'Ready' },
      'picked_up': { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', label: 'Completed' },
    };
    
    const config = statusConfig[status] || statusConfig['placed'];
    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
        <div className={`w-2 h-2 rounded-full ${config.text.replace('text-', 'bg-')}`}></div>
        {config.label}
      </span>
    );
  };

  const getPaymentBadge = (status) => {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${
        status === 'paid' 
          ? 'bg-green-50 text-success border border-green-200' 
          : 'bg-red-50 text-error border border-red-200'
      }`}>
        {status === 'paid' ? '✓' : '○'} {status === 'paid' ? 'Paid' : 'Unpaid'}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <div className="text-base text-body font-medium">Loading your orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white sticky top-0 z-10 shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold mb-1">My Orders</h1>
              <p className="text-white/90">Track your food orders</p>
            </div>
            <button
              onClick={() => navigate('/student/sections')}
              className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-medium hover:bg-white/30 transition-all text-sm border border-white/20"
            >
              + New Order
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">🍽️</div>
            <h3 className="text-2xl font-bold text-heading mb-4">No orders yet</h3>
            <p className="text-body text-lg mb-8">Ready to order some delicious food?</p>
            <button
              onClick={() => navigate('/student/sections')}
              className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary-dark transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              Place Your First Order
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
              return (
                <div
                  key={order.id}
                  className="bg-card border border-border rounded-2xl p-6 hover:shadow-xl hover:border-primary transition-all duration-300 cursor-pointer hover:-translate-y-1"
                  onClick={() => navigate(`/student/order/${order.order_id}`)}
                >
                  {/* Order Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg text-heading">{order.order_id}</h3>
                        {getStatusBadge(order.order_status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-body">
                        <span className="capitalize font-medium">📍 {order.section}</span>
                        <span>🕒 {new Date(order.created_at).toLocaleDateString()}</span>
                        <span>{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary mb-2">
                        ₹{parseFloat(order.total_amount).toFixed(2)}
                      </div>
                      {getPaymentBadge(order.payment_status)}
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-body">
                          {items.length} item{items.length !== 1 ? 's' : ''}
                        </span>
                        <span className="text-body">•</span>
                        <span className="text-sm text-body">
                          {items.slice(0, 2).map(item => item.name).join(', ')}
                          {items.length > 2 && ` +${items.length - 2} more`}
                        </span>
                      </div>
                      <span className="text-primary font-medium text-sm">View Details →</span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-body">
                      Click to view QR code and full details
                    </div>
                    <div className="flex items-center gap-2">
                      {order.order_status === 'ready' && (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
                          🔔 Ready for pickup!
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Order Button */}
        {orders.length > 0 && (
          <div className="mt-12 text-center">
            <button
              onClick={() => navigate('/student/sections')}
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-all duration-300 shadow-md hover:shadow-lg"
            >
              <span>🍽️</span>
              Order More Food
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;

