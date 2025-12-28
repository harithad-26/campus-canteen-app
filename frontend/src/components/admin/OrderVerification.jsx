import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function OrderVerification({ onLogout }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, unpaid

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/admin/orders');
      setOrders(res.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (orderId) => {
    try {
      await axios.post(`/api/admin/orders/${orderId}/verify-payment`);
      fetchOrders();
    } catch (error) {
      alert('Failed to verify payment');
    }
  };

  const handlePickup = async (orderId) => {
    if (!window.confirm('Mark this order as picked up?')) return;

    try {
      await axios.post(`/api/admin/orders/${orderId}/pickup`);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to mark as picked up');
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'pending') return !order.picked_up;
    if (filter === 'unpaid') return order.payment_status === 'unpaid';
    return true;
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Order Verification</h1>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
            >
              Dashboard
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
        {/* Filters */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl font-semibold ${
              filter === 'all' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            All Orders
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-xl font-semibold ${
              filter === 'pending' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Pending Pickup
          </button>
          <button
            onClick={() => setFilter('unpaid')}
            className={`px-4 py-2 rounded-xl font-semibold ${
              filter === 'unpaid' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            Unpaid
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-700">Loading...</div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No orders found</p>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
                return (
                  <div
                    key={order.id}
                    className={`bg-white border-2 rounded-2xl p-6 ${
                      order.picked_up ? 'border-gray-200 opacity-60' : 'border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-bold text-xl text-gray-800 mb-1">{order.order_id}</div>
                        <div className="text-sm text-gray-600 mb-1">Student: {order.student_id}</div>
                        <div className="text-sm text-gray-600 capitalize mb-1">{order.section}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(order.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary mb-2">
                          ₹{parseFloat(order.total_amount).toFixed(2)}
                        </div>
                        <div className={`text-sm font-semibold mb-1 ${
                          order.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {order.payment_status === 'paid' ? '✓ Paid' : '✗ Unpaid'}
                        </div>
                        <div className={`text-sm font-semibold ${
                          order.picked_up ? 'text-green-600' : 'text-yellow-600'
                        }`}>
                          {order.picked_up ? '✓ Picked Up' : 'Pending Pickup'}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 mb-4">
                      <div className="text-sm font-semibold text-gray-700 mb-2">Items:</div>
                      <div className="space-y-1">
                        {items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-600">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="text-gray-800 font-semibold">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {!order.picked_up && (
                      <div className="flex gap-3">
                        {order.payment_status === 'unpaid' && (
                          <button
                            onClick={() => handleVerifyPayment(order.order_id)}
                            className="flex-1 bg-green-500 text-white py-2 rounded-xl font-bold hover:bg-green-600"
                          >
                            Verify Payment
                          </button>
                        )}
                        <button
                          onClick={() => handlePickup(order.order_id)}
                          disabled={order.payment_status === 'unpaid'}
                          className={`flex-1 py-2 rounded-xl font-bold ${
                            order.payment_status === 'paid'
                              ? 'bg-primary text-white hover:bg-primary-dark'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          Mark as Picked Up
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderVerification;

