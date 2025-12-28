import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function SectionSelection() {
  const [canteenOpen, setCanteenOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkCanteenStatus = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const currentTime = hours * 60 + minutes;
      
      // Canteen open: 12:50 PM (770 minutes) to 1:25 PM (805 minutes)
      const openTime = 12 * 60 + 50; // 12:50 PM
      const closeTime = 13 * 60 + 25; // 1:25 PM
      
      setCanteenOpen(currentTime >= openTime && currentTime <= closeTime);
    };

    checkCanteenStatus();
    const interval = setInterval(checkCanteenStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const handleSectionClick = (section) => {
    navigate(`/student/menu/${section}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Clean Header */}
      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-heading mb-3">Choose Your Dining</h1>
          <p className="text-body text-lg">Select where you want to order from</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6">
        {/* Clean Section Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Cafeteria Card */}
          <div
            onClick={() => handleSectionClick('cafeteria')}
            className="bg-card border border-border rounded-2xl p-8 cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">☕</span>
              </div>
              
              <h2 className="text-2xl font-bold text-heading mb-4">Cafeteria</h2>
              
              {/* Clean Status Badge */}
              <div className="inline-flex items-center gap-2 bg-green-50 text-success px-3 py-1 rounded-full text-sm font-medium mb-6">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                Open Now
              </div>
              
              <p className="text-body mb-8">
                Quick bites and beverages<br />
                <span className="text-sm">Available during working hours</span>
              </p>
              
              <button className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors">
                Order Now
              </button>
            </div>
          </div>

          {/* Canteen Card */}
          <div
            onClick={() => canteenOpen && handleSectionClick('canteen')}
            className={`bg-card border border-border rounded-2xl p-8 transition-all duration-300 ${
              canteenOpen
                ? 'cursor-pointer hover:shadow-lg hover:border-primary'
                : 'opacity-60 cursor-not-allowed'
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">🍽️</span>
              </div>
              
              <h2 className="text-2xl font-bold text-heading mb-4">Canteen</h2>
              
              {/* Clean Status Badge */}
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium mb-6 ${
                canteenOpen 
                  ? 'bg-green-50 text-success' 
                  : 'bg-red-50 text-error'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  canteenOpen ? 'bg-success' : 'bg-error'
                }`}></div>
                {canteenOpen ? 'Open Now' : 'Closed'}
              </div>
              
              <p className="text-body mb-8">
                Full meals and lunch specials<br />
                <span className="text-sm">
                  {canteenOpen
                    ? 'Lunch: 12:50 PM - 1:25 PM'
                    : 'Opens at 12:50 PM'}
                </span>
              </p>
              
              <button
                className={`px-8 py-3 rounded-xl font-semibold transition-colors ${
                  canteenOpen
                    ? 'bg-primary text-white hover:bg-primary-dark'
                    : 'bg-gray-100 text-body cursor-not-allowed'
                }`}
                disabled={!canteenOpen}
              >
                {canteenOpen ? 'Order Now' : 'Closed'}
              </button>
            </div>
          </div>
        </div>

        {/* Clean Footer Link */}
        <div className="text-center pb-12">
          <button
            onClick={() => navigate('/student/orders')}
            className="text-primary hover:text-primary-dark font-medium transition-colors"
          >
            View My Orders →
          </button>
        </div>
      </div>
    </div>
  );
}

export default SectionSelection;

