import OpenAI from 'openai';

// Initialize the OpenAI client.
// Note: In a real production app, this should be called from a secure backend.
// For this prototype, we're passing it from Vite's environment variables.
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'dummy_key',
  dangerouslyAllowBrowser: true // Required since we are calling from the frontend
});

export const generateCaseFileExplanation = async (invoiceData) => {
  // Extract match and bank info for the prompt
  const poAmount = invoiceData.po_details ? invoiceData.po_details.amount_rm : 'N/A';
  const doStatus = invoiceData.do_details ? invoiceData.do_details.status : 'N/A';
  const doDate = invoiceData.do_details ? invoiceData.do_details.delivery_date : 'N/A';
  const bankAccountName = invoiceData.bank_details ? invoiceData.bank_details.account_name : 'N/A';
  const bankStatus = invoiceData.bank_details ? invoiceData.bank_details.status : 'N/A';

  const prompt = `
You are an expert fraud investigator and auditor. Analyze the following vendor invoice data and provide a plain-English "Case File" explanation of the risk factors.

Vendor Name: ${invoiceData.vendor_name}
Invoice ID: ${invoiceData.invoice_id}
Invoice Date: ${invoiceData.invoice_date}
Amount (MYR): ${invoiceData.amount_rm}
Risk Score: ${Math.round(invoiceData.risk_score)}/100
Risk Category: ${invoiceData.risk_category}
Fraud Signal Labels: ${invoiceData.fraud_label}

Three-Way Match Details:
- Purchase Order Amount: RM ${poAmount}
- Delivery Order Status: ${doStatus}
- Delivery Order Date: ${doDate}

Bank Details Verification Details:
- Bank Account Registered Name: ${bankAccountName}
- Live Bank Database Status: ${bankStatus}

Please provide a concise, 3-paragraph explanation:
1. Executive Summary: State the overall risk level and the primary reason for concern.
2. Key Anomalies: Highlight the specific data points that triggered the risk score (specifically detailing three-way mismatches or bank account discrepancies if applicable, in addition to weekend submissions, shell company indicators, or threshold hugging).
3. Recommended Action: What should the CFO or auditor do next?

Keep the tone professional and analytical.
  `;

  try {
    // If we don't have a real API key, simulate a high-fidelity dynamic response for testing UI
    if (!import.meta.env.VITE_OPENAI_API_KEY) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const labels = invoiceData.fraud_label ? invoiceData.fraud_label.split(',').map(s => s.trim()) : [];
          
          let execSummary = `**Executive Summary**\nThis case file has been classified as **${invoiceData.risk_category} Risk** (Score: ${Math.round(invoiceData.risk_score)}/100) due to `;
          let keyAnomalies = `**Key Anomalies**\n`;
          let recAction = `**Recommended Action**\n`;

          if (labels.includes('three_way_mismatch') || labels.includes('bank_verification_failed')) {
            execSummary += "critical control breaches identified in procurement matching and bank details verification.";
          } else if (labels.includes('shell_company') || labels.includes('employee_address_match')) {
            execSummary += "high-probability compliance risks, specifically vendor-employee relationships or shell company indicators.";
          } else if (labels.includes('invoice_splitting')) {
            execSummary += "patterns of rapid, repetitive invoicing suggesting an attempt to bypass internal approval thresholds.";
          } else {
            execSummary += "general compliance evaluation. No critical fraud signatures are present, though standard checks apply.";
          }

          // Build anomalies
          if (labels.length === 0 || invoiceData.fraud_label === 'none') {
            keyAnomalies += "The invoice details conform to standard operational parameters. The Three-Way Match is verified, and the corporate bank account matches SSM records.";
            recAction += "Approved for standard payment processing in the ERP queue.";
          } else {
            let list = [];
            if (labels.includes('three_way_mismatch')) {
              let mismatchDetails = [];
              if (invoiceData.po_details && invoiceData.amount_rm !== invoiceData.po_details.amount_rm) {
                mismatchDetails.push(`invoice amount (RM ${invoiceData.amount_rm}) does not match PO approved amount (RM ${invoiceData.po_details.amount_rm})`);
              }
              if (invoiceData.do_details && invoiceData.do_details.status !== 'Fully Delivered') {
                mismatchDetails.push(`delivery order status is '${invoiceData.do_details.status}' instead of Fully Delivered`);
              }
              if (invoiceData.do_details && new Date(invoiceData.invoice_date) < new Date(invoiceData.do_details.delivery_date)) {
                mismatchDetails.push(`the invoice date (${invoiceData.invoice_date}) pre-dates physical delivery completion (${invoiceData.do_details.delivery_date})`);
              }
              list.push(`**Three-Way Match Discrepancy**: A match mismatch occurred between the Invoice, PO, and Delivery Order. Specifically: ${mismatchDetails.join('; ')}.`);
            }
            if (labels.includes('bank_verification_failed')) {
              list.push(`**Bank Account Name Mismatch**: The live interbank registry check failed. The registered bank account name is listed under **"${bankAccountName}"**, which does not match the vendor name **"${invoiceData.vendor_name}"**. This suggests funds are being routed to an individual director's personal account instead of the business.`);
            }
            if (labels.includes('shell_company')) {
              list.push("**Shell Company Profile**: Vendor is a newly incorporated entity (incorporated on " + (invoiceData.ssm_incorporated || "N/A") + ") which submitted a large invoice shortly after registration, which is a key risk indicator.");
            }
            if (labels.includes('employee_address_match') || invoiceData.employee_match) {
              list.push("**Employee Address Match**: The vendor's physical business address matches the registered home address of internal employee " + (invoiceData.approved_by || "an internal user") + ", indicating conflict of interest.");
            }
            if (labels.includes('invoice_splitting')) {
              list.push("**Rapid Invoicing (Splitting)**: A cluster of multiple invoices from this vendor were submitted within 14 days, each placed just below the CFO threshold of RM " + invoiceData.amount_rm + " to bypass audit routes.");
            }
            if (labels.includes('weekend_submission')) {
              list.push("**Weekend Submission**: The invoice submission timestamp is on a Saturday/Sunday, which deviates from standard business billing cycles.");
            }
            if (labels.includes('threshold_hugging')) {
              list.push(`**Threshold Hugging**: The invoice amount of RM ${invoiceData.amount_rm} is suspiciously close to the approval limit of RM 200,000.`);
            }

            keyAnomalies += list.join('\n\n');

            // Build actions
            let actions = [];
            if (labels.includes('bank_verification_failed')) {
              actions.push("Immediately freeze disbursements to this bank account until corporate resolution documentation is provided.");
            }
            if (labels.includes('three_way_mismatch')) {
              actions.push("Conduct a physical audit of the delivery logs and match the quantities with the warehouse receiving officer.");
            }
            if (labels.includes('employee_address_match') || labels.includes('shell_company')) {
              actions.push("Trigger an internal HR investigation regarding potential conflict of interest and cross-reference employee phone numbers and bank details.");
            }
            if (actions.length === 0) {
              actions.push("Hold the payment queue, request the original procurement contract, and run standard validation checkups.");
            }
            recAction += actions.join(" ");
          }

          resolve(`${execSummary}\n\n${keyAnomalies}\n\n${recAction}`);
        }, 1200);
      });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an expert fraud analyst." },
        { role: "user", content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 300,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("Error generating LLM explanation:", error);
    return "Failed to generate explanation. Please check your API key and try again.";
  }
};
