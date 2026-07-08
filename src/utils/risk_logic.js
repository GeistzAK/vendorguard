// 1. Cleaned up the import (Vite handles JSON natively)
import vendors from '../data/vendors.json';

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
    return invoiceArray.map(invoice => {
        let score = 0;
        let labels = [];
        const invoiceValidation = new Date(invoice.invoice_date) < new Date(invoice.ssm_incorporated);
        const vendorAge = getDaysDifference(invoice.invoice_date, invoice.ssm_incorporated);

        // 1. Shell company detection (+50 pts)
        if (invoiceValidation || vendorAge < 90 || invoice.employee_match) { 
            score += 50; 
            labels.push('shell_company');
        }

        // 2. Invoice splitting / Rapid repetitive invoicing (+40 pts)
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
        if (isPartOfSplit || invoice.prior_invoices_last_14_days >= 2) {
            score += 40; 
            if (!labels.includes('invoice_splitting')) labels.push('invoice_splitting');
        }

        // 3. Fuzzy duplicate detection (+30 pts)
        const isFuzzyDuplicate = invoiceArray.some(other => {
            if (other.invoice_id === invoice.invoice_id) return false;

            const nameDistance = getLevenshteinDistance(invoice.vendor_name.toLowerCase(), other.vendor_name.toLowerCase());
            const maxLength = Math.max(invoice.vendor_name.length, other.vendor_name.length);
            const isNameSimilar = (1 - (nameDistance / maxLength)) >= 0.85;

            // Updated fuzzy constraints: amount within RM 500, date within 30 days
            const amountDiff = Math.abs(invoice.amount_rm - other.amount_rm);
            const isAmountSimilar = amountDiff <= 500;

            const daysBetween = getDaysDifference(invoice.invoice_date, other.invoice_date);
            const isDateNear = daysBetween <= 30;

            return isNameSimilar && isAmountSimilar && isDateNear;
        });

        if (isFuzzyDuplicate) {
            score += 30;
            labels.push('fuzzy_duplicate');
        }

        // 4. Weekend Submission (+20 pts)
        const invDateObj = new Date(invoice.invoice_date);
        const dayOfWeek = invDateObj.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            score += 20;
            labels.push('weekend_submission');
        }

        // 5. Threshold Hugging (+30 pts)
        if (invoice.amount_rm >= vendors.approval_threshold * 0.9 && invoice.amount_rm <= vendors.approval_threshold) {
            score += 30;
            labels.push('threshold_hugging');
        }

        // 6. Three-Way Match Verification (+35 pts)
        let hasThreeWayMismatch = false;
        if (invoice.po_details) {
            // Check PO vs Invoice amount
            if (invoice.amount_rm !== invoice.po_details.amount_rm) {
                hasThreeWayMismatch = true;
            }
        }
        if (invoice.do_details) {
            // Check DO delivery status
            if (invoice.do_details.status !== 'Fully Delivered') {
                hasThreeWayMismatch = true;
            }
            // Check DO date vs Invoice date (Invoice should not pre-date delivery)
            if (new Date(invoice.invoice_date) < new Date(invoice.do_details.delivery_date)) {
                hasThreeWayMismatch = true;
            }
        }
        if (hasThreeWayMismatch) {
            score += 35;
            labels.push('three_way_mismatch');
        }

        // 7. Bank Details Verification (+40 pts)
        if (invoice.bank_details) {
            const hasBankMismatch = 
                invoice.bank_details.status === 'Mismatch' || 
                invoice.bank_details.account_name.toLowerCase().trim() !== invoice.vendor_name.toLowerCase().trim();
            if (hasBankMismatch) {
                score += 40;
                labels.push('bank_verification_failed');
            }
        }
        
        // Ensure status field exists
        const currentStatus = invoice.status || 'New';
        const finalLabel = labels.length > 0 ? labels.join(', ') : 'none';

        return {...invoice, risk_score: score, fraud_label: finalLabel, status: currentStatus};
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
        
        // Cap the total score at 100
        const rawScore = invoice.risk_score + (avgHistoricalScore * 0.48);
        const blendedScore = Math.min(100, Math.round(rawScore));
        
        if (blendedScore >= 75) {
            riskCategory = 'Red';
        } else if (blendedScore >= 40) {
            riskCategory = 'Amber';
        } else {
            riskCategory = 'Green';
        }

        // If marked as reviewed, override category to Green visually
        if (invoice.status === 'Reviewed') {
            riskCategory = 'Green';
        }
        
        return {...invoice, risk_score: blendedScore, risk_category: riskCategory};
    });
}


// ==========================================
// THE SINGLE EXPORT FOR YOUR REACT APP
// ==========================================

export function processAllInvoices(customInvoices, addHistory = true) {
    const dataToProcess = customInvoices || vendors.invoices;
    // 1. Run the raw data through the scoring engine
    const scoredInvoices = startProcessInvoice(dataToProcess);
    
    // 2. Pass the scored data through the categorization engine
    const finalizedInvoices = getCategorizeRisk(scoredInvoices, addHistory);
    
    // 3. Return the fully processed array back to React
    return finalizedInvoices;
}