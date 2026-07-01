import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Logo from './components/Logo';

// 1. Import your UI Components
import DashboardKPIs from './components/DashboardKPIs';
import TriageTable from './components/TriageTable';
import VendorProfile from './pages/VendorProfile';

// 3. Import Data Logic
import { processAllInvoices } from './utils/risk_logic';

// Dashboard View Component
const Dashboard = ({ invoices, setInvoices }) => (
  <>
    <DashboardKPIs invoices={invoices} />
    <TriageTable invoices={invoices} setInvoices={setInvoices} />
  </>
);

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
    <div className="min-h-screen p-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <header className="mb-8 flex items-center">
        <Link to="/" className="inline-flex items-center space-x-3 group">
          <Logo className="w-10 h-10 text-neon group-hover:opacity-80 transition-opacity" />
          <h1 className="text-4xl font-bold tracking-tight text-white transition-opacity group-hover:opacity-80">
            Vendor<span className="text-[var(--color-neon)]">Guard</span>
          </h1>
        </Link>
      </header>
      
      {/* Main Content Area */}
      <main>
        <Routes>
          {/* Default Route: Dashboard */}
          <Route path="/" element={
            <div className="space-y-6 fade-in animate-in duration-500">
              <DashboardKPIs 
                invoices={invoices}
              />
              <TriageTable invoices={invoices} setInvoices={setInvoices} />
            </div>
          } />

          {/* Vendor Profile Route */}
          <Route path="/vendor/:id" element={<VendorProfile allInvoices={invoices} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;