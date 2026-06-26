import React, { useMemo } from 'react';

const DashboardKPIs = ({ invoices = [] }) => {
  // useMemo ensures we only recalculate when the invoices array changes
  const { totalSpend, atRiskAmount, vendorsFlagged } = useMemo(() => {
    let spend = 0;
    let atRisk = 0;
    const flaggedVendors = new Set();

    invoices.forEach((invoice) => {
      spend += invoice.amount_rm;

      if (invoice.risk_score >= 40) {
        atRisk += invoice.amount_rm;
        flaggedVendors.add(invoice.vendor_name); 
      }
    });

    return {
      totalSpend: spend,
      atRiskAmount: atRisk,
      vendorsFlagged: flaggedVendors.size,
    };
  }, [invoices]);

  // Malaysian Ringgit currency formatter
  const formatMYR = (amount) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full">
      
      {/* Card 1: Total Spend */}
      <div className="bg-panel border border-panel-border rounded-xl p-6 shadow-lg flex flex-col justify-between">
        <h3 className="text-zinc-400 text-sm font-medium uppercase tracking-wider mb-2">
          Total Processed Spend
        </h3>
        <p className="text-white text-3xl font-bold">
          {formatMYR(totalSpend)}
        </p>
      </div>

      {/* Card 2: At-Risk Amount */}
      <div className="bg-panel border border-red-900/50 rounded-xl p-6 shadow-lg flex flex-col justify-between relative overflow-hidden">
        {/* Subtle red glow background for danger indicator */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        <h3 className="text-red-400 text-sm font-medium uppercase tracking-wider mb-2">
          At-Risk Amount (Score ≥ 40)
        </h3>
        <p className="text-red-500 text-3xl font-bold">
          {formatMYR(atRiskAmount)}
        </p>
      </div>

      {/* Card 3: Vendors Flagged */}
      <div className="bg-panel border border-neon/30 rounded-xl p-6 shadow-lg flex flex-col justify-between relative overflow-hidden">
        {/* Subtle neon green glow perfectly tied to your brand */}
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-neon/10 rounded-full blur-3xl -mr-10 -mb-10 pointer-events-none"></div>
        <h3 className="text-neon text-sm font-medium uppercase tracking-wider mb-2">
          Unique Vendors Flagged
        </h3>
        <div className="flex items-baseline space-x-2">
          <p className="text-white text-3xl font-bold">
            {vendorsFlagged}
          </p>
          <span className="text-zinc-500 text-sm font-medium">entities</span>
        </div>
      </div>

    </div>
  );
};

export default DashboardKPIs;