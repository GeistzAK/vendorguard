import React, { useState, useEffect } from 'react';
import { X, ArrowUp, Check, ExternalLink, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { processAllInvoices } from '../utils/risk_logic';
import { generateCaseFileExplanation } from '../utils/llm_api';
import Logo from './Logo';

const CaseFileModal = ({ invoice, onClose, invoices, setInvoices, currentUser }) => {
  const navigate = useNavigate();
  const [aiExplanation, setAiExplanation] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if (invoice) {
      setLoadingAi(true);
      generateCaseFileExplanation(invoice)
        .then((res) => {
          setAiExplanation(res);
          setLoadingAi(false);
        })
        .catch((err) => {
          console.error(err);
          setAiExplanation("Failed to generate AI analysis.");
          setLoadingAi(false);
        });
    }
  }, [invoice]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!invoice) return null;

  // RBAC Access Control for standard Clerks
  if (currentUser?.role === 'Clerk') {
    return (
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        onClick={handleBackdropClick}
      >
        <div className="bg-panel border border-panel-border rounded-xl w-full max-w-md shadow-2xl p-8 text-center font-mono relative">
          <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center text-danger mx-auto mb-6">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Access Denied</h3>
          <p className="text-text-dim text-xs leading-relaxed mb-6">
            This case file contains sensitive risk metrics and automated fraud scores. Access is restricted exclusively to the Chief Financial Officer and internal audit tiers.
          </p>
          <button 
            onClick={onClose}
            className="w-full bg-panel-border hover:bg-zinc-800 text-white py-3 rounded-lg text-xs font-bold transition-all uppercase tracking-wider outline-none cursor-pointer"
          >
            Close Dialog
          </button>
        </div>
      </div>
    );
  }

  const score = Math.round(invoice.risk_score);
  
  const formatMYR = (amount) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleEscalate = () => {
    const updated = invoices.map(inv => 
      inv.invoice_id === invoice.invoice_id ? { ...inv, status: 'Escalated' } : inv
    );
    setInvoices(processAllInvoices(updated, true));
    alert(`Invoice ${invoice.invoice_id} Escalated to CFO successfully.`);
    onClose();
  };

  const handleReview = () => {
    const updated = invoices.map(inv => 
      inv.invoice_id === invoice.invoice_id ? { ...inv, status: 'Reviewed' } : inv
    );
    setInvoices(processAllInvoices(updated, true));
    onClose();
  };

  // Static Rule-Based Analysis Text Generator
  const getRuleBasedAnalysis = (labels) => {
    if (!labels || labels === 'none') {
      return "No significant risk patterns detected. The invoice appears to conform to standard operational parameters.";
    }

    const sentences = [];
    if (labels.includes('shell_company')) {
      sentences.push("The vendor exhibits characteristics of a shell company, such as a recent incorporation date or sharing a registered address with internal employees.");
    }
    if (labels.includes('invoice_splitting')) {
      sentences.push("Rapid repetitive invoicing detected: The invoice sequence suggests a deliberate attempt at invoice splitting to bypass the standard procurement approval threshold.");
    }
    if (labels.includes('fuzzy_duplicate')) {
      sentences.push("This invoice is flagged as a high-probability duplicate based on near-matching amounts and dates to a previous submission.");
    }
    if (labels.includes('weekend_submission')) {
      sentences.push("Weekend submission detected: The invoice was dated on a weekend, which deviates from standard business billing cycles and warrants additional scrutiny.");
    }
    if (labels.includes('threshold_hugging')) {
      sentences.push("Threshold hugging detected: The billed amount falls suspiciously just under the mandatory approval threshold, a common pattern in circumvention attempts.");
    }

    return "Automated static analysis indicates the following concerns: " + sentences.join(" ");
  };

  const explanation = getRuleBasedAnalysis(invoice.fraud_label);

  // Circular gauge calculations
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const strokeColor = invoice.risk_category === 'Red' ? '#ff4b4b' : invoice.risk_category === 'Amber' ? '#f59e0b' : '#c8f136';

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div className="bg-panel border border-panel-border rounded-xl w-full max-w-5xl shadow-2xl flex flex-col font-mono max-h-[92vh] md:max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-panel-border flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Logo className="w-6 h-6 text-neon" />
            <div className="flex items-center space-x-2 text-sm tracking-wider">
              <span className="text-text-dim">CASE FILE:</span>
              <span className="text-neon font-bold">{invoice.invoice_id}</span>
            </div>
            {score >= 40 && invoice.status !== 'Reviewed' && (
              <div className="flex items-center space-x-2 bg-danger-bg border border-danger/20 px-3 py-1 rounded text-xs">
                <span className="text-danger font-bold uppercase">{invoice.risk_category} RISK</span>
                <span className="text-danger/50">•</span>
                <span className="text-danger">{score}</span>
              </div>
            )}
            {invoice.status === 'Escalated' && (
              <div className="flex items-center space-x-2 bg-purple-500/20 border border-purple-500/50 px-3 py-1 rounded text-xs">
                <span className="text-purple-400 font-bold uppercase">ESCALATED</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-text-dim text-xs tracking-wider">
              <div className={`w-2 h-2 rounded-full ${invoice.status === 'Reviewed' ? 'bg-neon' : invoice.status === 'Escalated' ? 'bg-purple-500' : 'bg-danger animate-pulse'}`}></div>
              <span>{invoice.status.toUpperCase()}</span>
            </div>
            <button 
              onClick={onClose}
              className="text-text-dim hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Layout */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 text-sm overflow-y-auto">
          
          {/* Left Column (Narrower) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Risk Gauge & Invoice Details Box */}
            <div className="border border-panel-border rounded-lg p-5 bg-dark-bg/50">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-white text-lg font-bold">Invoice</h3>
                  <p className="text-neon">{invoice.invoice_id}</p>
                </div>
                
                {/* Risk Gauge */}
                <div className="relative flex items-center justify-center">
                  <svg width="60" height="60" className="transform -rotate-90">
                    <circle cx="30" cy="30" r={radius} stroke="#27272a" strokeWidth="6" fill="none" />
                    <circle cx="30" cy="30" r={radius} stroke={strokeColor} strokeWidth="6" fill="none" 
                      strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000 ease-out" strokeLinecap="round" />
                  </svg>
                  <span className="absolute text-white font-bold" style={{color: strokeColor}}>{score}</span>
                </div>
              </div>

              <div className="text-right text-text-dim mb-6">
                <p>{invoice.invoice_date}</p>
                <p className="text-white">{invoice.vendor_name}</p>
              </div>

              <table className="w-full text-left mb-6">
                <thead>
                  <tr className="text-text-dim border-b border-panel-border/50">
                    <th className="pb-2 font-normal">Description</th>
                    <th className="pb-2 font-normal text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr>
                    <td className="py-3 pr-4 leading-relaxed">{invoice.description}</td>
                    <td className="py-3 text-right align-top">{formatMYR(invoice.amount_rm)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-between items-center pt-4 border-t border-panel-border/50">
                <span className="text-text-dim">Total:</span>
                <span className="text-neon text-lg font-bold">{formatMYR(invoice.amount_rm)}</span>
              </div>
            </div>

            {/* SSM Details Box */}
            <div className="border border-panel-border rounded-lg p-5 bg-dark-bg/50">
              <h4 className="text-text-dim mb-4">SSM details</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-text-dim">Reg No</span>
                  <span className="text-gray-300">{invoice.ssm_registration || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-dim">Inc. Date</span>
                  <span className="text-gray-300">{invoice.ssm_incorporated || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-dim">Status</span>
                  <span className="text-neon">Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-dim">Type</span>
                  <span className="text-gray-300">Sdn Bhd</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => navigate(`/vendor/${encodeURIComponent(invoice.vendor_name)}`)}
              className="mt-2 w-full flex items-center justify-center space-x-2 bg-panel-border hover:bg-zinc-800 text-white border border-panel-border py-3 px-4 rounded-lg transition-all"
            >
              <ExternalLink className="w-4 h-4 text-neon" />
              <span>View Full Vendor Profile</span>
            </button>

          </div>

          {/* Right Column (Wider) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* AI Analysis Box */}
            <div className="border border-panel-border rounded-lg p-6 bg-dark-bg/50 flex-1">
              <div className="flex items-center space-x-4 mb-6">
                <span className="bg-neon text-black font-bold px-3 py-1 rounded text-xs uppercase tracking-wider">
                  Claude-AI Analysis
                </span>
                <div className="h-px bg-panel-border flex-1"></div>
              </div>
              
              <div className="text-text-dim leading-relaxed mb-8">
                {loadingAi ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-3 bg-panel-border rounded w-3/4"></div>
                    <div className="h-3 bg-panel-border rounded w-5/6"></div>
                    <div className="h-3 bg-panel-border rounded w-2/3"></div>
                  </div>
                ) : (
                  <div className="space-y-4 text-white whitespace-pre-line leading-relaxed">
                    {aiExplanation || explanation}
                  </div>
                )}
              </div>

              <h4 className="text-text-dim mb-4">Risk signals</h4>
              <ul className="space-y-4 text-gray-300">
                {invoice.fraud_label === 'none' ? (
                  <li className="flex items-start space-x-3">
                    <span className="w-2 h-2 rounded-full bg-neon mt-1.5 flex-shrink-0"></span>
                    <span>No significant risk signals detected.</span>
                  </li>
                ) : (
                  invoice.fraud_label.split(',').map((label, idx) => (
                    <li key={idx} className="flex items-start space-x-3">
                      <span className="w-2 h-2 rounded-full bg-danger mt-1.5 flex-shrink-0"></span>
                      <span className="uppercase">{label.trim().replace(/_/g, ' ')}</span>
                    </li>
                  ))
                )}
                {invoice.employee_match && (
                  <li className="flex items-start space-x-3">
                    <span className="w-2 h-2 rounded-full bg-danger mt-1.5 flex-shrink-0"></span>
                    <span>Vendor address matches internal employee record</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Bottom Controls */}
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-panel-border rounded-lg p-4 bg-dark-bg/50 text-center flex flex-col justify-center">
                <span className="text-text-dim text-xs mb-1">Primary Fraud Type</span>
                <span className="text-danger uppercase">{invoice.fraud_label.split(',')[0].replace(/_/g, ' ')}</span>
              </div>
              <div className="border border-panel-border rounded-lg p-4 bg-dark-bg/50 text-center flex flex-col justify-center">
                <span className="text-text-dim text-xs mb-1">Status</span>
                <span className="text-neon font-bold uppercase">{invoice.status}</span>
              </div>
            </div>

            <div className="flex gap-4">
              {currentUser?.role === 'Auditor' && (
                <button 
                  onClick={handleEscalate}
                  disabled={invoice.status === 'Escalated' || invoice.status === 'Reviewed'}
                  className="flex-1 flex items-center justify-center space-x-2 border border-danger/30 text-danger hover:bg-danger-bg py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed outline-none cursor-pointer text-xs uppercase tracking-wider font-bold"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>{invoice.status === 'Escalated' ? 'Already Escalated' : 'Escalate to CFO'}</span>
                </button>
              )}
              {currentUser?.role === 'CFO' && (
                <>
                  <button 
                    onClick={() => {
                      // Mock freeze action
                      alert(`Payment for invoice ${invoice.invoice_id} has been suspended/frozen in the ERP pipeline.`);
                      onClose();
                    }}
                    disabled={invoice.status === 'Reviewed'}
                    className="flex-1 flex items-center justify-center space-x-2 border border-danger/30 text-danger hover:bg-danger-bg py-3 rounded-lg transition-colors outline-none cursor-pointer text-xs uppercase tracking-wider font-bold disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    <span>Freeze Payment</span>
                  </button>
                  <button 
                    onClick={handleReview}
                    disabled={invoice.status === 'Reviewed'}
                    className="flex-1 flex items-center justify-center space-x-2 bg-neon/10 border border-neon text-neon hover:bg-neon hover:text-black py-3 rounded-lg transition-colors disabled:opacity-50 outline-none cursor-pointer text-xs uppercase tracking-wider font-bold"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve & Close</span>
                  </button>
                </>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default CaseFileModal;
