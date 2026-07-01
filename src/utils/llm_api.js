import OpenAI from 'openai';

// Initialize the OpenAI client.
// Note: In a real production app, this should be called from a secure backend.
// For this prototype, we're passing it from Vite's environment variables.
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'dummy_key',
  dangerouslyAllowBrowser: true // Required since we are calling from the frontend
});

export const generateCaseFileExplanation = async (invoiceData) => {
  // A robust default prompt structure designed to extract key risks
  const prompt = `
You are an expert fraud investigator and auditor. Analyze the following vendor invoice data and provide a plain-English "Case File" explanation of the risk factors.

Vendor Name: ${invoiceData.vendor_name}
Invoice ID: ${invoiceData.invoice_id}
Invoice Date: ${invoiceData.invoice_date}
Amount (MYR): ${invoiceData.amount_rm}
Risk Score: ${Math.round(invoiceData.risk_score)}/100
Risk Category: ${invoiceData.risk_category}

Please provide a concise, 3-paragraph explanation:
1. Executive Summary: State the overall risk level and the primary reason for concern.
2. Key Anomalies: Highlight the specific data points that triggered the risk score (e.g., weekend invoices, shell company indicators).
3. Recommended Action: What should the CFO or auditor do next?

Keep the tone professional and analytical.
  `;

  try {
    // If we don't have a real API key, simulate a response for testing UI
    if (!import.meta.env.VITE_OPENAI_API_KEY) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(
            "**Executive Summary**\nThis invoice has been flagged as high risk due to multiple compounding anomalies indicating potential shell company activity.\n\n**Key Anomalies**\nThe vendor exhibits classic risk indicators: the invoice was submitted on a weekend, and the transaction amount is unusually close to typical approval thresholds. Additionally, historical data suggests rapid, repetitive invoicing.\n\n**Recommended Action**\nImmediate suspension of payment is advised. The audit team should request the vendor's SSM registration and physically verify their business address."
          );
        }, 1500);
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
