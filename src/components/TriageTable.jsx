import React, { useState, useRef } from 'react';
import { Download, Upload, Loader2, Search } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Link } from 'react-router-dom';
import CaseFileModal from './CaseFileModal';
import { processAllInvoices } from '../utils/risk_logic';

const TriageTable = ({ invoices = [], setInvoices }) => {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const tableRef = useRef(null);
  const fileInputRef = useRef(null);

  // 1. Sort invoices so the highest risk score is always at the top, and filter by search
  const filteredInvoices = invoices.filter(inv => 
    inv.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.invoice_id.toLowerCase().includes(searchTerm.toLowerCase())
  );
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
      if (!file.name.endsWith('.json')) {
        alert('Error: VendorGuard prototype currently only supports ingestion of structured .json invoice files.');
        e.target.value = null; // Reset input
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const uploadedData = JSON.parse(event.target.result);
          
          // Basic validation
          if (!Array.isArray(uploadedData)) {
            alert('Error: Uploaded file must contain a JSON array of invoices.');
            return;
          }
          if (uploadedData.length > 0 && !uploadedData[0].invoice_id) {
            alert('Error: Invalid invoice format. Missing invoice_id.');
            return;
          }

          // Duplicate prevention
          const existingIds = new Set(invoices.map(inv => inv.invoice_id));
          const newInvoices = uploadedData.filter(inv => !existingIds.has(inv.invoice_id));
          
          if (newInvoices.length === 0) {
            alert('Warning: All uploaded invoices are already in the system.');
            return;
          }

          // Merge and re-score
          const combinedInvoices = [...invoices, ...newInvoices];
          const rescored = processAllInvoices(combinedInvoices, true);
          setInvoices(rescored);
          
          alert(`Successfully ingested ${newInvoices.length} new invoices.`);
        } catch (error) {
          alert('Error: Failed to parse JSON file.');
          console.error(error);
        }
      };
      reader.readAsText(file);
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
              accept=".json"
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

        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-panel-border bg-dark-bg/50 flex items-center space-x-3">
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
                <th className="px-6 py-4 font-normal">Fraud Signal</th>
                <th className="px-6 py-4 font-normal text-right">Risk Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-border/50">
              {sortedInvoices.map((inv) => (
                <tr 
                  key={inv.invoice_id} 
                  onClick={() => setSelectedInvoice(inv)}
                  className={`cursor-pointer transition-colors ${getRowStyle(inv.risk_category)} group`}
                >
                  <td className="px-6 py-4 font-medium text-white">{inv.invoice_id}</td>
                  <td className="px-6 py-4 text-text-dim">{inv.invoice_date}</td>
                  <td className="px-6 py-4 text-gray-300 group-hover:text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                    <Link to={`/vendor/${encodeURIComponent(inv.vendor_name)}`} className="hover:text-neon hover:underline">
                      {inv.vendor_name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-white font-mono">{formatMYR(inv.amount_rm)}</td>
                  <td className="px-6 py-4 text-text-dim uppercase text-xs">
                    {inv.fraud_label.replace(/_/g, ' ')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-3 py-1 rounded-full font-bold text-xs ${getBadgeStyle(inv.risk_category)}`}>
                      {Math.round(inv.risk_score)}
                    </span>
                  </td>
                </tr>
              ))}
              {sortedInvoices.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-text-dim">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CaseFileModal 
        invoice={selectedInvoice} 
        onClose={() => setSelectedInvoice(null)} 
      />
    </>
  );
};

export default TriageTable;