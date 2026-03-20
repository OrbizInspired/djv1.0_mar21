import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 🏗️ Professional Aliases
import { Button, TextField } from '@ui';
import { BrandMessage } from '@components';
import { AuthService } from '@services';

const LoginDiscovery = () => {
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 10-digit validation logic
  const isInvalid = mobile.length !== 10;

  const handleDiscovery = async (e) => {
    e.preventDefault();
    if (isInvalid) return;
    
    setLoading(true);
    try {
      // Calls our AuthService which handles API and LocalStorage
      await AuthService.discoverUser(mobile);
      navigate('/verify-otp');
    } catch (err) {
      console.error("Discovery failed:", err);
      alert("Backend Connection Failed. Check if Go server is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden">
      
      {/* 1. TOP: Branding & Hindi Slogans */}
      <div className="py-10 flex justify-center items-center shrink-0">
        <BrandMessage />
      </div>

      {/* 2. MIDDLE: Action & Video */}
      <div className="flex-1 px-8 flex flex-col justify-center space-y-12">
        
        {/* Entry Form */}
        <form onSubmit={handleDiscovery} className="w-full max-w-sm mx-auto space-y-8">
          <div className="space-y-2">
            <TextField
              type="tel"
              placeholder="Enter 10-digit mobile number"
              value={mobile}
              // Force numeric only and max 10 digits
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              // Standard styling handled by .dj-input-underline in index.css
            />
          </div>
          
          <Button 
            type="submit" 
            // The button is ALWAYS dj-btn-primary. 
            // The CSS :disabled state in index.css handles the grey look.
            disabled={loading || isInvalid}
            className="w-full h-16 shadow-2xl"
          >
            {loading ? "CHECKING..." : 'GET STARTED'}
          </Button>
        </form>

        {/* Video Hero Section (Merchant Benefits) */}
        <div className="w-full max-w-sm mx-auto space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <div className="h-[1px] w-8 bg-gray-100"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
              Merchant Benefits
            </p>
            <div className="h-[1px] w-8 bg-gray-100"></div>
          </div>
          
          <div className="relative aspect-video w-full bg-gray-900 rounded-[32px] overflow-hidden shadow-xl border-4 border-white ring-1 ring-gray-100 group">
            <img 
              src="https://images.unsplash.com/photo-1556740734-7938368819f3?q=80&w=1200&auto=format&fit=crop" 
              alt="Video Thumbnail" 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
            />
            {/* Play Button Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-2xl">
                <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1" />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. BOTTOM: Trust Footer */}
      <div className="py-8 shrink-0 text-center">
        <p className="text-[9px] text-gray-300 font-bold uppercase tracking-[0.4em]">
          100% Secure Merchant Portal
        </p>
      </div>
    </div>
  );
};

export default LoginDiscovery;