import React from 'react';
import BrandHeader from '../../components/ui/BrandHeader';

const MerchantDashboard = () => {
  // Stats represent the "Impact" cards
  const stats = [
    { label: 'Total Reach', value: '1.2K', color: 'text-blue-600' },
    { label: 'Active Deals', value: '3', color: 'text-[#D48806]' },
    { label: 'Store Views', value: '450', color: 'text-green-600' }
  ];

  return (
    <div className="flex flex-col h-full w-full py-6 px-6 overflow-y-auto animate-in fade-in duration-500">
      <BrandHeader subtitle="Merchant Dashboard" plan="PREMIUM" />

      {/* Hero Stats Section */}
      <div className="grid grid-cols-3 gap-3 my-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className={`text-xl font-[900] ${stat.color}`}>{stat.value}</span>
            <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-1">
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* Main Action Area */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Store Management</h3>
        
        <button className="dj-btn-primary h-24 rounded-3xl flex flex-col items-center justify-center gap-1">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-lg font-bold">Post New Deal</span>
          </div>
          <span className="text-[10px] opacity-80 font-medium">Broadcast to nearby customers</span>
        </button>

        <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800">Your Store is Live</p>
            <p className="text-[10px] text-slate-500 font-medium">Verified at: Mumbai, MH</p>
          </div>
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default MerchantDashboard;