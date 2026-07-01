import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Shield, Cpu, Lock, CheckCircle } from 'lucide-react';
import Logo from '../components/Logo';

const LandingPage = () => {
  // ROI Calculator State
  const [spend, setSpend] = useState(50000000); // Default RM 50M
  const [vendors, setVendors] = useState(250);

  // Calculations based on the business plan
  const { estimatedExposure, recommendedTier, costPerYear, roiMultiplier } = useMemo(() => {
    // 5% revenue leak standard from ACFE 2024
    const exposure = spend * 0.05;

    let tier = 'Starter Tier';
    let price = 1500;

    if (spend >= 300000000 || vendors >= 1000) {
      tier = 'Enterprise Tier';
      price = 15000;
    } else if (spend >= 100000000 || vendors >= 200) {
      tier = 'Growth Tier';
      price = 5000;
    }

    const annualCost = price * 12;
    const roi = annualCost > 0 ? Math.round(exposure / annualCost) : 0;

    return {
      estimatedExposure: exposure,
      recommendedTier: tier,
      costPerMonth: price,
      costPerYear: annualCost,
      roiMultiplier: roi,
    };
  }, [spend, vendors]);

  const formatMYR = (amount) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-200 font-mono antialiased overflow-x-hidden">
      
      {/* Structural Grid lines overlay inspired by Unizen Labs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#141910_1px,transparent_1px),linear-gradient(to_bottom,#141910_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-40"></div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-md border-b border-panel-border bg-dark-bg/85 py-4 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Logo className="w-8 h-8 text-neon" />
            <span className="text-xl font-bold tracking-tight text-white">
              Vendor<span className="text-neon">Guard</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8 text-sm">
            <a href="#features" className="text-text-dim hover:text-white transition-colors">Features</a>
            <a href="#calculator" className="text-text-dim hover:text-white transition-colors">ROI Calculator</a>
            <a href="#pricing" className="text-text-dim hover:text-white transition-colors">Pricing</a>
          </div>

          <div>
            <Link 
              to="/portal"
              className="inline-flex items-center space-x-2 bg-neon text-black font-bold px-5 py-2.5 rounded-lg hover:bg-neon-hover transition-all text-sm shadow-[0_0_15px_rgba(200,241,54,0.3)] hover:shadow-[0_0_25px_rgba(200,241,54,0.5)]"
            >
              <span>Launch Auditor Portal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative max-w-5xl mx-auto pt-20 pb-16 px-6 text-center z-10">
        <div className="inline-flex items-center space-x-2 bg-neon/10 border border-neon/30 text-neon px-3 py-1 rounded-full text-xs uppercase tracking-widest mb-6 animate-pulse">
          <span>SaaS Enterprise Compliance</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
          Catch procurement fraud <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon via-green-400 to-neon">
            before the payment clears
          </span>
        </h1>
        
        <p className="text-text-dim text-base md:text-lg max-w-3xl mx-auto leading-relaxed mb-10">
          VendorGuard integrates natively into your ERP pipeline to autonomously flag invoice splitting, fuzzy duplicates, and shell companies while ensuring complete PDPA compliance.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a 
            href="#calculator" 
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-panel border border-panel-border text-white hover:border-neon/50 px-8 py-3.5 rounded-lg transition-all"
          >
            <Calculator className="w-5 h-5 text-neon" />
            <span>Calculate Your ROI</span>
          </a>
          <Link 
            to="/portal" 
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-neon text-black font-bold px-8 py-3.5 rounded-lg hover:bg-neon-hover transition-all"
          >
            <span>Try Interactive Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto py-16 px-6 border-t border-panel-border relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Architected for Mid-Market Security</h2>
          <p className="text-text-dim text-sm">Empowering financial controllers with active fraud prevention</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Lock className="w-6 h-6 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3">On-Premise PII Masking</h3>
            <p className="text-text-dim text-sm leading-relaxed">
              Maintains strict PDPA 2010 compliance. Strips and tokens all personally identifiable information locally before analysis pipeline queries occur.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Cpu className="w-6 h-6 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3">SSM Verification Moat</h3>
            <p className="text-text-dim text-sm leading-relaxed">
              Programmatically cross-references Companies Commission of Malaysia registry database to flag newly incorporated or employee-linked shell entities automatically.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3">AI Case File Generation</h3>
            <p className="text-text-dim text-sm leading-relaxed">
              Removes the explanation barrier. Generates clean, plain-English narrative briefings explaining complex structural risks directly for CFO audits.
            </p>
          </div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section id="calculator" className="max-w-5xl mx-auto py-16 px-6 border-t border-panel-border relative z-10">
        <div className="bg-panel border border-panel-border rounded-xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
          {/* Accent glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-neon/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center md:text-left mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Interactive ROI Calculator</h2>
            <p className="text-text-dim text-sm">Estimate your organization's leakage risk and see your return on compliance spend.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Input Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white">Annual Procurement Spend:</span>
                  <span className="text-neon font-bold">{formatMYR(spend)}</span>
                </div>
                <input 
                  type="range" 
                  min="10000000" 
                  max="1000000000" 
                  step="5000000"
                  value={spend} 
                  onChange={(e) => setSpend(Number(e.target.value))}
                  className="w-full h-1 bg-panel-border rounded-lg appearance-none cursor-pointer accent-neon"
                />
                <div className="flex justify-between text-xs text-text-dim mt-1">
                  <span>RM 10M</span>
                  <span>RM 1B</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white">Active Vendors:</span>
                  <span className="text-neon font-bold">{vendors} entities</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="2000" 
                  step="10"
                  value={vendors} 
                  onChange={(e) => setVendors(Number(e.target.value))}
                  className="w-full h-1 bg-panel-border rounded-lg appearance-none cursor-pointer accent-neon"
                />
                <div className="flex justify-between text-xs text-text-dim mt-1">
                  <span>10</span>
                  <span>2,000</span>
                </div>
              </div>
            </div>

            {/* Calculations Result */}
            <div className="lg:col-span-5 bg-dark-bg/60 border border-panel-border rounded-xl p-6 space-y-4">
              <div>
                <span className="text-text-dim text-xs uppercase tracking-wider block mb-1">Estimated Annual Fraud Leakage</span>
                <span className="text-danger text-2xl font-bold">{formatMYR(estimatedExposure)}</span>
                <span className="text-text-dim text-[10px] block mt-1">(Based on ACFE 5% average revenue exposure)</span>
              </div>

              <div className="h-px bg-panel-border"></div>

              <div className="flex justify-between text-sm">
                <span className="text-text-dim">Recommended Plan:</span>
                <span className="text-white font-bold">{recommendedTier}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-text-dim">Annual Subscription Cost:</span>
                <span className="text-neon font-bold">{formatMYR(costPerYear)}</span>
              </div>

              <div className="h-px bg-panel-border"></div>

              <div className="text-center pt-2">
                <span className="text-text-dim text-xs block mb-1">CFO Return on Investment</span>
                <span className="text-white text-3xl font-bold">
                  {roiMultiplier}x <span className="text-neon">ROI</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto py-16 px-6 border-t border-panel-border relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Subscription Plans</h2>
          <p className="text-text-dim text-sm">Predictable, transparent B2B pricing model</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Plan 1 */}
          <div className="bg-panel border border-panel-border rounded-xl p-6 flex flex-col justify-between hover:border-panel-border transition-all">
            <div>
              <div className="text-text-dim text-xs uppercase tracking-wider mb-2">Starter Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold">RM 1,500</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Best for small caps managing up to 200 vendors.</p>
              <ul className="space-y-3 text-xs text-gray-300 mb-8">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>Invoice Splitting Detection</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>Fuzzy Duplicate Scanning</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>SSM Incorporation Checks</span>
                </li>
                <li className="flex items-center space-x-2 text-text-dim">
                  <span>❌ AI Case File Generation</span>
                </li>
              </ul>
            </div>
            <Link 
              to="/portal" 
              className="w-full text-center bg-dark-bg hover:bg-black text-white border border-panel-border py-2.5 rounded-lg text-xs font-bold transition-all"
            >
              Get Started
            </Link>
          </div>

          {/* Plan 2 */}
          <div className="bg-panel border border-neon/50 rounded-xl p-6 flex flex-col justify-between hover:border-neon transition-all relative">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-neon text-black font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
              Most Popular
            </div>
            <div>
              <div className="text-neon text-xs uppercase tracking-wider mb-2">Growth Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold">RM 5,000</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Mainstream compliance auditing for mid-market firms.</p>
              <ul className="space-y-3 text-xs text-gray-300 mb-8">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>All Starter Tier Features</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>AI Case File Explanations</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>RBAC Restricted Visibility</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>Cryptographic Audit Logs</span>
                </li>
              </ul>
            </div>
            <Link 
              to="/portal" 
              className="w-full text-center bg-neon hover:bg-neon-hover text-black font-bold py-2.5 rounded-lg text-xs transition-all"
            >
              Get Started
            </Link>
          </div>

          {/* Plan 3 */}
          <div className="bg-panel border border-panel-border rounded-xl p-6 flex flex-col justify-between hover:border-panel-border transition-all">
            <div>
              <div className="text-text-dim text-xs uppercase tracking-wider mb-2">Enterprise Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold">RM 15,000</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Full-scale automated risk sentinel & integrations.</p>
              <ul className="space-y-3 text-xs text-gray-300 mb-8">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>All Growth Tier Features</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>On-Premise PII Masking Pipeline</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>Custom ERP Pipeline Integration</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5 text-neon" />
                  <span>SLA-Backed Uptime (24h support)</span>
                </li>
              </ul>
            </div>
            <Link 
              to="/portal" 
              className="w-full text-center bg-dark-bg hover:bg-black text-white border border-panel-border py-2.5 rounded-lg text-xs font-bold transition-all"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-panel-border py-8 px-6 text-center text-xs text-text-dim">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            &copy; 2026 VendorGuard Sdn. Bhd. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <span>Subang Jaya, Selangor</span>
            <span>•</span>
            <span>PDPA 2010 Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
