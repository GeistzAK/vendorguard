import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Logo from './components/Logo';

// 1. Import your UI Components
import DashboardKPIs from './components/DashboardKPIs';
import TriageTable from './components/TriageTable';
import VendorProfile from './pages/VendorProfile';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

// 3. Import Data Logic
import { processAllInvoices } from './utils/risk_logic';

const App = () => {
  // Manage current user state with localStorage caching
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  // Use state for invoices so we can add new ones via upload or update statuses
  const [invoices, setInvoices] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Process the base invoices on first load
    const initialInvoices = processAllInvoices(null, true);
    setInvoices(initialInvoices);
    setIsLoaded(true);
  }, []);

  if (!isLoaded) return <div className="text-white p-8">Loading Engine...</div>;

  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Login Portal Page */}
      <Route path="/login" element={<LoginPage setCurrentUser={setCurrentUser} />} />

      {/* Internal Portal Subroutes */}
      <Route path="/*" element={
        !currentUser ? (
          <LoginPage setCurrentUser={setCurrentUser} />
        ) : (
          <div className="min-h-screen p-8 max-w-7xl mx-auto">
            {/* Header Section */}
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-panel-border pb-6">
              <Link to="/" className="inline-flex items-center space-x-3 group">
                <Logo className="w-10 h-10 text-neon group-hover:opacity-80 transition-opacity" />
                <h1 className="text-4xl font-bold tracking-tight text-white transition-opacity group-hover:opacity-80">
                  Vendor<span className="text-[var(--color-neon)]">Guard</span>
                </h1>
              </Link>
              
              <div className="flex items-center space-x-4">
                {/* User Profile Badge */}
                <div className="flex items-center space-x-3 bg-panel border border-panel-border px-4 py-2.5 rounded-lg text-xs font-mono">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${currentUser.role === 'CFO' ? 'bg-neon' : currentUser.role === 'Auditor' ? 'bg-purple-500' : 'bg-gray-400'}`}></div>
                  <div className="text-left">
                    <div className="text-white font-bold">{currentUser.name}</div>
                    <div className="text-text-dim text-[10px] uppercase font-bold">{currentUser.role} Tier</div>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setCurrentUser(null);
                    localStorage.removeItem('currentUser');
                  }}
                  className="text-xs border border-panel-border text-text-dim hover:text-white px-4 py-3 rounded-lg hover:border-danger/30 transition-all font-mono uppercase cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </header>

            <main>
              <Routes>
                {/* Triage Portal Dashboard */}
                <Route path="portal" element={
                  <div className="space-y-6 fade-in animate-in duration-500">
                    <DashboardKPIs invoices={invoices} />
                    <TriageTable invoices={invoices} setInvoices={setInvoices} currentUser={currentUser} />
                  </div>
                } />

                {/* Vendor Profile Route */}
                <Route path="vendor/:id" element={<VendorProfile allInvoices={invoices} />} />
              </Routes>
            </main>
          </div>
        )
      } />
    </Routes>
  );
}

export default App;