import React, { useState, useEffect } from 'react';
import { merchantStoreApi } from '../../api/merchant_store'; // 🌟 Using the clean API Layer
import { Button } from '../../components/ui/Button';
import BrandMessage from '../../components/BrandMessage';

const RegisterStore = () => {
  // 🛡️ SECURITY GUARD
  useEffect(() => {
    const tempMobile = localStorage.getItem('temp_dj_mobile');
    if (!tempMobile) {
      window.location.href = '/'; 
    }
  }, []);

  const [categories, setCategories] = useState([]); 
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [coords, setCoords] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState(''); 
  
  // UI States
  const [detectedGeoText, setDetectedGeoText] = useState('');
  const [isManualOverride, setIsManualOverride] = useState(true); 

  // 🌟 Added is_active to the state, defaulting to true
  const [formData, setFormData] = useState({
    name: '', category_id: '', state_id: '', city_id: '', pincode: '', area: '', landmark: '', address: '', is_active: true
  });

  // 🌟 Clean API Calls via Service Layer
  useEffect(() => {
    merchantStoreApi.getStates().then(res => setStates(res.data || []));
    merchantStoreApi.getCategories().then(res => setCategories(res.data || []));
  }, []);

  useEffect(() => {
    if (formData.state_id) {
      merchantStoreApi.getCities(formData.state_id).then(res => setCities(res.data || []));
    } else {
      setCities([]);
    }
  }, [formData.state_id]);

  // --- Google Maps Logic ---
  const resolveLocation = async (lat, lng) => {
    try {
      setGpsError('Resolving address...');
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

      if (!apiKey) {
         setGpsError('API Key missing. Coordinates locked.');
         return; 
      }

      const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`);
      const data = await res.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0]; 
        
        let fetchedPincode = '';
        let fetchedArea = '';
        let fetchedState = '';
        let fetchedCity = '';

        result.address_components.forEach(comp => {
          if (comp.types.includes('postal_code')) fetchedPincode = comp.long_name;
          if (comp.types.includes('sublocality') || comp.types.includes('neighborhood') || comp.types.includes('route')) fetchedArea = comp.long_name;
          if (comp.types.includes('administrative_area_level_1')) fetchedState = comp.long_name;
          if (comp.types.includes('locality') || comp.types.includes('administrative_area_level_2')) {
             if (!fetchedCity) fetchedCity = comp.long_name; 
          }
        });

        if (fetchedCity && fetchedState) {
           setDetectedGeoText(`${fetchedCity}, ${fetchedState}`);
           setIsManualOverride(false); 
        }

        let matchedStateId = formData.state_id;
        let matchedCityId = formData.city_id;
        
        if (fetchedState) {
          const stateMatch = states.find(s => s.name.toLowerCase() === fetchedState.toLowerCase());
          if (stateMatch) {
             matchedStateId = stateMatch.id;
          }
        }

        setFormData(prev => ({
          ...prev,
          state_id: matchedStateId || prev.state_id,
          city_id: matchedCityId || prev.city_id,
          pincode: fetchedPincode || prev.pincode,
          area: fetchedArea || prev.area,
          address: result.formatted_address || prev.address
        }));
        
        setGpsError(''); 
      } else {
        setGpsError('Address not found on Google Maps.');
      }
    } catch (error) {
      console.error("Geocoding failed", error);
      setGpsError('Coordinates locked, but auto-fill failed.');
    }
  };

  const requestGPS = () => {
    setGpsError('Locating...');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCoords({ lat, lng });
          resolveLocation(lat, lng); 
        },
        (err) => setGpsError('Location access denied.'),
        { timeout: 10000, enableHighAccuracy: true }
      );
    } else {
      setGpsError('Browser does not support GPS');
    }
  };

  // --- API SUBMISSION LOGIC ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    const mobile = localStorage.getItem('temp_dj_mobile');
    if (!mobile) {
      window.location.href = '/';
      return;
    }

    try {
      const payload = {
        mobile: mobile,
        name: formData.name,
        state_id: parseInt(formData.state_id, 10),
        city_id: parseInt(formData.city_id, 10),
        category_id: parseInt(formData.category_id, 10), 
        pincode: formData.pincode.toString(),
        lat: coords.lat,
        lng: coords.lng,
        area: formData.area,
        landmark: formData.landmark || "",
        address: formData.address,
        is_active: formData.is_active // 🌟 Pass the active status to the backend
      };

      console.log("Sending payload to Go:", payload);
      
      // 🌟 Clean API Call
      const response = await merchantStoreApi.registerStore(payload);

      if (response.data && response.data.token) {
        localStorage.setItem('dj_token', response.data.token);
        localStorage.removeItem('temp_dj_mobile');
        window.location.href = '/dashboard'; 
      } else {
        alert('Store registered successfully!');
      }
    } catch (error) {
      console.error("API Error:", error);
      setFormError(error.response?.data?.error || 'Failed to register store. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full py-6 px-6 overflow-y-auto bg-gray-50">
      
      <BrandMessage className="scale-90 origin-top mb-4" />

      <form onSubmit={handleSubmit} className="space-y-5 pb-10">
        
        {/* Business Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Business Name</label>
          <input className="dj-input text-sm h-12" placeholder="e.g. Josh Electronics" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
        </div>

        {/* Business Category Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Business Category</label>
          <select 
            className="dj-input text-sm h-12 bg-white" 
            value={formData.category_id} 
            onChange={e => setFormData({...formData, category_id: e.target.value})} 
            required
          >
            <option value="">Select Category</option>
            {categories.map((c, i) => (
              <option key={c.id || c.ID || `cat-${i}`} value={c.id || c.ID}>{c.name || c.Name}</option>
            ))}
          </select>
        </div>

        {/* GPS Action Card */}
        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${coords && !gpsError ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Store Coordinates</p>
              {coords && !gpsError ? (
                <p className="text-xs text-green-600 font-bold truncate">Google Maps Locked</p>
              ) : (
                <p className="text-xs text-orange-500 font-bold truncate">{gpsError || "Location required"}</p>
              )}
            </div>
          </div>
          
          <Button 
            type="button" 
            variant={coords ? "secondary" : "primary"} 
            onClick={requestGPS} 
            className="w-full h-12 px-5 text-sm flex items-center justify-between"
          >
            <span>{coords ? "Refresh Google Location" : "Detect My Store Location"}</span>
            <svg className="w-4 h-4 shrink-0 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </Button>
        </div>

        {/* Detailed Address */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Detailed Address</label>
          <input className="dj-input text-sm h-12" placeholder="Shop No, Building Name, Street" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required />
        </div>

        {/* Landmark */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Landmark (Optional)</label>
          <input className="dj-input text-sm h-12" placeholder="e.g. Opposite Metro Pillar 42" value={formData.landmark} onChange={e => setFormData({...formData, landmark: e.target.value})} />
        </div>

        {/* Pincode & Area */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pincode</label>
            <input type="number" className="dj-input text-sm h-12" value={formData.pincode} onChange={e => setFormData({...formData, pincode: e.target.value.slice(0,6)})} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Area / Locality</label>
            <input className="dj-input text-sm h-12" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} required />
          </div>
        </div>

        {/* --- DYNAMIC REGION BLOCK --- */}
        <div className="flex flex-col gap-2 p-3 rounded-xl border border-gray-200 shadow-sm bg-white">
          <div className="flex justify-between items-center">
             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">City & State</label>
             {detectedGeoText && (
               <button type="button" onClick={() => setIsManualOverride(!isManualOverride)} className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">
                 {isManualOverride ? "Use GPS Data" : "Override"}
               </button>
             )}
          </div>
          
          {!isManualOverride && detectedGeoText ? (
             <div className="flex items-center gap-2 text-sm font-bold text-gray-700 h-10 px-3 bg-green-50 rounded-lg border border-green-200">
                📍 {detectedGeoText}
             </div>
          ) : (
             <div className="grid grid-cols-2 gap-4 mt-1">
                <div className="flex flex-col gap-1.5">
                  <select className="dj-input text-sm h-10 bg-white" value={formData.state_id} onChange={e => setFormData({...formData, state_id: e.target.value, city_id: ''})} required>
                    <option value="">Select State</option>
                    {states.map((s, i) => <option key={s.id || s.ID || `state-${i}`} value={s.id || s.ID}>{s.name || s.Name}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <select className="dj-input text-sm h-10 bg-white" disabled={!cities.length} value={formData.city_id} onChange={e => setFormData({...formData, city_id: e.target.value})} required>
                    <option value="">Select City</option>
                    {cities.map((c, i) => <option key={c.id || c.ID || `city-${i}`} value={c.id || c.ID}>{c.name || c.Name}</option>)}
                  </select>
                </div>
             </div>
          )}
        </div>

        {/* 🌟 NEW: Active / Inactive Toggle */}
        <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div>
            <p className="text-sm font-bold text-gray-800">Store Status</p>
            <p className="text-[10px] text-gray-500">Visible to customers on launch</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={formData.is_active}
              onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1a1a1a]"></div>
          </label>
        </div>

        {/* Error Message Display */}
        {formError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-center">
            <p className="text-red-600 text-xs font-bold">{formError}</p>
          </div>
        )}

        <Button type="submit" variant="primary" className="w-full mt-2 h-14 text-lg" disabled={!coords || loading}>
          {loading ? "Registering..." : "Launch My Store"}
        </Button>
      </form>
    </div>
  );
};

export default RegisterStore;