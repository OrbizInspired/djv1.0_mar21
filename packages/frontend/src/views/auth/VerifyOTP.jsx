import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField } from '@/components/ui'; 
import { AuthService } from '@/services/AuthService';
import { useTimer } from '@/hooks/useTimer';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const mobile = AuthService.getStoredMobile();
  
  const { seconds, canResend, resetTimer } = useTimer(AuthService.OTP_EXPIRY_TIME || 60);

  // Auto-fill logic only
  useEffect(() => {
    const savedOtp = localStorage.getItem('temp_dj_otp');
    if (savedOtp) {
      setOtp(savedOtp);
    }
  }, []);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await AuthService.verifyOtp(otp);
      
      // Force navigation immediately
      if (response.is_new_user) {
        navigate('/register'); 
      } else {
        navigate('/dashboard'); 
      }
    } catch (err) {
      console.error("Verification Error:", err);
      setError("Invalid OTP code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await AuthService.resendOtp(mobile);
      resetTimer();
    } catch (err) {
      setError("Failed to resend. Check connection.");
    }
  };

  return (
    <div className="flex flex-col h-full w-full justify-center px-10 space-y-12 bg-white">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Confirm it's you</h2>
        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">
          Code sent to <span className="text-orange-500">+91 {mobile}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="space-y-10">
        <TextField 
          className="text-5xl tracking-[0.4em] font-black text-center border-b-4 focus:border-orange-500 py-4"
          value={otp} 
          autoFocus
          placeholder="000000"
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} 
        />
        
        {error && <p className="text-[10px] text-red-500 font-black text-center uppercase tracking-widest">{error}</p>}

        <Button type="submit" disabled={loading || otp.length < 4} className="h-16 shadow-2xl">
          {loading ? "VERIFYING..." : 'VERIFY & CONTINUE'}
        </Button>
      </form>

      <div className="flex flex-col items-center space-y-4 pt-4">
        {!canResend ? (
          <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">
            Resend in <span className="text-gray-900">00:{seconds < 10 ? `0${seconds}` : seconds}</span>
          </p>
        ) : (
          <button 
            type="button"
            onClick={handleResend}
            className="text-xs font-black text-orange-600 uppercase tracking-widest border-b-2 border-orange-600 pb-1"
          >
            Resend OTP
          </button>
        )}
      </div>
    </div>
  );
};

export default VerifyOTP;