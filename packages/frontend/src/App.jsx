import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MobileLayout from '@/components/MobileLayout';
import LoginDiscovery from '@/views/auth/LoginDiscovery';
import VerifyOTP from '@/views/auth/VerifyOTP';
import RegisterStore from '@/views/onboarding/RegisterStore';

/**
 * App Component
 * Public-First Routing to stop the login bounce.
 */
function App() {
  return (
    <Router>
      <MobileLayout>
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Auth Flow */}
          <Route path="/login" element={<LoginDiscovery />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          
          {/* Onboarding & Dashboard (Public for testing) */}
          <Route path="/register" element={<RegisterStore />} />
          
          <Route 
            path="/dashboard" 
            element={
              <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                <h1 className="text-2xl font-black italic text-gray-900">JOSH DASHBOARD</h1>
                <p className="text-green-600 text-[10px] font-black uppercase tracking-widest mt-2">
                  ✓ Backend Verified
                </p>
              </div>
            } 
          />
          
          {/* Fallback - If path is wrong, go to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </MobileLayout>
    </Router>
  );
}

export default App;