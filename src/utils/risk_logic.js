// 1. Cleaned up the import (Vite handles JSON natively)
import vendors from '../data/vendors.json';

const invoiceVendors = vendors.invoices;
const invoiceHistory = vendors.vendor_risk_history;

// ==========================================
// HELPER TOOLS (Internal, no export needed)
// ==========================================

function getDaysDifference(dateString1, dateString2) {
  const date1 = new Date(dateString1);
  const date2 = new Date(dateString2);
  const diffTime = Math.abs(date1 - date2); 
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
}

function getLevenshteinDistance(a, b) {
    const matrix = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,    
                matrix[i][j - 1] + 1,    
                matrix[i - 1][j - 1] + cost 
            );
        }
    }
    return matrix[a.length][b.length];
}

// ==========================================
// SCORING ENGINE (Internal, no export needed)
// ==========================================

function startProcessInvoice(invoiceArray) {
    const today = new Date().toISOString().split('T')[0]; 

    return invoiceArray.map(invoice => {
        let score = 0;
        const invoiceValidation = new Date(invoice.invoice_date) < new Date(invoice.ssm_incorporated);
        const vendorAge = getDaysDifference(today, invoice.ssm_incorporated);

        // 1. Shell company detection
        if (invoiceValidation || vendorAge < 90 || invoice.employee_match) { 
            score = score + 60; 
        }

        // 2. Invoice splitting detection
        const vendorInvoices = invoiceArray.filter(historical => 
            historical.vendor_name === invoice.vendor_name &&
            historical.amount_rm >= vendors.approval_threshold/3 && 
            historical.amount_rm < vendors.approval_threshold
        );

        let isPartOfSplit = false;
        vendorInvoices.sort((a, b) => new Date(a.invoice_date) - new Date(b.invoice_date));
        
        for (let i = 0; i <= vendorInvoices.length - 3; i++) {
            const firstInvoice = vendorInvoices[i];
            const thirdInvoice = vendorInvoices[i + 2];
            
            const trueSpan = getDaysDifference(firstInvoice.invoice_date, thirdInvoice.invoice_date);
            
            if (trueSpan <= 14) {
                const holdsFirst = invoice.invoice_id === firstInvoice.invoice_id;
                const holdsSecond = invoice.invoice_id === vendorInvoices[i + 1].invoice_id;
                const holdsThird = invoice.invoice_id === thirdInvoice.invoice_id;
                
                if (holdsFirst || holdsSecond || holdsThird) {
                    isPartOfSplit = true;
                    break; 
                }
            }
        }
        if (isPartOfSplit) {
            score = score + 40; 
        }

        // 3. Fuzzy duplicate detection
        const isFuzzyDuplicate = invoiceArray.some(other => {
            if (other.invoice_id === invoice.invoice_id) return false;

            const nameDistance = getLevenshteinDistance(invoice.vendor_name.toLowerCase(), other.vendor_name.toLowerCase());
            const maxLength = Math.max(invoice.vendor_name.length, other.vendor_name.length);
            const isNameSimilar = (1 - (nameDistance / maxLength)) >= 0.85;

            const lowerBound = invoice.amount_rm * 0.98;
            const upperBound = invoice.amount_rm * 1.02;
            const isAmountSimilar = other.amount_rm >= lowerBound && other.amount_rm <= upperBound;

            const daysBetween = getDaysDifference(invoice.invoice_date, other.invoice_date);
            const isDateNear = daysBetween <= 7;

            return isNameSimilar && isAmountSimilar && isDateNear;
        });

        if (isFuzzyDuplicate) {
            score = score + 30;
        }
        
        return {...invoice, risk_score: score};
    });
}

// ==========================================
// CATEGORIZATION ENGINE (Internal)
// ==========================================

function getCategorizeRisk(invoiceArray, addHistory) {
    return invoiceArray.map(invoice => {
        let riskCategory = '';
        const history = invoiceHistory[invoice.vendor_id] || [];
        let avgHistoricalScore = 0;
        
        if (addHistory && history.length > 0) {
            const sum = history.reduce((acc, entry) => acc + entry.risk_score, 0);
            avgHistoricalScore = sum / history.length;
        }
        
        const blendedScore = Math.min(100, invoice.risk_score + (avgHistoricalScore * 0.48)); 
        
        if (blendedScore >= 75) {
            riskCategory = 'Red';
        } else if (blendedScore >= 40) {
            riskCategory = 'Amber';
        } else {
            riskCategory = 'Green';
        }
        
        return {...invoice, risk_score: blendedScore, risk_category: riskCategory};
    });
}


// ==========================================
// THE SINGLE EXPORT FOR YOUR REACT APP
// ==========================================

export function processAllInvoices(addHistory) {
    // 1. Run the raw data through the scoring engine
    const scoredInvoices = startProcessInvoice(invoiceVendors);
    
    // 2. Pass the scored data through the categorization engine
    const finalizedInvoices = getCategorizeRisk(scoredInvoices, addHistory);
    
    // 3. Return the fully processed array back to React
    return finalizedInvoices;
}