import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Checkout() {
  const { section } = useParams();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get cart from localStorage
    const savedCart = localStorage.getItem(`cart_${section}`);
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
  }, [section]);

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      setError('Cart is empty');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await axios.post('/api/orders', {
        section,
        items: cart,
        paymentMethod
      });

      if (res.data.success) {
        localStorage.removeItem(`cart_${section}`);
        navigate(`/student/order/${res.data.order.order_id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white py-8">
        <div className="max-w-2xl mx-auto px-6">
          <button
            onClick={() => navigate(`/student/menu/${section}`)}
            className="inline-flex items-center gap-2 text-white/90 hover:text-white font-medium text-sm mb-4 transition-colors"
          >
            ← Back to Menu
          </button>
          <h1 className="text-2xl font-bold">Checkout</h1>
          <p className="text-white/90">Review your order</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8 -mt-4">
        {/* Order Summary Card */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="text-primary font-bold">📋</span>
            </div>
            <h2 className="text-xl font-bold text-heading">Order Summary</h2>
          </div>
          
          <div className="space-y-4 mb-6">
            {cart.map((item) => (
              <div key={item.menuId} className="flex justify-between items-center py-3 border-b border-border last:border-b-0">
                <div className="flex-1">
                  <div className="font-semibold text-heading mb-1">{item.name}</div>
                  <div className="text-sm text-body">
                    Qty: {item.quantity} × ₹{item.price}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary text-lg">₹{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-gray-50 rounded-xl p-4 border-t-4 border-primary">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-heading">Total Amount</span>
              <span className="text-2xl font-bold text-primary">₹{totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment Method Card */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="text-primary font-bold">💳</span>
            </div>
            <h2 className="text-xl font-bold text-heading">Payment Method</h2>
          </div>
          
          <div className="space-y-4">
            <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 ${
              paymentMethod === 'cash' 
                ? 'border-primary bg-primary/5 shadow-md' 
                : 'border-border hover:border-primary/50 hover:bg-gray-50'
            }`}>
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={paymentMethod === 'cash'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-5 h-5 text-primary mr-4 focus:ring-primary"
              />
              <div className="flex items-center gap-3">
                <div className="text-2xl">💵</div>
                <div>
                  <div className="font-semibold text-heading">Cash on Delivery</div>
                  <div className="text-sm text-body">Pay when you collect your order</div>
                </div>
              </div>
            </label>

            <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 ${
              paymentMethod === 'upi' 
                ? 'border-primary bg-primary/5 shadow-md' 
                : 'border-border hover:border-primary/50 hover:bg-gray-50'
            }`}>
              <input
                type="radio"
                name="payment"
                value="upi"
                checked={paymentMethod === 'upi'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-5 h-5 text-primary mr-4 focus:ring-primary"
              />
              <div className="flex items-center gap-3">
                <div className="text-2xl">📱</div>
                <div>
                  <div className="font-semibold text-heading">UPI Payment</div>
                  <div className="text-sm text-body">Pay via UPI and mark as paid</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
            <div className="flex items-center gap-3">
              <span className="text-error text-xl">⚠️</span>
              <p className="text-error font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          disabled={loading || cart.length === 0}
          className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-dark transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Placing Order...
            </div>
          ) : (
            `Place Order • ₹${totalAmount.toFixed(2)}`
          )}
        </button>

        {/* Order Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-blue-600 text-xl">ℹ️</span>
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Order Information:</p>
              <p>• Your order will be prepared fresh</p>
              <p>• You'll receive an Order ID for pickup</p>
              <p>• Show your QR code at the counter</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;

