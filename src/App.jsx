import React, { useState, useEffect } from 'react';

// 1. Import your UI Components
import DashboardKPIs from './components/DashboardKPIs';
import TriageTable from './components/TriageTable';

// 2. Import your Risk Engine
import { processAllInvoices } from './utils/risk_logic';

export default function App() {
  // State to hold the finalized, scored data
  const [processedInvoices, setProcessedInvoices] = useState([]);

  // Run the risk engine exactly once when the app loads
  useEffect(() => {
    // processAllInvoices() automatically pulls the JSON and scores it
    const scoredData = processAllInvoices(true); // Pass true to include historical data in scoring
    
    // Save the result to React state
    setProcessedInvoices(scoredData);
  }, []);

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Vendor<span className="text-[var(--color-neon)]">Guard</span>
        </h1>
      </header>
      
      {/* Pass the processed data to your KPI component. 
        It calculates Total Spend, At-Risk, and Flagged counts automatically.
      */}
      <DashboardKPIs invoices={processedInvoices} />
      
      {/* Pass the exact same data to your Table.
        It sorts by score and color-codes the rows automatically.
      */}
      <TriageTable invoices={processedInvoices} />
      
    </div>
  );
}