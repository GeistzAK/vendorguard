import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Logo from './components/Logo';

// 1. Import your UI Components
import DashboardKPIs from './components/DashboardKPIs';
import TriageTable from './components/TriageTable';
import VendorProfile from './pages/VendorProfile';
import LandingPage from './pages/LandingPage';

// 3. Import Data Logic
import { processAllInvoices } from './utils/risk_logic';

const App = () => {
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

      {/* Internal Portal Subroutes */}
      <Route path="/*" element={
        <div className="min-h-screen p-8 max-w-7xl mx-auto">
          {/* Header Section */}
          <header className="mb-8 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center space-x-3 group">
              <Logo className="w-10 h-10 text-neon group-hover:opacity-80 transition-opacity" />
              <h1 className="text-4xl font-bold tracking-tight text-white transition-opacity group-hover:opacity-80">
                Vendor<span className="text-[var(--color-neon)]">Guard</span>
              </h1>
            </Link>
            
            <Link 
              to="/" 
              className="text-xs border border-panel-border text-text-dim hover:text-white px-4 py-2 rounded-lg hover:border-neon/30 transition-all font-mono"
            >
              ← Public Site
            </Link>
          </header>

          <main>
            <Routes>
              {/* Triage Portal Dashboard */}
              <Route path="portal" element={
                <div className="space-y-6 fade-in animate-in duration-500">
                  <DashboardKPIs invoices={invoices} />
                  <TriageTable invoices={invoices} setInvoices={setInvoices} />
                </div>
              } />

              {/* Vendor Profile Route */}
              <Route path="vendor/:id" element={<VendorProfile allInvoices={invoices} />} />
            </Routes>
          </main>
        </div>
      } />
    </Routes>
  );
}

export default App;