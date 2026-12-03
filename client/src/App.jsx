import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { Truck, Settings } from 'lucide-react';
import ShippingCalculator from './pages/ShippingCalculator';
import RateCardManager from './pages/RateCardManager';

const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        {/* Top Navbar */}
        <nav className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
              <Truck className="w-6 h-6" />
              <span>AVG Mart Shipping</span>
            </div>

            <div className="flex gap-4">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                Rate Calculator
              </NavLink>
              <NavLink
                to="/rates"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Settings className="w-4 h-4" />
                Zone Rates & ODA
              </NavLink>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <main className="max-w-5xl mx-auto p-6">
          <Routes>
            <Route path="/" element={<ShippingCalculator />} />
            <Route path="/rates" element={<RateCardManager />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;