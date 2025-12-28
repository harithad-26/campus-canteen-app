import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [markingPaid, setMarkingPaid] = useState(false);

  useEffect(() => {
    fetchOrder();
    fetchQRCode();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`/api/orders/${orderId}`);
      setOrder(res.data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQRCode = async () => {
    try {
      const res = await axios.get(`/api/qr/${orderId}`);
      setQrCode(res.data.qrCode);
    } catch (error) {
      console.error('Failed to fetch QR code:', error);
    }
  };

  const handleMarkPaid = async () => {
    if (!window.confirm('Have you completed the UPI payment?')) return;

    setMarkingPaid(true);
    try {
      await axios.post(`/api/orders/${orderId}/payment`);
      fetchOrder();
    } catch (error) {
      alert('Failed to mark as paid');
    } finally {
      setMarkingPaid(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <div className="text-base text-body font-medium">Loading your order...</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <div className="text-xl font-semibold text-error">Order not found</div>
        </div>
      </div>
    );
  }

  const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;

  return (
    <div className="min-h-screen bg-background">
      {/* Success Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white py-12">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-3xl font-bold mb-2">Order Placed Successfully!</h1>
          <p className="text-green-100 text-lg">Your delicious food is being prepared</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8 -mt-6">
        {/* Order ID Card */}
        <div className="bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl p-8 mb-6 text-center shadow-xl">
          <div className="text-white/80 text-sm font-medium mb-2">Your Order ID</div>
          <div className="text-3xl font-bold mb-4 tracking-wider">{order.order_id}</div>
          <div className="text-white/80 text-sm">
            Ordered on {new Date(order.created_at).toLocaleString()}
          </div>
        </div>

        {/* QR Code Card */}
        <div className="bg-card border border-border rounded-2xl p-8 mb-6 text-center shadow-lg">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="text-primary font-bold">📱</span>
            </div>
            <h2 className="text-xl font-bold text-heading">Pickup QR Code</h2>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border-2 border-gray-100 inline-block mb-4">
            {qrCode ? (
              <img src={qrCode} alt="QR Code" className="w-48 h-48" />
            ) : (
              <QRCodeSVG value={JSON.stringify({ orderId: order.order_id, studentId: order.student_id })} size={192} />
            )}
          </div>
          
          <p className="text-body font-medium">Show this QR code when collecting your order</p>
        </div>

        {/* Order Details Card */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="text-primary font-bold">🍽️</span>
            </div>
            <h2 className="text-xl font-bold text-heading">Order Details</h2>
          </div>
          
          <div className="space-y-4 mb-6">
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center py-3 border-b border-border last:border-b-0">
                <div>
                  <div className="font-semibold text-heading">{item.name}</div>
                  <div className="text-sm text-body">Quantity: {item.quantity}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary text-lg">₹{(item.price * item.quantity).toFixed(2)}</div>
                  <div className="text-sm text-body">₹{item.price} each</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-gray-50 rounded-xl p-4 border-t-4 border-primary">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-heading">Total Amount</span>
              <span className="text-2xl font-bold text-primary">₹{parseFloat(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment & Status Cards */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Payment Status */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-heading mb-4">Payment</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-body">Method</span>
                <span className="font-semibold text-heading capitalize">{order.payment_method}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-body">Status</span>
                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                  order.payment_status === 'paid' 
                    ? 'bg-green-50 text-success border border-green-200' 
                    : 'bg-red-50 text-error border border-red-200'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${order.payment_status === 'paid' ? 'bg-success' : 'bg-error'}`}></div>
                  {order.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                </span>
              </div>
            </div>
            
            {order.payment_method === 'upi' && order.payment_status === 'unpaid' && (
              <button
                onClick={handleMarkPaid}
                disabled={markingPaid}
                className="w-full mt-4 bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary-dark transition-all disabled:opacity-50 shadow-md"
              >
                {markingPaid ? 'Updating...' : 'Mark as Paid'}
              </button>
            )}
          </div>

          {/* Order Status */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-heading mb-4">Status</h3>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
              <span className="font-semibold text-primary capitalize text-lg">
                {order.order_status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-body text-sm mt-2">Your order is being prepared with care</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => navigate('/student/sections')}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-dark transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            Order More Food
          </button>
          
          <button
            onClick={() => navigate('/student/orders')}
            className="w-full bg-gray-100 text-heading py-4 rounded-xl font-semibold text-lg hover:bg-gray-200 transition-all duration-300"
          >
            View All My Orders
          </button>
        </div>

        {/* Pickup Instructions */}
        <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-2xl">
          <div className="flex items-start gap-3">
            <span className="text-blue-600 text-2xl">📍</span>
            <div>
              <h3 className="font-bold text-blue-900 mb-2">Pickup Instructions</h3>
              <div className="text-blue-800 text-sm space-y-1">
                <p>• Go to the {order.section} counter</p>
                <p>• Show your QR code or Order ID</p>
                <p>• Verify your identity if requested</p>
                <p>• Collect your fresh, hot food!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;

