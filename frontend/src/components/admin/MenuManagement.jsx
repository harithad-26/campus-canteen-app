import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function MenuManagement({ onLogout }) {
  const { section } = useParams();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    itemName: '',
    price: '',
    stock: '',
    enabled: true
  });

  useEffect(() => {
    fetchMenu();
  }, [section]);

  const fetchMenu = async () => {
    try {
      const res = await axios.get(`/api/admin/menu/${section}`);
      setMenuItems(res.data);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/menu', {
        section,
        itemName: formData.itemName,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        enabled: formData.enabled
      });
      setFormData({ itemName: '', price: '', stock: '', enabled: true });
      setShowForm(false);
      setEditingItem(null);
      fetchMenu();
    } catch (error) {
      alert('Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      itemName: item.item_name,
      price: item.price,
      stock: item.stock,
      enabled: item.enabled
    });
    setShowForm(true);
  };

  const handleToggleEnabled = async (item) => {
    try {
      await axios.post('/api/admin/menu', {
        section,
        itemName: item.item_name,
        price: item.price,
        stock: item.stock,
        enabled: !item.enabled
      });
      fetchMenu();
    } catch (error) {
      alert('Failed to update item');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold capitalize">Manage {section} Menu</h1>
            <p className="text-sm opacity-90">Today's Menu</p>
          </div>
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
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Menu Items</h2>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingItem(null);
              setFormData({ itemName: '', price: '', stock: '', enabled: true });
            }}
            className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-dark"
          >
            + Add Item
          </button>
        </div>

        {showForm && (
          <div className="bg-white border-2 border-primary rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {editingItem ? 'Edit Item' : 'Add New Item'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Item Name</label>
                  <input
                    type="text"
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="flex items-center">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.enabled}
                      onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                      className="w-5 h-5 text-primary mr-2"
                    />
                    <span className="text-gray-700 font-semibold">Enabled</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-primary text-white px-6 py-2 rounded-xl font-bold hover:bg-primary-dark"
                >
                  {editingItem ? 'Update' : 'Add'} Item
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                    setFormData({ itemName: '', price: '', stock: '', enabled: true });
                  }}
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-xl font-bold hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-700">Loading...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className={`bg-white border-2 rounded-2xl p-6 ${
                  item.enabled ? 'border-gray-300' : 'border-gray-200 opacity-60'
                }`}
              >
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">{item.item_name}</h3>
                  <div className="text-2xl font-bold text-primary mb-2">₹{item.price}</div>
                  <div className="text-sm text-gray-600">Stock: {item.stock}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 bg-primary text-white py-2 rounded-lg font-semibold hover:bg-primary-dark"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleEnabled(item)}
                    className={`flex-1 py-2 rounded-lg font-semibold ${
                      item.enabled
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {item.enabled ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {menuItems.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No menu items for today</p>
            <p className="text-gray-400 text-sm">Add items to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MenuManagement;

