import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, User, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';

const LoginPage = ({ setCurrentUser }) => {
  const navigate = useNavigate();
  
  // Login form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState(null); // 'CFO' | 'Auditor' | 'Clerk'
  const [error, setError] = useState('');

  const handleCardClick = (roleName, userEmail) => {
    setSelectedRole(roleName);
    setEmail(userEmail);
    setPassword('');
    setError('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!selectedRole) {
      setError('Please select a demonstration profile card above first.');
      return;
    }

    // Validate credentials based on selected role
    let isValid = false;
    let name = '';
    
    if (selectedRole === 'CFO') {
      if (password === 'cfo') {
        isValid = true;
        name = 'Iylia Jasni';
      }
    } else if (selectedRole === 'Auditor') {
      if (password === 'auditor') {
        isValid = true;
        name = 'Basil Akbar';
      }
    } else if (selectedRole === 'Clerk') {
      if (password === 'clerk') {
        isValid = true;
        name = 'Nusantara Staff';
      }
    }

    if (isValid) {
      const user = { name, role: selectedRole, email };
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      navigate('/portal');
    } else {
      setError(`Authentication failed: Invalid password signature for the ${selectedRole} profile.`);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-200 font-mono flex flex-col justify-center items-center p-6 relative">
      
      {/* Background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#141910_1px,transparent_1px),linear-gradient(to_bottom,#141910_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%_,#000_70%,transparent_100%)] pointer-events-none opacity-20"></div>

      <div className="w-full max-w-4xl bg-panel border border-panel-border rounded-2xl shadow-2xl p-8 relative z-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <Logo className="w-12 h-12 text-neon" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Vendor<span className="text-neon">Guard</span> Portal Access
          </h1>
          <p className="text-text-dim text-xs mt-2 text-center">
            SECURE COMPLIANCE LAYER // MULTI-FACTOR DEMO GATEWAY
          </p>
        </div>

        {/* Quick Demo Switcher Section */}
        <div className="mb-8">
          <div className="text-xs text-neon uppercase tracking-widest mb-4 font-bold text-center">
            // Select Demo Profile (Pre-fills Form)
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Card 1: CFO */}
            <button 
              type="button"
              onClick={() => handleCardClick('CFO', 'iy.jasni@vendorguard.com')}
              className={`bg-dark-bg/60 border rounded-xl p-6 text-left hover:border-neon hover:bg-panel-border/20 transition-all flex flex-col justify-between cursor-pointer outline-none ${selectedRole === 'CFO' ? 'border-neon ring-1 ring-neon bg-panel-border/25' : 'border-panel-border'}`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-lg bg-neon/10 flex items-center justify-center text-neon">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] bg-neon/10 text-neon font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                    CFO Tier
                  </span>
                </div>
                <h3 className="text-white font-bold text-sm mb-1">Iylia Jasni</h3>
                <p className="text-text-dim text-[10px] leading-relaxed mb-4">
                  Full clearance. Can view fraud signals, scores, SSM data, and approve/review escalated invoices.
                </p>
              </div>
              <div className="text-[10px] text-neon font-bold">
                Select CFO Card
              </div>
            </button>

            {/* Card 2: Lead Auditor */}
            <button 
              type="button"
              onClick={() => handleCardClick('Auditor', 'b.akbar@vendorguard.com')}
              className={`bg-dark-bg/60 border rounded-xl p-6 text-left hover:border-purple-500 hover:bg-panel-border/20 transition-all flex flex-col justify-between cursor-pointer outline-none ${selectedRole === 'Auditor' ? 'border-purple-500 ring-1 ring-purple-500 bg-panel-border/25' : 'border-panel-border'}`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                    <User className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] bg-purple-500/10 text-purple-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                    Auditor
                  </span>
                </div>
                <h3 className="text-white font-bold text-sm mb-1">Basil Akbar</h3>
                <p className="text-text-dim text-[10px] leading-relaxed mb-4">
                  Standard audit clearance. Can read AI case files and escalate anomalies to the CFO level.
                </p>
              </div>
              <div className="text-[10px] text-purple-400 font-bold">
                Select Auditor Card
              </div>
            </button>

            {/* Card 3: Clerk */}
            <button 
              type="button"
              onClick={() => handleCardClick('Clerk', 'staff@nusantara.com')}
              className={`bg-dark-bg/60 border rounded-xl p-6 text-left hover:border-gray-500 hover:bg-panel-border/20 transition-all flex flex-col justify-between cursor-pointer outline-none ${selectedRole === 'Clerk' ? 'border-gray-400 ring-1 ring-gray-400 bg-panel-border/25' : 'border-panel-border'}`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-500/10 flex items-center justify-center text-gray-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="text-[9px] bg-gray-500/10 text-gray-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                    Clerk
                  </span>
                </div>
                <h3 className="text-white font-bold text-sm mb-1">Procurement Staff</h3>
                <p className="text-text-dim text-[10px] leading-relaxed mb-4">
                  Restricted clearance. Hides fraud labels, flags, and risk score values to prevent collusion/leakage detection bypass.
                </p>
              </div>
              <div className="text-[10px] text-gray-400 font-bold">
                Select Staff Card
              </div>
            </button>

          </div>
        </div>

        {/* Credentials Authentication Form */}
        <form onSubmit={handleLoginSubmit} className="max-w-md mx-auto bg-dark-bg/40 border border-panel-border rounded-xl p-6 mb-6">
          <div className="text-xs font-bold text-text-dim uppercase tracking-wider mb-4 border-b border-panel-border pb-2">
            // Secure Vault Credentials
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/30 text-danger text-xs p-3 rounded-lg flex items-center space-x-2 mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-text-dim font-bold mb-1 uppercase">Email Address:</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Select a card above or enter email"
                className="w-full bg-panel border border-panel-border rounded px-3 py-2.5 text-white outline-none focus:border-neon font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-text-dim font-bold mb-1 uppercase">Vault Password:</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={selectedRole ? `Enter '${selectedRole.toLowerCase()}' to authenticate` : "Select a card above first"}
                className="w-full bg-panel border border-panel-border rounded px-3 py-2.5 text-white outline-none focus:border-neon font-mono"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-neon text-black font-bold py-3 rounded uppercase tracking-wider hover:bg-neon-hover transition-colors font-mono cursor-pointer"
            >
              Verify Credentials & Decrypt
            </button>
          </div>
        </form>

        {/* Legal notice */}
        <div className="text-center pt-4 border-t border-panel-border/50 text-[10px] text-text-dim">
          WARNING: Unauthorised access is prohibited under the Cybersecurity Act 2024. All connections logged cryptographically.
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
