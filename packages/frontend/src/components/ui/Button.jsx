import React from 'react';

// 1. Define the component without "export" at the start
const Button = ({ 
  children, 
  type = 'button', 
  variant = 'primary', 
  loading = false, 
  disabled = false, 
  onClick,
  className = "" 
}) => {
  const baseStyles = "dj-btn h-14 w-full text-lg shadow-md transition-all duration-200 active:scale-[0.98]";
  
  const variants = {
    primary: "dj-btn-primary",
    outline: "border-2 border-gray-200 text-gray-600 bg-transparent",
    ghost: "text-gray-400 bg-transparent"
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="spinner" />
          <span>Processing...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
};

// 2. Export it as the default at the very bottom
export default Button;