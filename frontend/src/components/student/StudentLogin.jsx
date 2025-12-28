import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function StudentLogin({ onLogin }) {
  const [collegeId, setCollegeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('/api/auth/student/login', { collegeId });
      if (res.data.success) {
        onLogin();
        navigate('/student/sections');
      } else {
        setError('Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Student login error:', err);
      console.error('Error response:', err.response);
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed. Please check your connection and try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Clean Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-heading mb-3">Campus Cafeteria</h1>
          <p className="text-body text-lg">Order Food • Skip the Queue</p>
        </div>

        {/* Clean Login Card */}
        <div className="bg-card rounded-2xl shadow-sm p-8 border border-border">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-heading mb-2">Welcome Back</h2>
            <p className="text-body">Enter your College ID to continue</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-heading font-medium mb-3">College ID</label>
              <input
                type="text"
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                className="w-full px-4 py-4 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-heading bg-background transition-all placeholder:text-body"
                placeholder="Enter your College ID"
                required
                autoFocus
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-error font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-xl font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>

        {/* Clean Admin Link */}
        <div className="mt-8 text-center">
          <a 
            href="/admin/login" 
            className="text-primary hover:text-primary-dark font-medium transition-colors"
          >
            Admin Login →
          </a>
        </div>
      </div>
    </div>
  );
}

export default StudentLogin;

