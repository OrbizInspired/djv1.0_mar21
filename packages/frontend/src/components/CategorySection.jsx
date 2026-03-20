import React, { useState, useEffect } from 'react';
import { merchantStoreApi } from '../api/merchant_store';

const CategorySection = ({ formData, setFormData, onGpsRequest, gpsLoading, hasCoords }) => {
  const [masterCategories, setMasterCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  // Load Masters
  useEffect(() => {
    merchantStoreApi.getCategories().then(res => setMasterCategories(res.data || []));
  }, []);

  // Load Subs
  useEffect(() => {
    if (formData.master_category_id) {
      merchantStoreApi.getSubCategories(formData.master_category_id).then(res => setSubCategories(res.data || []));
    } else {
      setSubCategories([]);
    }
  }, [formData.master_category_id]);

  return (
    <div className="space-y-10 relative pt-4">
      {/* 📍 GPS Pin Trigger - Integrated into Category Header */}
      <button 
        type="button" 
        onClick={onGpsRequest}
        className="absolute -top-4 right-0 p-2 transition-transform active:scale-90"
      >
        <svg 
          className={`w-6 h-6 ${gpsLoading ? 'animate-spin' : hasCoords ? 'text-orange-600' : 'text-gray-300'}`} 
          fill={hasCoords ? "currentColor" : "none"} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {/* Master Category */}
      <div className="border-b border-gray-200">
        <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-1">Business Category</label>
        <select 
          className={`w-full py-2 bg-transparent outline-none text-base font-semibold appearance-none ${!formData.master_category_id ? 'text-orange-500 font-bold' : 'text-gray-900'}`}
          value={formData.master_category_id}
          onChange={e => setFormData(prev => ({ ...prev, master_category_id: e.target.value, category_id: '' }))}
        >
          <option value="">Select Category to Start</option>
          {masterCategories.map(c => <option key={c.id || c.ID} value={c.id || c.ID}>{c.name || c.Name}</option>)}
        </select>
      </div>

      {/* Sub Category */}
      {formData.master_category_id && (
        <div className="border-b border-gray-200 animate-in fade-in slide-in-from-top-2">
          <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-1">Sub Category</label>
          <select 
            className="w-full py-2 bg-transparent outline-none text-base font-semibold appearance-none text-gray-900"
            value={formData.category_id}
            onChange={e => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
          >
            <option value="">Choose specific type...</option>
            {subCategories.map(c => <option key={c.id || c.ID} value={c.id || c.ID}>{c.name || c.Name}</option>)}
          </select>
        </div>
      )}
    </div>
  );
};

export default CategorySection;