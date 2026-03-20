import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@api/client';
import { LocationService } from '@/services/LocationService';
import { Button, TextField } from '@/components/ui';
import { AddressSection, CategorySection, BrandMessage } from '@/components';
import { MapPin } from 'lucide-react'; 

const RegisterStore = () => {
  const navigate = useNavigate();
  const [gpsLoading, setGpsLoading] = useState(false);
  const [coords, setCoords] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    master_category_id: '', 
    category_id: '', 
    pincode: '',
    area: '',
    unit_no: '',
    road_name: '', 
    landmark: '',
    city_name: '',
    state_name: '',
    is_active: true
  });

  const handleGPSDetect = async () => {
    setGpsLoading(true);
    try {
      const pos = await LocationService.getCurrentPosition();
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      
      const addr = await LocationService.resolveAddress(
        pos.coords.latitude, 
        pos.coords.longitude
      );
      
      if (addr) {
        setFormData(prev => ({ 
          ...prev, 
          pincode: addr.pincode || prev.pincode,
          city_name: addr.city || prev.city_name,
          state_name: addr.state || prev.state_name,
          area: addr.area || prev.area
        }));
      }
    } catch (err) {
      alert("Please enable location permissions.");
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        master_category_id: parseInt(formData.master_category_id, 10) || 0,
        category_id: parseInt(formData.category_id, 10) || 0,
        latitude: coords ? parseFloat(coords.lat) : 0.0,
        longitude: coords ? parseFloat(coords.lng) : 0.0,
      };

      await api.post('/merchant/register', payload);
      navigate('/dashboard'); 
    } catch (err) {
      alert("Registration failed. Please check your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pb-12">
      {/* 1. Brand Header */}
      <div className="w-full bg-white pt-10 pb-4 px-6 shadow-sm mb-6">
        <BrandMessage />
      </div>

      <div className="w-full max-w-md px-4">
        {/* 2. Main Form Card */}
        <div className="bg-white rounded-[40px] shadow-xl border border-gray-100 p-8 pt-10 relative">
          
          {/* 📍 Map Pin: Top Right Corner of the Card */}
          <button 
            type="button"
            onClick={handleGPSDetect}
            disabled={gpsLoading}
            className={`absolute -top-4 -right-2 p-4 rounded-2xl shadow-2xl transition-all active:scale-90 z-10 
              ${coords ? 'bg-green-600' : 'bg-gray-900'} text-white`}
          >
            <MapPin size={24} className={gpsLoading ? "animate-bounce" : ""} />
          </button>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div>
              <h2 className="text-2xl font-black text-gray-900 italic tracking-tight">STORE SETUP</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Step 1: Onboarding</p>
            </div>

            {/* Business Name */}
            <TextField 
              label="BUSINESS NAME" 
              placeholder="e.g. Josh Fashion Hub"
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required
            />

            {/* Category Logic */}
            <div className="pt-2">
              <CategorySection 
                formData={formData} 
                setFormData={setFormData} 
              />
            </div>

            {/* Detailed Address Grid */}
            <div className="pt-4 border-t border-gray-50">
               <AddressSection 
                 formData={formData} 
                 setFormData={setFormData} 
               />
            </div>

            <Button 
              type="submit" 
              disabled={submitting}
              className="w-full h-16 rounded-2xl bg-gray-900 text-white font-black uppercase tracking-widest shadow-lg mt-6"
            >
              {submitting ? "LAUNCHING..." : "LAUNCH STORE"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterStore;