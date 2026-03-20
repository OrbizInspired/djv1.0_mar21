import { useState, useEffect, useCallback } from 'react';

/**
 * useTimer Hook
 * Handles the 60s countdown for OTP resend logic.
 */
export const useTimer = (initialSeconds = 60) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval = null;
    
    // Only start interval if active and time remains
    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((s) => s - 1);
      }, 1000);
    } else if (seconds === 0) {
      setIsActive(false);
      if (interval) clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds]);

  const resetTimer = useCallback(() => {
    setSeconds(initialSeconds);
    setIsActive(true);
  }, [initialSeconds]);

  return { 
    seconds, 
    isActive, 
    resetTimer, 
    // canResend is true only when timer hits 0
    canResend: seconds === 0 
  };
};