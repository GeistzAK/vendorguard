import React, { useState, useRef, useMemo } from 'react';
import { Download, Upload, Loader2, Search } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Link } from 'react-router-dom';
import CaseFileModal from './CaseFileModal';
import { processAllInvoices } from '../utils/risk_logic';

const TriageTable = ({ invoices = [], setInvoices, currentUser }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('idle'); // 'idle', 'uploading', 'ocr', 'extracting', 'finalizing'
  const [scannedFileName, setScannedFileName] = useState('');
  const tableRef = useRef(null);
  const fileInputRef = useRef(null);

  // Dynamic counts for tabs
  const counts = useMemo(() => {
    let high = 0;
    let warning = 0;
    let escalated = 0;
    let reviewed = 0;

    invoices.forEach(inv => {
      if (inv.risk_category === 'Red') high++;
      if (inv.risk_category === 'Amber') warning++;
      if (inv.status === 'Escalated' || (inv.status && inv.status.startsWith('Awaiting'))) escalated++;
      if (inv.status === 'Reviewed') reviewed++;
    });

    return { all: invoices.length, high, warning, escalated, reviewed };
  }, [invoices]);

  // 1. Sort invoices so the highest risk score is always at the top, and filter by search & tab
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      inv.invoice_id.toLowerCase().includes(searchTerm.toLowerCase());
      
    if (!matchesSearch) return false;

    switch (activeFilter) {
      case 'High': return inv.risk_category === 'Red';
      case 'Warning': return inv.risk_category === 'Amber';
      case 'Escalated': return inv.status === 'Escalated' || (inv.status && inv.status.startsWith('Awaiting'));
      case 'Reviewed': return inv.status === 'Reviewed';
      case 'All':
      default: return true;
    }
  });
  const sortedInvoices = [...filteredInvoices].sort((a, b) => b.risk_score - a.risk_score);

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
        return 'bg-danger-bg hover:bg-danger-bg/80 border-l-4 border-danger';
      case 'Amber':
        return 'bg-amber-500/10 hover:bg-amber-500/20 border-l-4 border-amber-500';
      case 'Green':
      default:
        return 'bg-panel hover:bg-panel-border border-l-4 border-transparent';
    }
  };

  // Helper to assign text colors for the score badge
  const getBadgeStyle = (category) => {
    switch (category) {
      case 'Red': return 'bg-danger/20 text-danger border border-danger/50';
      case 'Amber': return 'bg-amber-500/20 text-amber-500 border border-amber-500/50';
      case 'Green': return 'bg-neon/10 text-neon border border-neon/30';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const handleExportPDF = async () => {
    if (!tableRef.current) return;
    try {
      setIsExporting(true);
      const canvas = await html2canvas(tableRef.current, {
        scale: 2, backgroundColor: '#0b0d0a',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('VendorGuard_Triage_Queue.pdf');
    } catch (error) {
      console.error('Failed to export PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const isJson = file.name.endsWith('.json');
      const isDoc = file.name.endsWith('.pdf') || file.name.endsWith('.png') || file.name.endsWith('.jpg') || file.name.endsWith('.jpeg');
      
      if (!isJson && !isDoc) {
        alert('Error: Unsupported file format. Please upload PDF, PNG, JPG, or JSON.');
        e.target.value = null;
        return;
      }

      setScannedFileName(file.name);
      setIsScanning(true);
      setScanStep('uploading');

      if (isJson) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const uploadedData = JSON.parse(event.target.result);
            if (!Array.isArray(uploadedData)) {
              alert('Error: Uploaded file must contain a JSON array of invoices.');
              setIsScanning(false);
              return;
            }
            if (uploadedData.length > 0 && !uploadedData[0].invoice_id) {
              alert('Error: Invalid invoice format. Missing invoice_id.');
              setIsScanning(false);
              return;
            }

            setTimeout(() => {
              setScanStep('ocr');
              setTimeout(() => {
                setScanStep('extracting');
                setTimeout(() => {
                  setScanStep('finalizing');
                  setTimeout(() => {
                    const existingIds = new Set(invoices.map(inv => inv.invoice_id));
                    const newInvoices = uploadedData.filter(inv => !existingIds.has(inv.invoice_id));
                    if (newInvoices.length === 0) {
                      alert('Warning: All uploaded invoices are already in the system.');
                      setIsScanning(false);
                      return;
                    }
                    const combinedInvoices = [...invoices, ...newInvoices];
                    const rescored = processAllInvoices(combinedInvoices, true);
                    setInvoices(rescored);
                    setIsScanning(false);
                    alert(`Successfully ingested and scored ${newInvoices.length} new invoices.`);
                  }, 400);
                }, 400);
              }, 400);
            }, 400);

          } catch (error) {
            alert('Error: Failed to parse JSON file.');
            console.error(error);
            setIsScanning(false);
          }
        };
        reader.readAsText(file);
      } else {
        // Simulated OCR scanning path
        setTimeout(() => {
          setScanStep('ocr');
          setTimeout(() => {
            setScanStep('extracting');
            setTimeout(() => {
              setScanStep('finalizing');
              setTimeout(() => {
                const simulatedInvoice = {
                  invoice_id: "INV-2025-0210",
                  vendor_id: "VND-010",
                  vendor_name: "Apex Logistics Sdn Bhd",
                  vendor_address: "No. 42, Jalan Bukit Bintang, 55100 Kuala Lumpur",
                  ssm_registration: "202401089221",
                  ssm_incorporated: "2024-05-10",
                  directors: ["Chong Wei Min", "Nadia binti Kassim"],
                  invoice_date: "2025-04-12",
                  description: "Express shipping and courier delivery services — Q1",
                  amount_rm: 21500,
                  po_reference: "PO-2025-0099",
                  approved_by: "EMP-003",
                  payment_submitted: "2025-04-13T10:14:00",
                  employee_match: false,
                  status: "New",
                  po_details: {
                    po_id: "PO-2025-0099",
                    po_date: "2025-03-10",
                    amount_rm: 15000,
                    items: [
                      { description: "Express shipping & courier services", quantity: 1, unit_price: 15000 }
                    ]
                  },
                  do_details: {
                    do_id: "DO-2025-0099",
                    delivery_date: "2025-04-10",
                    status: "Partially Delivered",
                    received_by: "Nurul Ain binti Zainal",
                    items: [
                      { description: "Express shipping & courier services", quantity: 0.7 }
                    ]
                  },
                  bank_details: {
                    bank_name: "Alliance Bank Malaysia Berhad",
                    account_number: "12098765431",
                    account_name: "Chong Wei Min",
                    status: "Mismatch"
                  }
                };

                const existingIds = new Set(invoices.map(inv => inv.invoice_id));
                if (existingIds.has(simulatedInvoice.invoice_id)) {
                  alert('Warning: Simulated invoice is already in the system.');
                  setIsScanning(false);
                  return;
                }

                const combinedInvoices = [...invoices, simulatedInvoice];
                const rescored = processAllInvoices(combinedInvoices, true);
                setInvoices(rescored);
                setIsScanning(false);
                alert(`OCR Ingestion Complete: Extracted invoice INV-2025-0210 from file "${file.name}". Flagged high-risk anomalies added to Triage Queue.`);
              }, 600);
            }, 600);
          }, 600);
        }, 600);
      }
      e.target.value = null; // Reset input
    }
  };

  return (
    <>
      <div className="w-full bg-panel border border-panel-border rounded-xl shadow-lg overflow-hidden font-mono">
        <div className="p-6 border-b border-panel-border flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Triage Queue</h2>
          
          <div className="flex space-x-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json,.pdf,.png,.jpg,.jpeg"
              onChange={handleFileUpload}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 bg-neon/10 text-neon hover:bg-neon hover:text-black px-4 py-2 rounded-lg transition-colors border border-neon"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Invoice</span>
            </button>

            <button 
              onClick={handleExportPDF}
              disabled={isExporting || invoices.length === 0}
              className="flex items-center space-x-2 bg-dark-bg hover:bg-black text-text-dim px-4 py-2 rounded-lg transition-colors border border-panel-border disabled:opacity-50"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Triage Filter Tabs */}
        <div className="flex border-b border-panel-border overflow-x-auto bg-dark-bg/25 text-[10px] font-bold uppercase tracking-wider">
          <button 
            onClick={() => setActiveFilter('All')}
            className={`px-6 py-3.5 border-b-2 transition-all flex items-center space-x-2 outline-none cursor-pointer ${activeFilter === 'All' ? 'border-neon text-white bg-neon/5' : 'border-transparent text-text-dim hover:text-white'}`}
          >
            <span>All Queue</span>
            <span className="px-1.5 py-0.5 rounded bg-panel-border text-[9px] text-text-dim">{counts.all}</span>
          </button>
          
          {currentUser?.role !== 'Clerk' && (
            <>
              <button 
                onClick={() => setActiveFilter('High')}
                className={`px-6 py-3.5 border-b-2 transition-all flex items-center space-x-2 outline-none cursor-pointer ${activeFilter === 'High' ? 'border-danger text-danger bg-danger/5' : 'border-transparent text-text-dim hover:text-danger'}`}
              >
                <span>Red Alerts</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] ${activeFilter === 'High' ? 'bg-danger/20 text-danger' : 'bg-panel-border text-text-dim'}`}>{counts.high}</span>
              </button>
              
              <button 
                onClick={() => setActiveFilter('Warning')}
                className={`px-6 py-3.5 border-b-2 transition-all flex items-center space-x-2 outline-none cursor-pointer ${activeFilter === 'Warning' ? 'border-amber-500 text-amber-500 bg-amber-500/5' : 'border-transparent text-text-dim hover:text-amber-500'}`}
              >
                <span>Amber Warnings</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] ${activeFilter === 'Warning' ? 'bg-amber-500/20 text-amber-500' : 'bg-panel-border text-text-dim'}`}>{counts.warning}</span>
              </button>
            </>
          )}

          <button 
            onClick={() => setActiveFilter('Escalated')}
            className={`px-6 py-3.5 border-b-2 transition-all flex items-center space-x-2 outline-none cursor-pointer ${activeFilter === 'Escalated' ? 'border-purple-500 text-purple-400 bg-purple-500/5' : 'border-transparent text-text-dim hover:text-purple-400'}`}
          >
            <span>Escalated</span>
            <span className={`px-1.5 py-0.5 rounded text-[9px] ${activeFilter === 'Escalated' ? 'bg-purple-500/20 text-purple-400' : 'bg-panel-border text-text-dim'}`}>{counts.escalated}</span>
          </button>

          <button 
            onClick={() => setActiveFilter('Reviewed')}
            className={`px-6 py-3.5 border-b-2 transition-all flex items-center space-x-2 outline-none cursor-pointer ${activeFilter === 'Reviewed' ? 'border-neon text-neon bg-neon/5' : 'border-transparent text-text-dim hover:text-neon'}`}
          >
            <span>Reviewed</span>
            <span className={`px-1.5 py-0.5 rounded text-[9px] ${activeFilter === 'Reviewed' ? 'bg-neon/20 text-neon' : 'bg-panel-border text-text-dim'}`}>{counts.reviewed}</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-panel-border bg-dark-bg/40 flex items-center space-x-3">
          <Search className="w-5 h-5 text-text-dim" />
          <input 
            type="text" 
            placeholder="Search by vendor name or invoice ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-white w-full placeholder:text-text-dim/50"
          />
        </div>
        
        <div className="overflow-x-auto" ref={tableRef}>
          <div className="p-4 bg-panel text-white text-xl font-bold mb-2 hidden" id="pdf-header">
            VendorGuard Triage Report
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-panel-border/30 text-text-dim uppercase text-xs tracking-wider">
              <tr>
                <th className="px-6 py-4 font-normal">Invoice ID</th>
                <th className="px-6 py-4 font-normal">Date</th>
                <th className="px-6 py-4 font-normal">Vendor</th>
                <th className="px-6 py-4 font-normal">Amount (RM)</th>
                {currentUser?.role !== 'Clerk' && <th className="px-6 py-4 font-normal">Fraud Signal</th>}
                <th className="px-6 py-4 font-normal text-right">
                  {currentUser?.role === 'Clerk' ? 'Status' : 'Risk Score'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-border/50">
              {sortedInvoices.map((inv) => (
                <tr 
                  key={inv.invoice_id} 
                  onClick={() => setSelectedInvoice(inv)}
                  className={`cursor-pointer transition-colors ${currentUser?.role === 'Clerk' ? 'bg-panel hover:bg-panel-border border-l-4 border-transparent' : getRowStyle(inv.risk_category)} group`}
                >
                  <td className="px-6 py-4 font-medium text-white">
                    <div className="flex items-center space-x-2">
                      <span>{inv.invoice_id}</span>
                      {currentUser?.role !== 'Clerk' && inv.status !== 'New' && (
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          inv.status === 'Escalated' 
                            ? 'bg-purple-500/25 text-purple-400 border border-purple-500/30' 
                            : inv.status && inv.status.startsWith('Awaiting')
                            ? 'bg-amber-500/25 text-amber-500 border border-amber-500/30 animate-pulse'
                            : 'bg-neon/10 text-neon border border-neon/30'
                        }`}>
                          {inv.status}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-text-dim">{inv.invoice_date}</td>
                  <td className="px-6 py-4 text-gray-300 group-hover:text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                    <Link to={`/vendor/${encodeURIComponent(inv.vendor_name)}`} className="hover:text-neon hover:underline">
                      {inv.vendor_name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-white font-mono">{formatMYR(inv.amount_rm)}</td>
                  {currentUser?.role !== 'Clerk' && (
                    <td className="px-6 py-4 text-text-dim uppercase text-xs">
                      {inv.fraud_label.replace(/_/g, ' ')}
                    </td>
                  )}
                  <td className="px-6 py-4 text-right font-mono">
                    {currentUser?.role === 'Clerk' ? (
                      <span className="px-3 py-1 rounded-full font-bold text-xs bg-panel-border text-gray-400 border border-panel-border/30">
                        {inv.status}
                      </span>
                    ) : (
                      <span className={`px-3 py-1 rounded-full font-bold text-xs ${getBadgeStyle(inv.risk_category)}`}>
                        {Math.round(inv.risk_score)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {sortedInvoices.length === 0 && (
                <tr>
                  <td colSpan={currentUser?.role === 'Clerk' ? '5' : '6'} className="p-8 text-center text-text-dim">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isScanning && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center font-mono animate-in fade-in duration-200">
          <div className="bg-panel border border-panel-border rounded-xl p-8 max-w-md w-full shadow-2xl text-center space-y-6">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-neon/20"></div>
              <div className="absolute inset-0 rounded-full border-4 border-neon border-t-transparent animate-spin"></div>
              <Upload className="w-6 h-6 text-neon absolute inset-0 m-auto" />
            </div>
            
            <div>
              <h3 className="text-white text-lg font-bold">Document Ingestion Engine</h3>
              <p className="text-text-dim text-xs mt-1 truncate">Parsing: {scannedFileName}</p>
            </div>

            <div className="bg-black/60 rounded border border-panel-border p-4 text-left font-mono text-[10px] text-zinc-400 leading-relaxed space-y-2 min-h-[120px]">
              <div className={scanStep === 'uploading' || scanStep === 'ocr' || scanStep === 'extracting' || scanStep === 'finalizing' ? 'text-neon animate-pulse' : 'text-zinc-500'}>
                📡 Ingesting document file stream...
              </div>
              <div className={scanStep === 'ocr' || scanStep === 'extracting' || scanStep === 'finalizing' ? 'text-neon animate-pulse' : 'text-zinc-500'}>
                🔍 Running OCR layout parsing...
              </div>
              <div className={scanStep === 'extracting' || scanStep === 'finalizing' ? 'text-neon animate-pulse' : 'text-zinc-500'}>
                🤖 Matching PO, DO and SSM registry entities...
              </div>
              <div className={scanStep === 'finalizing' ? 'text-neon font-bold animate-pulse' : 'text-zinc-500'}>
                ✅ Success: Fraud risk assessment scoring complete.
              </div>
            </div>
          </div>
        </div>
      )}

      <CaseFileModal 
        invoice={selectedInvoice} 
        onClose={() => setSelectedInvoice(null)} 
        invoices={invoices}
        setInvoices={setInvoices}
        currentUser={currentUser}
      />
    </>
  );
};

export default TriageTable;