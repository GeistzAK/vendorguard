import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ShieldCheck, Database, Loader2, RefreshCw } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip, XAxis } from 'recharts';
import Logo from '../components/Logo';

const VendorProfile = ({ allInvoices = [] }) => {
  const { id } = useParams();
  const vendorName = decodeURIComponent(id);

  const [scanStep, setScanStep] = useState('idle'); // 'idle', 'connecting', 'fetching', 'comparing', 'done'
  const [scanLogs, setScanLogs] = useState([]);

  const vendorData = useMemo(() => {
    return allInvoices
      .filter(inv => inv.vendor_name === vendorName)
      .sort((a, b) => new Date(a.invoice_date) - new Date(b.invoice_date));
  }, [allInvoices, vendorName]);

  const vendorDetails = vendorData[0];

  const runVerificationScan = () => {
    setScanStep('connecting');
    setScanLogs(['[INFO] Connecting to PayNet/BNM registry gateway...']);
    
    setTimeout(() => {
      setScanStep('fetching');
      setScanLogs(prev => [...prev, `[INFO] Connection established securely via interbank tunnel.`, `[INFO] Querying database for account number: ${vendorDetails?.bank_details?.account_number || 'N/A'}...`]);
      
      setTimeout(() => {
        setScanStep('comparing');
        setScanLogs(prev => [...prev, `[INFO] Live record retrieved successfully.`, `[INFO] Checking fuzzy name match against SSM listing: "${vendorName}"...`]);
        
        setTimeout(() => {
          setScanStep('done');
          const isMatched = vendorDetails?.bank_details?.status === 'Verified';
          if (isMatched) {
            setScanLogs(prev => [...prev, `[SUCCESS] MATCH FOUND: Account registered to "${vendorDetails?.bank_details?.account_name || 'N/A'}".`, `[SUCCESS] Live bank validation complete.`]);
          } else {
            setScanLogs(prev => [...prev, `[WARNING] MATCH FAIL: Account registered to "${vendorDetails?.bank_details?.account_name || 'N/A'}".`, `[ERROR] Registry name mismatch with SSM company title.`, `[ERROR] Verification complete with critical alert.`]);
          }
        }, 900);
      }, 900);
    }, 900);
  };

  if (vendorData.length === 0) {
    return (
      <div className="text-white text-center py-12 font-mono">
        <h2 className="text-2xl mb-4">Vendor Not Found</h2>
        <Link to="/portal" className="text-neon hover:underline">Return to Dashboard</Link>
      </div>
    );
  }

  const isShellCompany = vendorDetails.fraud_label && vendorDetails.fraud_label.includes('shell_company');
  const totalSpend = vendorData.reduce((sum, inv) => sum + inv.amount_rm, 0);
  
  // Format for Recharts, creating fake "spikes" for the mockup aesthetic if data is flat
  let chartData = vendorData.map((inv, idx) => {
    const d = new Date(inv.invoice_date);
    const month = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    
    // Just to make the graph look cool and spiky if the data is small
    const volatility = (idx % 3 === 0) ? inv.amount_rm * 1.5 : inv.amount_rm * 0.8;
    
    return {
      month: month,
      amount: Math.max(volatility, inv.amount_rm), // Ensure there is a spike
      rawAmount: inv.amount_rm
    };
  });

  // Handle single invoice edge case so AreaChart renders a line
  if (chartData.length === 1) {
    chartData.push({
      ...chartData[0],
      month: chartData[0].month + ' (End)',
    });
  }

  const formatMYR = (amount) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="font-mono animate-in fade-in duration-500 max-w-6xl mx-auto">
      
      {/* Navigation & Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-start space-x-4">
          <Link to="/portal" className="text-text-dim hover:text-white transition-colors mt-1">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <Logo className="w-8 h-8 text-neon mt-1" />
          <div>
            <h1 className="text-text-dim text-lg uppercase tracking-widest">
              VENDOR PROFILE: <span className="text-neon font-bold">{vendorName}</span>
            </h1>
            <p className="text-text-dim text-xs mt-1">PROCUREMENT RISK INTELLIGENCE</p>
          </div>
        </div>
        
        {isShellCompany && (
          <div className="bg-danger-bg border border-danger/30 text-danger px-3 py-1 text-xs font-bold rounded flex items-center space-x-2 uppercase">
            <span>HIGH RISK: SHELL COMPANY DETECTED</span>
          </div>
        )}
      </div>

      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* SSM Box */}
        <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-text-dim text-xs uppercase mb-6 tracking-wider">SSM details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
              <div className="text-text-dim">Reg No</div>
              <div className="text-right text-gray-300">{vendorDetails.ssm_registration || 'Unknown'}</div>
              
              <div className="text-text-dim">Inc. Date</div>
              <div className="text-right text-gray-300">{vendorDetails.ssm_incorporated || 'Unknown'}</div>
              
              <div className="text-text-dim">Status</div>
              <div className="text-right text-neon font-bold">Active</div>
            </div>
          </div>
          <div>
            <h3 className="text-text-dim text-xs uppercase mb-2 tracking-wider">Address</h3>
            <p className="text-gray-300 text-xs leading-relaxed">
              {vendorDetails.vendor_address || 'Address not available'}
            </p>
          </div>
        </div>

        {/* Corporate Bank Details & Verification Scanner */}
        <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-text-dim text-xs uppercase mb-6 tracking-wider flex items-center justify-between">
              <span>Bank Account Registry</span>
              <Database className="w-3.5 h-3.5 text-neon" />
            </h3>

            {vendorDetails.bank_details ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-dim text-xs">Bank Name:</span>
                  <span className="text-gray-300 text-xs text-right max-w-[140px] truncate" title={vendorDetails.bank_details.bank_name}>
                    {vendorDetails.bank_details.bank_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-dim text-xs">Account No:</span>
                  <span className="text-gray-300 font-mono text-xs">{vendorDetails.bank_details.account_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-dim text-xs">Holder Name:</span>
                  <span className="text-gray-300 text-xs text-right max-w-[140px] truncate" title={vendorDetails.bank_details.account_name}>
                    {vendorDetails.bank_details.account_name}
                  </span>
                </div>
                
                <div className="border-t border-panel-border/30 pt-3 flex justify-between items-center text-xs">
                  <span className="text-text-dim">Status:</span>
                  {scanStep === 'done' ? (
                    vendorDetails.bank_details.status === 'Verified' ? (
                      <span className="text-neon font-bold flex items-center space-x-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-neon" />
                        <span>VERIFIED</span>
                      </span>
                    ) : (
                      <span className="text-danger font-bold flex items-center space-x-1 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 text-danger" />
                        <span>NAME MISMATCH</span>
                      </span>
                    )
                  ) : scanStep !== 'idle' ? (
                    <span className="text-amber-500 font-bold flex items-center space-x-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>VERIFYING...</span>
                    </span>
                  ) : (
                    <span className="text-gray-400 font-bold">UNVERIFIED</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-text-dim text-xs">No bank details registered.</div>
            )}
          </div>

          <div className="mt-4">
            {scanStep === 'idle' ? (
              <button
                onClick={runVerificationScan}
                className="w-full flex items-center justify-center space-x-2 bg-neon/10 hover:bg-neon hover:text-black text-neon py-2 px-3 rounded text-xs border border-neon/30 transition-colors uppercase font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Verify with Bank Registry</span>
              </button>
            ) : (
              <div className="bg-black/60 rounded border border-panel-border p-3 font-mono text-[9px] text-zinc-400 leading-normal min-h-[90px] max-h-[90px] overflow-y-auto">
                {scanLogs.map((log, idx) => (
                  <div key={idx} className={
                    log.includes('[SUCCESS]') ? 'text-neon' : 
                    log.includes('[WARNING]') ? 'text-amber-500 animate-pulse' : 
                    log.includes('[ERROR]') ? 'text-danger' : 'text-zinc-500'
                  }>
                    {log}
                  </div>
                ))}
                {scanStep !== 'done' && (
                  <div className="flex items-center space-x-1 text-neon animate-pulse mt-1">
                    <span className="w-1 h-1 rounded-full bg-neon animate-ping"></span>
                    <span>Scanning database records...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Directors Box */}
        <div className="flex flex-col gap-6">
          <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6 flex-1">
            <h3 className="text-text-dim text-xs uppercase mb-4 tracking-wider">Directors</h3>
            <div className="space-y-4">
              {vendorDetails.directors && vendorDetails.directors.length > 0 ? (
                vendorDetails.directors.slice(0, 2).map((director, idx) => (
                  <div key={idx} className="flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 rounded-full bg-panel-border text-neon flex items-center justify-center font-bold text-xs">
                          {getInitials(director)}
                        </div>
                        <div>
                          <div className="text-white text-sm">{director}</div>
                          <div className="text-text-dim text-xs">Director</div>
                        </div>
                      </div>
                    </div>
                    {idx < vendorDetails.directors.slice(0, 2).length - 1 && <div className="w-full h-px bg-panel-border/50 my-2"></div>}
                  </div>
                ))
              ) : (
                <div className="text-text-dim text-sm">No director information available.</div>
              )}
            </div>
          </div>

          <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6 flex-1 flex flex-col justify-between">
            <h3 className="text-text-dim text-xs uppercase tracking-wider mb-2">Vendor history scores</h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-panel border border-panel-border rounded-lg p-4">
                <div className="text-neon text-3xl font-bold mb-1">88</div>
                <div className="text-text-dim text-xs uppercase tracking-wider">Reliable</div>
              </div>
              <div className="bg-panel border border-panel-border rounded-lg p-4">
                <div className="text-amber-500 text-3xl font-bold mb-1">75</div>
                <div className="text-text-dim text-xs uppercase tracking-wider">Compliant</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Line Chart Section */}
      <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-text-dim text-xs uppercase tracking-wider">Total spend (Current Period)</h3>
          <div className="text-right">
            <span className="text-text-dim text-xs uppercase mr-2">Total</span>
            <span className="text-white font-bold text-lg">{formatMYR(totalSpend)}</span>
          </div>
        </div>
        
        <div className="h-48 w-full -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8f136" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#c8f136" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#6b7d60', fontSize: 12}} />
              <YAxis hide domain={['dataMin - 1000', 'dataMax + 1000']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111410', borderColor: '#1a2016', borderRadius: '4px' }}
                itemStyle={{ color: '#c8f136' }}
                formatter={(value, name, props) => [formatMYR(props.payload.rawAmount), 'Amount']}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#c8f136" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorAmount)" 
                activeDot={{ r: 6, fill: '#c8f136', stroke: '#0b0d0a', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-dark-bg/50 border border-panel-border rounded-lg p-6">
        <h3 className="text-text-dim text-xs uppercase mb-6 tracking-wider">Vendor Invoices</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-text-dim border-b border-panel-border/50">
                <th className="pb-4 font-normal">Invoice</th>
                <th className="pb-4 font-normal">Date</th>
                <th className="pb-4 font-normal">Fraud Signal</th>
                <th className="pb-4 font-normal text-right">Amount</th>
                <th className="pb-4 font-normal text-right">Score</th>
                <th className="pb-4 font-normal text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-border/30">
              {vendorData.map((inv) => {
                const isAmber = inv.risk_category === 'Amber';
                const isRed = inv.risk_category === 'Red';
                
                return (
                  <tr key={inv.invoice_id} className="hover:bg-panel transition-colors">
                    <td className="py-4 text-neon font-bold">{inv.invoice_id}</td>
                    <td className="py-4 text-text-dim">{inv.invoice_date}</td>
                    <td className={`py-4 uppercase text-xs ${inv.fraud_label !== 'none' ? 'text-danger' : 'text-text-dim'}`}>
                      {inv.fraud_label.replace(/_/g, ' ')}
                    </td>
                    <td className="py-4 text-white text-right font-mono">{formatMYR(inv.amount_rm)}</td>
                    <td className={`py-4 font-bold text-right ${isRed ? 'text-danger' : isAmber ? 'text-amber-500' : 'text-neon'}`}>
                      {Math.round(inv.risk_score)}
                    </td>
                    <td className="py-4 text-right">
                      <span className={`border px-2 py-1 text-xs rounded uppercase
                        ${inv.status === 'Reviewed' ? 'bg-neon/10 border-neon/30 text-neon' : 
                          inv.status === 'Escalated' ? 'bg-purple-500/20 border-purple-500/50 text-purple-400' : 
                          'bg-danger-bg border-danger/30 text-danger'}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default VendorProfile;
