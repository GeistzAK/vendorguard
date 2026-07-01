import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Shield, Cpu, Lock, CheckCircle } from 'lucide-react';
import Logo from '../components/Logo';

// ----------------------------------------------------------------------
// HLS Dynamic Streaming Video Background Component
// ----------------------------------------------------------------------
const VideoBackground = ({ src }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls;

    // Check if HLS is natively supported by browser (e.g. Safari)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    } else {
      // Load hls.js dynamically from CDN for Chrome/Firefox/Edge compatibility
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            maxMaxBufferLength: 10,
            enableWorker: true
          });
          hls.loadSource(src);
          hls.attachMedia(video);
        }
      };

      return () => {
        if (hls) hls.destroy();
        document.body.removeChild(script);
      };
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      autoPlay
      loop
      muted
      playsInline
      className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none opacity-25"
      style={{ filter: 'grayscale(60%) contrast(110%) blur(1px)' }} // Visual filter overlay matching premium theme
    />
  );
};

// ----------------------------------------------------------------------
// Main Public Landing Page
// ----------------------------------------------------------------------
const LandingPage = () => {
  const [spend, setSpend] = useState(50000000); // Default RM 50M
  const [vendors, setVendors] = useState(250);
  const [scrollY, setScrollY] = useState(0);

  // Scroll offset listener for 3D perspective scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Setup Scroll Reveal Animations using Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      },
      { threshold: 0.1 }
    );

    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach((el) => observer.observe(el));

    return () => {
      reveals.forEach((el) => observer.unobserve(el));
    };
  }, []);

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
    <div className="min-h-screen bg-dark-bg text-gray-200 font-mono antialiased overflow-x-hidden relative">
      
      {/* Video stream background */}
      <VideoBackground src="https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8" />

      {/* Airweave Ambient Glow Backdrops (Teal on left, Orange/Amber on right) */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-neon/15 rounded-full blur-[160px] pointer-events-none -translate-x-1/3 -translate-y-1/3 z-0 animate-pulse" style={{ animationDuration: '8s' }}></div>
      <div className="absolute top-[200px] right-0 w-[600px] h-[600px] bg-[#d97706]/10 rounded-full blur-[180px] pointer-events-none translate-x-1/4 -translate-y-1/4 z-0 animate-pulse" style={{ animationDuration: '12s' }}></div>
      <div className="absolute top-[500px] left-1/3 w-[450px] h-[450px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

      {/* Grid overlay for structural support */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#141910_1px,transparent_1px),linear-gradient(to_bottom,#141910_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-20 z-0"></div>

      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 backdrop-blur-md border-b border-panel-border bg-dark-bg/85 py-4 px-6 md:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Logo className="w-8 h-8 text-neon" />
            <span className="text-xl font-bold tracking-tight text-white font-mono">
              Vendor<span className="text-neon">Guard</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8 text-xs uppercase tracking-widest text-text-dim">
            <a href="#about" className="hover:text-white transition-colors">About Us</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#calculator" className="hover:text-white transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>

          <div>
            <Link 
              to="/portal"
              className="inline-flex items-center space-x-2 bg-neon text-black font-bold px-5 py-2.5 rounded-lg hover:bg-neon-hover transition-all text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(200,241,54,0.2)] hover:shadow-[0_0_25px_rgba(200,241,54,0.4)]"
            >
              <span>Launch Auditor Portal</span>
              <ArrowRight className="w-4.5 h-4.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative max-w-5xl mx-auto pt-24 pb-20 px-6 text-center z-10">
        <div className="inline-flex items-center space-x-2 bg-neon/10 border border-neon/30 text-neon px-3 py-1 rounded-full text-xs uppercase tracking-widest mb-6 animate-pulse">
          <span>B2B Enterprise Compliance Sentinel</span>
        </div>
        
        <h1 className="text-4xl md:text-7xl font-bold text-white tracking-tight leading-none mb-6">
          Intercept procurement fraud <br />
          <span className="italic font-normal text-neon">
            before payment clearance
          </span>
        </h1>
        
        <p className="text-text-dim text-sm md:text-base max-w-3xl mx-auto leading-relaxed mb-10 font-mono">
          An automated compliance risk sentinel natively integrated into corporate ERP pipelines to catch invoice splitting, fuzzy duplicates, and shell entities prior to capital leakage.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a 
            href="#calculator" 
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-panel border border-panel-border text-white hover:border-neon/50 px-8 py-3.5 rounded-lg transition-all text-xs uppercase tracking-wider"
          >
            <Calculator className="w-4 h-4 text-neon" />
            <span>Calculate Your Leakage ROI</span>
          </a>
          <Link 
            to="/portal" 
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-neon text-black font-bold px-8 py-3.5 rounded-lg hover:bg-neon-hover transition-all text-xs uppercase tracking-wider"
          >
            <span>Launch Live Sandbox</span>
            <ArrowRight className="w-4.5 h-4.5" />
          </Link>
        </div>
      </header>

      {/* Scroll-Driven 3D Dashboard Mockup Container */}
      <div 
        className="max-w-6xl mx-auto px-6 pb-20 relative z-20"
        style={{ perspective: '1200px' }}
      >
        <div 
          className="bg-panel border border-panel-border rounded-2xl shadow-2xl overflow-hidden transition-all duration-75 ease-out origin-top"
          style={{
            transform: `rotateX(${Math.max(0, 12 - scrollY * 0.03)}deg) scale(${Math.min(1.02, 0.9 + scrollY * 0.00025)}) translateY(${Math.min(0, -60 + scrollY * 0.15)}px)`,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px rgba(200, 241, 54, 0.05)'
          }}
        >
          {/* Mockup Header/Chrome */}
          <div className="bg-dark-bg/85 border-b border-panel-border px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-[#ef4444]/30"></div>
              <div className="w-3 h-3 rounded-full bg-[#f59e0b]/30"></div>
              <div className="w-3 h-3 rounded-full bg-[#10b981]/30"></div>
              <span className="text-[10px] text-text-dim/60 ml-4 font-mono select-none">// NUSANTARA_SECURE_TUNNEL // PORTAL_PREVIEW</span>
            </div>
            <div className="flex items-center space-x-2 bg-panel-border/30 px-3 py-1 rounded text-[9px] text-neon select-none font-bold">
              <div className="w-1.5 h-1.5 rounded-full bg-neon animate-pulse"></div>
              <span>RBAC ACTIVE: AUDITOR CLEARANCE</span>
            </div>
          </div>

          {/* Mockup Body Content */}
          <div className="p-6 bg-dark-bg/40 font-mono text-[10px] space-y-6">
            
            {/* Header metrics */}
            <div className="grid grid-cols-4 gap-4">
              <div className="border border-panel-border rounded-lg p-3 bg-panel/30">
                <div className="text-text-dim mb-1">TOTAL INGESTED</div>
                <div className="text-sm font-bold text-white">412 Invoices</div>
              </div>
              <div className="border border-panel-border rounded-lg p-3 bg-panel/30">
                <div className="text-text-dim mb-1">RED ALERTS</div>
                <div className="text-sm font-bold text-danger">3 Suspicious</div>
              </div>
              <div className="border border-panel-border rounded-lg p-3 bg-panel/30">
                <div className="text-text-dim mb-1">AMBER WARNINGS</div>
                <div className="text-sm font-bold text-amber-500">12 Flags</div>
              </div>
              <div className="border border-panel-border rounded-lg p-3 bg-panel/30">
                <div className="text-text-dim mb-1">SSM MATCH RATE</div>
                <div className="text-sm font-bold text-neon">100.0%</div>
              </div>
            </div>

            {/* Table layout preview */}
            <div className="border border-panel-border rounded-lg overflow-hidden bg-panel/20">
              <div className="bg-panel-border/20 px-4 py-2 border-b border-panel-border flex justify-between font-bold text-text-dim text-[9px] uppercase tracking-wider">
                <span>Triage Queue Preview</span>
                <span className="text-neon">Live Analytics</span>
              </div>
              <div className="divide-y divide-panel-border/50">
                <div className="px-4 py-3 flex justify-between items-center bg-danger-bg border-l-4 border-danger">
                  <span className="font-bold text-white">INV-2026-089</span>
                  <span className="text-text-dim">02 Jul 2026</span>
                  <span className="text-gray-300">Nusantara Holdings</span>
                  <span className="text-white font-bold">RM 1,250,000</span>
                  <span className="text-danger font-bold text-[9px] uppercase bg-danger/10 border border-danger/30 px-2 py-0.5 rounded">SHELL ENTITY</span>
                  <span className="text-right text-danger font-bold">92/100</span>
                </div>
                <div className="px-4 py-3 flex justify-between items-center bg-amber-500/5 border-l-4 border-amber-500">
                  <span className="font-bold text-white">INV-2026-072</span>
                  <span className="text-text-dim">01 Jul 2026</span>
                  <span className="text-gray-300">Apex Solutions</span>
                  <span className="text-white font-bold">RM 450,000</span>
                  <span className="text-amber-500 font-bold text-[9px] uppercase bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">INVOICE SPLITTING</span>
                  <span className="text-right text-amber-500 font-bold">68/100</span>
                </div>
                <div className="px-4 py-3 flex justify-between items-center border-l-4 border-transparent">
                  <span className="font-bold text-white">INV-2026-041</span>
                  <span className="text-text-dim">30 Jun 2026</span>
                  <span className="text-gray-300">Global Logistics</span>
                  <span className="text-white font-bold">RM 24,000</span>
                  <span className="text-text-dim uppercase">NONE</span>
                  <span className="text-right text-neon font-bold">12/100</span>
                </div>
              </div>
            </div>

            {/* Prompt mockup */}
            <div className="bg-panel-border/20 border border-panel-border rounded-lg p-4 font-mono text-[9px] relative overflow-hidden flex items-start space-x-3">
              <div className="w-1.5 h-3 bg-neon animate-pulse mt-0.5"></div>
              <div className="space-y-1.5 text-text-dim">
                <p className="text-white font-bold">// CLAUDE-AI COMPLIANCE ANALYSIS SUMMARY</p>
                <p className="text-gray-300">
                  "Warning: Vendor Nusantara Holdings was incorporated 12 days prior to this invoice submission. The director listed in SSM records matches the brother of your Lead Procurement Officer (Basil Akbar). Escalation recommended."
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Who We Are & What We Do Section */}
      <section id="about" className="reveal max-w-5xl mx-auto py-24 px-6 border-t border-panel-border relative z-10 font-mono">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Heading */}
          <div className="md:col-span-5">
            <div className="text-xs text-neon uppercase tracking-widest mb-3 font-bold">
              // Core Mission
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              Intercepting procurement leakages <span className="text-neon italic font-normal">where standard ERPs are blind.</span>
            </h2>
          </div>

          {/* Right Column: Descriptions */}
          <div className="md:col-span-7 space-y-8 text-sm text-text-dim leading-relaxed">
            <div>
              <h3 className="text-white font-bold text-base mb-3 uppercase tracking-wider">// Who We Are</h3>
              <p>
                VendorGuard is a dedicated compliance technology sentinel engineered for mid-market and enterprise operations. Born out of forensic auditing experience, we address a critical corporate vulnerability: standard ERP systems (like SAP, Oracle, or NetSuite) are built to record transactions, not to detect structural fraud, insider collusion, or company registration anomalies.
              </p>
            </div>

            <div>
              <h3 className="text-white font-bold text-base mb-3 uppercase tracking-wider">// What We Do</h3>
              <p>
                We sit directly in the procurement pipeline, acting as a real-time integrity filter. By automatically connecting transaction records to live registry authorities (SSM Malaysia) and employing advanced, ACFE-modeled pattern recognition, we trace vendor backgrounds, flag invoice splitting, and alert management to fraud indicators before capital escapes.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-gray-300">
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-neon rounded-full"></span>
                  <span><strong>SSM Cross-Referencing:</strong> Instant validation of vendor age & incorporation.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-neon rounded-full"></span>
                  <span><strong>Collusion Tracing:</strong> Checking director relationships against employee records.</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-neon rounded-full"></span>
                  <span><strong>AI Explanations:</strong> Clear, plain-text risk narratives generated on the fly.</span>
                </li>
              </ul>
            </div>
          </div>

        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="reveal max-w-7xl mx-auto py-20 px-6 border-t border-panel-border relative z-10">
        <div className="text-center mb-16">
          <div className="text-xs text-neon uppercase tracking-widest mb-2 font-bold">// Differentiators</div>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Architected for <span className="italic font-normal text-neon">Mid-Market Integrity</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon/10 group-hover:bg-neon transition-colors rounded-t-xl"></div>
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Lock className="w-5 h-5 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 font-mono">On-Premise PII Masking</h3>
            <p className="text-text-dim text-xs leading-relaxed">
              Maintains strict PDPA 2010 compliance. Strips and tokens all sensitive corporate data locally before analysis pipeline queries occur.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon/10 group-hover:bg-neon transition-colors rounded-t-xl"></div>
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Cpu className="w-5 h-5 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 font-mono">Real-Time SSM Ingestion</h3>
            <p className="text-text-dim text-xs leading-relaxed">
              Programmatically cross-references Companies Commission of Malaysia database to flag newly incorporated or employee-linked shell entities.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-panel border border-panel-border rounded-xl p-8 hover:border-neon/30 transition-colors relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-neon/10 group-hover:bg-neon transition-colors rounded-t-xl"></div>
            <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center mb-6">
              <Shield className="w-5 h-5 text-neon" />
            </div>
            <h3 className="text-white text-lg font-bold mb-3 font-mono">AI Case File Explanation</h3>
            <p className="text-text-dim text-xs leading-relaxed">
              Generates plain-English narrative briefings explaining complex structural risks and transaction anomalies directly for CFO audits.
            </p>
          </div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section id="calculator" className="reveal max-w-5xl mx-auto py-20 px-6 border-t border-panel-border relative z-10">
        <div className="bg-panel border border-panel-border rounded-xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-neon/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center md:text-left mb-10">
            <div className="text-xs text-neon uppercase tracking-widest mb-2 font-bold">// Value modeling</div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              CFO Interactive <span className="italic font-normal text-neon">ROI Calculator</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Input Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white uppercase tracking-wider">Annual Procurement Spend:</span>
                  <span className="text-neon font-bold text-sm">{formatMYR(spend)}</span>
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
                <div className="flex justify-between text-[10px] text-text-dim mt-1">
                  <span>RM 10M</span>
                  <span>RM 1B</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white uppercase tracking-wider">Active Vendors:</span>
                  <span className="text-neon font-bold text-sm">{vendors} entities</span>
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
                <div className="flex justify-between text-[10px] text-text-dim mt-1">
                  <span>10</span>
                  <span>2,000</span>
                </div>
              </div>
            </div>

            {/* Calculations Result */}
            <div className="lg:col-span-5 bg-dark-bg/60 border border-panel-border rounded-xl p-6 space-y-4 font-mono">
              <div>
                <span className="text-text-dim text-[10px] uppercase tracking-wider block mb-1">Estimated Annual Exposure (Leakage)</span>
                <span className="text-danger text-2xl font-bold">{formatMYR(estimatedExposure)}</span>
                <span className="text-text-dim text-[9px] block mt-1">(Based on ACFE 5% standard corporate leakage benchmark)</span>
              </div>

              <div className="h-px bg-panel-border"></div>

              <div className="flex justify-between text-xs">
                <span className="text-text-dim">Recomm. Subscription:</span>
                <span className="text-white font-bold">{recommendedTier}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-text-dim">Annual Platform Cost:</span>
                <span className="text-neon font-bold">{formatMYR(costPerYear)}</span>
              </div>

              <div className="h-px bg-panel-border"></div>

              <div className="text-center pt-2">
                <span className="text-text-dim text-[10px] block mb-1">CFO Return-on-Investment</span>
                <span className="text-white text-3xl font-bold">
                  {roiMultiplier}x <span className="italic font-normal text-neon">ROI</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="reveal max-w-7xl mx-auto py-20 px-6 border-t border-panel-border relative z-10">
        <div className="text-center mb-16">
          <div className="text-xs text-neon uppercase tracking-widest mb-2 font-bold">// Subscriptions</div>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Flexible <span className="italic font-normal text-neon">B2B SaaS Models</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Plan 1 */}
          <div className="bg-panel border border-panel-border rounded-xl p-6 flex flex-col justify-between hover:border-neon/30 transition-all">
            <div>
              <div className="text-text-dim text-xs uppercase tracking-wider mb-2 font-bold">Starter Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold font-mono">RM 1,500</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Entry-level automated risk-scoring for smaller market cap entities.</p>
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
              className="w-full text-center bg-dark-bg hover:bg-black text-white border border-panel-border py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider"
            >
              Get Started
            </Link>
          </div>

          {/* Plan 2 */}
          <div className="bg-panel border border-neon/50 rounded-xl p-6 flex flex-col justify-between hover:border-neon transition-all relative">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-neon text-black font-bold px-2.5 py-1 rounded text-[9px] uppercase tracking-wider font-mono">
              Most Popular
            </div>
            <div>
              <div className="text-neon text-xs uppercase tracking-wider mb-2 font-bold">Growth Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold font-mono">RM 5,000</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Mainstream compliance auditing and behavioral analysis.</p>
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
              className="w-full text-center bg-neon hover:bg-neon-hover text-black font-bold py-2.5 rounded-lg text-xs transition-all uppercase tracking-wider"
            >
              Get Started
            </Link>
          </div>

          {/* Plan 3 */}
          <div className="bg-panel border border-panel-border rounded-xl p-6 flex flex-col justify-between hover:border-neon/30 transition-all">
            <div>
              <div className="text-text-dim text-xs uppercase tracking-wider mb-2 font-bold">Enterprise Tier</div>
              <div className="flex items-baseline space-x-1 mb-4">
                <span className="text-white text-3xl font-bold font-mono">RM 15,000</span>
                <span className="text-text-dim text-xs">/ month</span>
              </div>
              <p className="text-text-dim text-xs mb-6">Full-scale automated risk sentinel & custom integrations.</p>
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
                  <span>SLA-Backed Uptime (24h Support)</span>
                </li>
              </ul>
            </div>
            <Link 
              to="/portal" 
              className="w-full text-center bg-dark-bg hover:bg-black text-white border border-panel-border py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-panel-border py-8 px-6 text-center text-xs text-text-dim relative z-10">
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
