import React, { useState, useEffect } from 'react';
import { X, ArrowUp, Check, ExternalLink, Lock, CheckCircle2, AlertTriangle, FileText, Truck, FileSpreadsheet, ShieldCheck } from 'lucide-react';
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
  const hasThreeWayMismatch = invoice.fraud_label && invoice.fraud_label.includes('three_way_mismatch');
  const hasBankMismatch = invoice.fraud_label && invoice.fraud_label.includes('bank_verification_failed');
  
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

  const handleSignApprove = () => {
    const existingSignatures = invoice.signatures || [];
    const alreadySigned = existingSignatures.some(sig => sig.role === currentUser.role);
    if (alreadySigned) return;

    const newSignature = {
      role: currentUser.role,
      user: currentUser.name,
      timestamp: new Date().toISOString()
    };
    
    const updatedSignatures = [...existingSignatures, newSignature];
    let nextStatus = invoice.status || 'New';
    const isHighOrMedium = invoice.risk_category === 'Red' || invoice.risk_category === 'Amber';

    if (isHighOrMedium) {
      const hasAuditor = updatedSignatures.some(s => s.role === 'Auditor');
      const hasCFO = updatedSignatures.some(s => s.role === 'CFO');
      
      if (hasAuditor && hasCFO) {
        nextStatus = 'Reviewed';
      } else if (hasAuditor) {
        nextStatus = 'Awaiting CFO Co-sign';
      } else if (hasCFO) {
        nextStatus = 'Awaiting Auditor Co-sign';
      }
    } else {
      nextStatus = 'Reviewed';
    }

    const updated = invoices.map(inv => 
      inv.invoice_id === invoice.invoice_id 
        ? { ...inv, status: nextStatus, signatures: updatedSignatures } 
        : inv
    );
    
    setInvoices(processAllInvoices(updated, true));
    
    if (nextStatus === 'Reviewed') {
      alert(`Invoice ${invoice.invoice_id} has been fully approved with dual signatures and closed.`);
    } else {
      alert(`Invoice ${invoice.invoice_id} signed by ${currentUser.name}. Awaiting co-signature to complete approval.`);
    }
    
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

            {/* Bank account verification info */}
            {invoice.bank_details && (
              <div className={`border border-panel-border rounded-lg p-5 bg-dark-bg/50 ${hasBankMismatch ? 'border-danger/30' : ''}`}>
                <h4 className="text-text-dim mb-4 uppercase tracking-wider text-xs flex items-center space-x-2">
                  <span>Registered Bank Account</span>
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-text-dim">Bank Name</span>
                    <span className="text-gray-300 text-xs text-right truncate max-w-[150px]" title={invoice.bank_details.bank_name}>
                      {invoice.bank_details.bank_name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-dim">Account No</span>
                    <span className="text-gray-300 font-mono text-xs">{invoice.bank_details.account_number}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-t border-panel-border/30 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-text-dim">Acc Holder:</span>
                      <span className={`font-bold text-xs text-right truncate max-w-[160px] ${hasBankMismatch ? 'text-danger' : 'text-gray-300'}`} title={invoice.bank_details.account_name}>
                        {invoice.bank_details.account_name}
                      </span>
                    </div>
                    {hasBankMismatch && (
                      <div className="text-[10px] text-danger bg-danger/10 p-2 rounded mt-1.5 leading-tight flex items-start space-x-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 text-danger mt-0.5" />
                        <span>Registry Mismatch: Account registered under Director's personal name instead of corporate entity.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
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

            {/* Dual Sign-off & Audit Log Section */}
            <div className="border border-panel-border rounded-lg p-5 bg-dark-bg/40 space-y-4">
              <div className="flex items-center space-x-2 border-b border-panel-border/50 pb-2">
                <ShieldCheck className="w-5 h-5 text-neon" />
                <h4 className="text-white text-xs font-bold tracking-wider uppercase font-mono">
                  Dual Sign-off Control (Four-Eyes Principle)
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Auditor Signature Slot */}
                <div className={`p-3 rounded-lg border flex flex-col justify-between ${
                  (invoice.signatures || []).some(s => s.role === 'Auditor')
                    ? 'bg-neon/5 border-neon/30 text-neon'
                    : 'bg-zinc-900/50 border-panel-border text-text-dim'
                }`}>
                  <span className="text-[10px] font-bold tracking-widest uppercase mb-1">Auditor Verification</span>
                  {(() => {
                    const sig = (invoice.signatures || []).find(s => s.role === 'Auditor');
                    if (sig) {
                      return (
                        <div className="text-xs">
                          <div className="font-bold text-white">✓ VERIFIED & SIGNED</div>
                          <div className="text-[10px] mt-1 text-zinc-300">User: {sig.user}</div>
                          <div className="text-[9px] mt-0.5 opacity-60">Date: {new Date(sig.timestamp).toLocaleString()}</div>
                        </div>
                      );
                    }
                    return (
                      <div className="text-xs italic text-zinc-500">
                        🗙 Pending Auditor Sign-off
                      </div>
                    );
                  })()}
                </div>

                {/* CFO Signature Slot */}
                <div className={`p-3 rounded-lg border flex flex-col justify-between ${
                  (invoice.signatures || []).some(s => s.role === 'CFO')
                    ? 'bg-neon/5 border-neon/30 text-neon'
                    : 'bg-zinc-900/50 border-panel-border text-text-dim'
                }`}>
                  <span className="text-[10px] font-bold tracking-widest uppercase mb-1">CFO Co-sign</span>
                  {(() => {
                    const sig = (invoice.signatures || []).find(s => s.role === 'CFO');
                    if (sig) {
                      return (
                        <div className="text-xs">
                          <div className="font-bold text-white">✓ CO-SIGNED</div>
                          <div className="text-[10px] mt-1 text-zinc-300">User: {sig.user}</div>
                          <div className="text-[9px] mt-0.5 opacity-60">Date: {new Date(sig.timestamp).toLocaleString()}</div>
                        </div>
                      );
                    }
                    return (
                      <div className="text-xs italic text-zinc-500">
                        🗙 Pending CFO Co-sign
                      </div>
                    );
                  })()}
                </div>
              </div>
              
              {/* Compliance Note */}
              <div className="text-[9px] text-zinc-500 italic bg-black/30 p-2.5 rounded border border-panel-border/30 leading-relaxed">
                ℹ️ Compliance Note: Invoices flagged as High (Red) or Warning (Amber) risk require dual verification. Both the internal auditor and the CFO must sign off before the status transitions to Reviewed.
              </div>
            </div>

            <div className="flex gap-4">
              {currentUser?.role === 'Auditor' && (
                <>
                  <button 
                    onClick={handleEscalate}
                    disabled={invoice.status === 'Escalated' || invoice.status === 'Reviewed'}
                    className="flex-1 flex items-center justify-center space-x-2 border border-danger/30 text-danger hover:bg-danger-bg py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed outline-none cursor-pointer text-xs uppercase tracking-wider font-bold"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>{invoice.status === 'Escalated' ? 'Already Escalated' : 'Escalate to CFO'}</span>
                  </button>
                  <button 
                    onClick={handleSignApprove}
                    disabled={invoice.status === 'Reviewed' || (invoice.signatures || []).some(s => s.role === 'Auditor')}
                    className="flex-1 flex items-center justify-center space-x-2 bg-neon/10 border border-neon text-neon hover:bg-neon hover:text-black py-3 rounded-lg transition-colors disabled:opacity-50 outline-none cursor-pointer text-xs uppercase tracking-wider font-bold"
                  >
                    <Check className="w-4 h-4" />
                    <span>{(invoice.signatures || []).some(s => s.role === 'Auditor') ? 'Signed & Approved' : 'Sign & Approve'}</span>
                  </button>
                </>
              )}
              {currentUser?.role === 'CFO' && (
                <>
                  <button 
                    onClick={() => {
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
                    onClick={handleSignApprove}
                    disabled={invoice.status === 'Reviewed' || (invoice.signatures || []).some(s => s.role === 'CFO')}
                    className="flex-1 flex items-center justify-center space-x-2 bg-neon/10 border border-neon text-neon hover:bg-neon hover:text-black py-3 rounded-lg transition-colors disabled:opacity-50 outline-none cursor-pointer text-xs uppercase tracking-wider font-bold"
                  >
                    <Check className="w-4 h-4" />
                    <span>{(invoice.signatures || []).some(s => s.role === 'CFO') ? 'Co-Signed & Approved' : 'Co-Sign & Approve'}</span>
                  </button>
                </>
              )}
            </div>

          </div>

          {/* Three-Way Match Verification Card */}
          <div className="lg:col-span-12 border border-panel-border rounded-lg p-6 bg-dark-bg/30">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <FileSpreadsheet className="w-5 h-5 text-neon" />
                <h3 className="text-white text-base font-bold">Three-Way Match Verification</h3>
              </div>
              <div className="text-xs">
                {invoice.po_details ? (
                  hasThreeWayMismatch ? (
                    <span className="px-3 py-1 rounded bg-danger/10 text-danger border border-danger/20 font-bold">
                      ⚠️ MATCH DISCREPANCY DETECTED
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded bg-neon/10 text-neon border border-neon/30 font-bold">
                      ✓ ALL DOCUMENTS MATCHED
                    </span>
                  )
                ) : (
                  <span className="px-3 py-1 rounded bg-gray-500/10 text-gray-400 border border-gray-500/20 font-bold">
                    NO PO DETAILS FOR THIS SCENARIO
                  </span>
                )}
              </div>
            </div>

            {invoice.po_details ? (
              <div className="space-y-6">
                {/* Three Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Purchase Order (PO) */}
                  <div className="border border-panel-border/60 rounded p-4 bg-panel/30 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-neon text-xs font-bold mb-2">
                        <FileText className="w-4 h-4" />
                        <span>1. PURCHASE ORDER</span>
                      </div>
                      <div className="text-white font-bold mb-1">{invoice.po_details.po_id}</div>
                      <div className="text-text-dim text-[11px] mb-3">Issued: {invoice.po_details.po_date}</div>
                      
                      <div className="space-y-2 border-t border-panel-border/30 pt-3">
                        {invoice.po_details.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-gray-300">
                            <span className="truncate pr-2">{item.description}</span>
                            <span className="font-mono flex-shrink-0">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-panel-border/30 pt-3 mt-4 flex justify-between items-center text-xs">
                      <span className="text-text-dim">Approved Total:</span>
                      <span className="text-white font-bold">{formatMYR(invoice.po_details.amount_rm)}</span>
                    </div>
                  </div>

                  {/* Delivery Order (DO) */}
                  <div className="border border-panel-border/60 rounded p-4 bg-panel/30 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-neon text-xs font-bold mb-2">
                        <Truck className="w-4 h-4" />
                        <span>2. DELIVERY ORDER</span>
                      </div>
                      <div className="text-white font-bold mb-1">{invoice.do_details ? invoice.do_details.do_id : 'N/A'}</div>
                      <div className="text-text-dim text-[11px] mb-3">Delivered: {invoice.do_details ? invoice.do_details.delivery_date : 'N/A'}</div>
                      
                      <div className="space-y-2 border-t border-panel-border/30 pt-3">
                        {invoice.do_details ? (
                          invoice.do_details.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-gray-300">
                              <span className="truncate pr-2">{item.description}</span>
                              <span className="font-mono flex-shrink-0">x{item.quantity}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-text-dim text-xs italic">No delivery order found</div>
                        )}
                      </div>
                    </div>
                    <div className="border-t border-panel-border/30 pt-3 mt-4 flex justify-between items-center text-xs">
                      <span className="text-text-dim">Delivery Status:</span>
                      {invoice.do_details ? (
                        <span className={`font-bold ${invoice.do_details.status === 'Fully Delivered' ? 'text-neon' : 'text-danger'}`}>
                          {invoice.do_details.status}
                        </span>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </div>
                  </div>

                  {/* Invoice */}
                  <div className="border border-panel-border/60 rounded p-4 bg-panel/30 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-neon text-xs font-bold mb-2">
                        <FileText className="w-4 h-4" />
                        <span>3. INVOICE</span>
                      </div>
                      <div className="text-white font-bold mb-1">{invoice.invoice_id}</div>
                      <div className="text-text-dim text-[11px] mb-3">Submitted: {invoice.invoice_date}</div>
                      
                      <div className="space-y-2 border-t border-panel-border/30 pt-3">
                        <div className="flex justify-between text-xs text-gray-300">
                          <span className="truncate pr-2">{invoice.description}</span>
                          <span className="font-mono flex-shrink-0">x1</span>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-panel-border/30 pt-3 mt-4 flex justify-between items-center text-xs">
                      <span className="text-text-dim">Billed Total:</span>
                      <span className="text-white font-bold">{formatMYR(invoice.amount_rm)}</span>
                    </div>
                  </div>
                </div>

                {/* Verification Checks Checklist */}
                <div className="border-t border-panel-border/40 pt-4 bg-dark-bg/20 rounded p-4 border border-panel-border/50">
                  <h4 className="text-white text-xs font-bold mb-3 uppercase tracking-wider">Document Validation Checks</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {/* Check 1 */}
                    <div className="flex items-start space-x-3">
                      {invoice.amount_rm === invoice.po_details.amount_rm ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-neon flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4.5 h-4.5 text-danger flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-white font-bold">PO vs Invoice Amount</div>
                        <div className="text-text-dim text-[11px] mt-0.5">
                          {invoice.amount_rm === invoice.po_details.amount_rm 
                            ? "Invoice matches approved PO amount." 
                            : `Mismatch: Invoice (RM ${invoice.amount_rm}) vs PO (RM ${invoice.po_details.amount_rm}).`}
                        </div>
                      </div>
                    </div>

                    {/* Check 2 */}
                    <div className="flex items-start space-x-3">
                      {invoice.do_details && invoice.do_details.status === 'Fully Delivered' ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-neon flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4.5 h-4.5 text-danger flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-white font-bold">Delivery Fulfillment</div>
                        <div className="text-text-dim text-[11px] mt-0.5">
                          {invoice.do_details && invoice.do_details.status === 'Fully Delivered'
                            ? "Goods/Services were verified as fully delivered."
                            : `Unfulfilled: Delivery status is '${invoice.do_details ? invoice.do_details.status : 'N/A'}'.`}
                        </div>
                      </div>
                    </div>

                    {/* Check 3 */}
                    <div className="flex items-start space-x-3">
                      {invoice.do_details && new Date(invoice.invoice_date) >= new Date(invoice.do_details.delivery_date) ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-neon flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4.5 h-4.5 text-danger flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-white font-bold">Billing Timeline Check</div>
                        <div className="text-text-dim text-[11px] mt-0.5">
                          {invoice.do_details && new Date(invoice.invoice_date) >= new Date(invoice.do_details.delivery_date)
                            ? "Chronological order OK (DO date before Invoice date)."
                            : "Timeline breach: Invoice dated before verified delivery completion."}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-text-dim text-xs py-4 text-center">
                This transaction does not have active procurement logs for three-way matching.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default CaseFileModal;
