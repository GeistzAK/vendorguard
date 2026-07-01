import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Shield, Cpu, Lock, CheckCircle } from 'lucide-react';
import Logo from '../components/Logo';

// ----------------------------------------------------------------------
// Lightweight, highly optimized Interactive Canvas Background Mesh
// ----------------------------------------------------------------------
const InteractiveCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = [];
    const particleCount = Math.min(80, Math.round((width * height) / 20000)); // Adaptive count
    const connectionDistance = 120;
    const mouse = { x: null, y: null, radius: 150 };

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
      });
    }

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw grid points or connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Move particle
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off bounds
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Mouse hover interaction: gently pull towards mouse
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x -= (dx / dist) * force * 0.6;
            p.y -= (dy / dist) * force * 0.6;
          }
        }

        // Draw particle dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(200, 241, 54, 0.25)'; // Neon Green dot
        ctx.fill();

        // Check connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < connectionDistance) {
            const alpha = (1 - dist / connectionDistance) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(107, 125, 96, ${alpha})`; // Faint text-dim green connection lines
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0 block pointer-events-none" />;
};

// ----------------------------------------------------------------------
// Main Public Landing Page
// ----------------------------------------------------------------------
const LandingPage = () => {
  const [spend, setSpend] = useState(50000000); // Default RM 50M
  const [vendors, setVendors] = useState(250);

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
      
      {/* Dynamic Network Canvas Mesh Background */}
      <InteractiveCanvas />

      {/* Grid overlay for structural support */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#141910_1px,transparent_1px),linear-gradient(to_bottom,#141910_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-20"></div>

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
          <span className="font-serif italic font-normal text-neon">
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

      {/* Features Grid Section */}
      <section id="features" className="reveal max-w-7xl mx-auto py-20 px-6 border-t border-panel-border relative z-10">
        <div className="text-center mb-16">
          <div className="text-xs text-neon uppercase tracking-widest mb-2 font-bold">// Differentiators</div>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Architected for <span className="font-serif italic font-normal text-neon">Mid-Market Integrity</span>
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
              CFO Interactive <span className="font-serif italic font-normal text-neon">ROI Calculator</span>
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
                  {roiMultiplier}x <span className="font-serif italic font-normal text-neon">ROI</span>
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
            Flexible <span className="font-serif italic font-normal text-neon">B2B SaaS Models</span>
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
