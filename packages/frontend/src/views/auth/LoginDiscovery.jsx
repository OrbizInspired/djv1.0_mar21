import React, { useState } from 'react';
import { api } from '../../api/client';
import { Button } from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import BrandMessage from '../../components/BrandMessage';

const LoginDiscovery = () => {
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDiscovery = async (e) => {
    e.preventDefault();
    if (mobile.length !== 10) return; // Prevent submission if not 10 digits
    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/public/discover?mobile=${mobile}`);
      const { status } = response.data;
      
      // Store the mobile temporarily to auto-fill the OTP or Registration page
      localStorage.setItem('temp_dj_mobile', mobile);

      if (status === 'NEW_USER') {
        window.location.href = '/register'; 
      } else {
        window.location.href = '/verify-otp';
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full py-6 px-6 overflow-y-auto bg-gray-50">
      
      <div className="flex justify-center mt-8 mb-10">
        <BrandMessage />
      </div>

      <form onSubmit={handleDiscovery} className="space-y-6 flex-grow flex flex-col justify-end pb-8">
        <div>
          <TextField
            label="MOBILE NUMBER"
            type="tel"
            placeholder="Enter 10-digit mobile"
            value={mobile}
            onChange={(e) => {
               const val = e.target.value.replace(/\D/g, '').slice(0, 10);
               setMobile(val);
               if (val.length > 0 && val.length < 10) {
                 setError('Please enter a valid 10-digit number');
               } else {
                 setError(''); // Clear error when valid
               }
            }}
            required
          />
          {error && <p className="text-red-500 text-[10px] font-bold mt-2 uppercase tracking-tighter">{error}</p>}
        </div>

        <Button 
          type="submit" 
          variant="primary"
          className="w-full h-14 text-lg" 
          disabled={loading || mobile.length !== 10}
        >
          {loading ? <div className="spinner" /> : 'Get Started'}
        </Button>
      </form>
    </div>
  );
};

export default LoginDiscovery;