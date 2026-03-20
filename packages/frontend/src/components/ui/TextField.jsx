import React from 'react';

const TextField = ({ label, error, className = '', ...props }) => {
  return (
    <div className="w-full text-left mb-6">
      {label && (
        <label className="block text-[10px] font-black text-orange-600 uppercase tracking-widest mb-2 px-1">
          {label}
        </label>
      )}
      
      <input
        // 1. We use dj-input-underline for the sleek login look
        // 2. We allow className to override if needed
        className={`dj-input-underline ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      
      {error && (
        <p className="mt-2 text-[11px] text-red-600 font-bold uppercase tracking-tight px-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default TextField;