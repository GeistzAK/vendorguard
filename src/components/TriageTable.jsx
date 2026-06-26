import React from 'react';

const TriageTable = ({ invoices = [] }) => {
  // 1. Sort invoices so the highest risk score is always at the top
  const sortedInvoices = [...invoices].sort((a, b) => b.risk_score - a.risk_score);

  // Helper to format currency
  const formatMYR = (amount) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
    }).format(amount);
  };

  // Helper to assign row background colors based on category
  const getRowStyle = (category) => {
    switch (category) {
      case 'Red':
        return 'bg-red-500/10 hover:bg-red-500/20 border-l-4 border-red-500';
      case 'Amber':
        return 'bg-amber-500/10 hover:bg-amber-500/20 border-l-4 border-amber-500';
      case 'Green':
      default:
        return 'bg-panel hover:bg-zinc-800 border-l-4 border-transparent';
    }
  };

  // Helper to assign text colors for the score badge
  const getBadgeStyle = (category) => {
    switch (category) {
      case 'Red': return 'bg-red-500/20 text-red-400 border border-red-500/50';
      case 'Amber': return 'bg-amber-500/20 text-amber-400 border border-amber-500/50';
      case 'Green': return 'bg-neon/10 text-neon border border-neon/30';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="w-full bg-panel border border-panel-border rounded-xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-panel-border flex justify-between items-center">
        <h2 className="text-xl font-bold text-white">Triage Queue</h2>
        {/* We will add the Search/Filter and PDF Export buttons here later */}
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-900/50 text-zinc-400 text-sm uppercase tracking-wider">
              <th className="p-4 font-medium">Invoice ID</th>
              <th className="p-4 font-medium">Vendor Name</th>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium text-right">Amount</th>
              <th className="p-4 font-medium text-center">Risk Score</th>
              <th className="p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-panel-border">
            {sortedInvoices.map((invoice) => (
              <tr 
                key={invoice.invoice_id} 
                className={`transition-colors cursor-pointer ${getRowStyle(invoice.risk_category)}`}
              >
                <td className="p-4 text-zinc-300 font-mono text-sm">{invoice.invoice_id}</td>
                <td className="p-4 text-white font-medium">{invoice.vendor_name}</td>
                <td className="p-4 text-zinc-400">{invoice.invoice_date}</td>
                <td className="p-4 text-white text-right font-mono">{formatMYR(invoice.amount_rm)}</td>
                <td className="p-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBadgeStyle(invoice.risk_category)}`}>
                    {Math.round(invoice.risk_score)}
                  </span>
                </td>
                <td className="p-4 text-zinc-300 text-sm font-medium">{invoice.risk_category}</td>
              </tr>
            ))}
            {sortedInvoices.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-zinc-500">
                  No invoices processed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TriageTable;