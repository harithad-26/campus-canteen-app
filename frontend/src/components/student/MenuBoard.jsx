import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function MenuBoard({ onLogout }) {
  const { section } = useParams();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
    // Refresh menu every 10 seconds to get updated stock
    const interval = setInterval(fetchMenu, 10000);
    return () => clearInterval(interval);
  }, [section]);

  const fetchMenu = async () => {
    try {
      const res = await axios.get(`/api/menu/${section}`);
      setMenuItems(res.data);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load cart from localStorage
    const savedCart = localStorage.getItem(`cart_${section}`);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, [section]);

  useEffect(() => {
    // Save cart to localStorage whenever it changes
    if (cart.length > 0) {
      localStorage.setItem(`cart_${section}`, JSON.stringify(cart));
    } else {
      localStorage.removeItem(`cart_${section}`);
    }
  }, [cart, section]);

  const addToCart = (item) => {
    if (item.stock <= 0 || !item.enabled) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.menuId === item.id);
      if (existing) {
        if (existing.quantity < item.stock) {
          return prev.map((i) =>
            i.menuId === item.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return prev;
      }
      return [...prev, { menuId: item.id, name: item.item_name, price: item.price, quantity: 1 }];
    });
  };

  const removeFromCart = (menuId) => {
    setCart((prev) => prev.filter((i) => i.menuId !== menuId));
  };

  const updateQuantity = (menuId, delta) => {
    setCart((prev) => {
      const item = prev.find((i) => i.menuId === menuId);
      const menuItem = menuItems.find((m) => m.id === menuId);
      
      if (!item || !menuItem) return prev;
      
      const newQuantity = item.quantity + delta;
      if (newQuantity <= 0) {
        return prev.filter((i) => i.menuId !== menuId);
      }
      if (newQuantity > menuItem.stock) return prev;
      
      return prev.map((i) =>
        i.menuId === menuId ? { ...i, quantity: newQuantity } : i
      );
    });
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { 
      color: 'text-error', 
      bgColor: 'bg-red-50 border-red-200', 
      text: '🔴 Sold Out',
      dotColor: 'bg-error'
    };
    if (stock <= 5) return { 
      color: 'text-warning', 
      bgColor: 'bg-yellow-50 border-yellow-200', 
      text: '🟡 Few Left',
      dotColor: 'bg-warning'
    };
    return { 
      color: 'text-success', 
      bgColor: 'bg-green-50 border-green-200', 
      text: '🟢 Available',
      dotColor: 'bg-success'
    };
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <div className="text-base text-body font-medium">Loading delicious menu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold capitalize mb-1">{section}</h1>
              <p className="text-white/90">Choose your favorites</p>
            </div>
            <button
              onClick={() => navigate('/student/sections')}
              className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-medium hover:bg-white/30 transition-all text-sm border border-white/20"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {menuItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">🍽️</div>
            <h3 className="text-xl font-semibold text-heading mb-2">No items available</h3>
            <p className="text-body">Check back later for today's menu</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menuItems.map((item) => {
              const stockStatus = getStockStatus(item.stock);
              const cartItem = cart.find((c) => c.menuId === item.id);
              const isDisabled = item.stock === 0 || !item.enabled;

              return (
                <div
                  key={item.id}
                  className={`bg-card border rounded-2xl p-6 transition-all duration-300 ${
                    isDisabled 
                      ? 'border-border opacity-60' 
                      : 'border-border hover:shadow-xl hover:border-primary hover:-translate-y-1'
                  }`}
                >
                  {/* Food Item Header */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-heading mb-3 leading-tight">{item.item_name}</h3>
                    
                    {/* Stock Status Badge */}
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${stockStatus.bgColor} ${stockStatus.color}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${stockStatus.dotColor} ${item.stock > 0 ? 'animate-pulse' : ''}`}></div>
                      {stockStatus.text}
                    </div>
                  </div>

                  {/* Price Section */}
                  <div className="mb-6">
                    <div className="text-3xl font-bold text-primary mb-2">₹{item.price}</div>
                    <div className="text-sm text-body">
                      {item.stock > 0 ? `${item.stock} available` : 'Out of stock'}
                    </div>
                  </div>

                  {/* Add to Cart Section */}
                  {cartItem ? (
                    <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-10 h-10 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all duration-200 hover:scale-105 shadow-md"
                      >
                        −
                      </button>
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-lg text-heading">{cartItem.quantity}</span>
                        <span className="text-xs text-body">in cart</span>
                      </div>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={cartItem.quantity >= item.stock}
                        className="w-10 h-10 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 shadow-md"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(item)}
                      disabled={isDisabled}
                      className={`w-full py-3.5 rounded-xl font-semibold text-base transition-all duration-300 ${
                        isDisabled
                          ? 'bg-gray-100 text-body cursor-not-allowed'
                          : 'bg-primary text-white hover:bg-primary-dark shadow-md hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {isDisabled ? 'Unavailable' : 'Add to Cart'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Cart */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-border shadow-2xl z-30">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                  {totalItems}
                </div>
                <div>
                  <div className="text-sm text-body font-medium">Total Amount</div>
                  <div className="text-2xl font-bold text-primary">₹{totalAmount.toFixed(2)}</div>
                </div>
              </div>
              <button
                onClick={() => navigate(`/student/checkout/${section}`)}
                className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-primary-dark transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                Checkout →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuBoard;

