import { useState, useEffect } from 'react';

interface AvailabilityResult {
  isAvailable: boolean | null;
  isChecking: boolean;
  message: string;
  status: 'idle' | 'checking' | 'available' | 'unavailable';
}

/**
 * Hook for checking availability of email, nickname, IATA, ICAO
 * with debounced validation
 */
export function useAvailabilityCheck(
  value: string,
  checkType: 'email' | 'nickname' | 'iata' | 'icao',
  debounceMs: number = 500
): AvailabilityResult {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'unavailable'>('idle');

  useEffect(() => {
    // Reset if empty
    if (!value || value.length === 0) {
      setIsAvailable(null);
      setIsChecking(false);
      setMessage('');
      setStatus('idle');
      return;
    }

    // Skip checking if value doesn't meet minimum requirements
    if (checkType === 'nickname' && value.length < 3) {
      setIsAvailable(null);
      setIsChecking(false);
      setMessage('');
      setStatus('idle');
      return;
    }

    if (checkType === 'iata' && value.length !== 2) {
      setIsAvailable(null);
      setIsChecking(false);
      setMessage('');
      setStatus('idle');
      return;
    }

    if (checkType === 'icao' && value.length !== 3) {
      setIsAvailable(null);
      setIsChecking(false);
      setMessage('');
      setStatus('idle');
      return;
    }

    // Set checking state
    setIsChecking(true);
    setMessage('Checking availability...');
    setStatus('checking');

    // Debounce
    const timeoutId = setTimeout(() => {
      checkAvailability(value, checkType);
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [value, checkType, debounceMs]);

  const checkAvailability = async (val: string, type: 'email' | 'nickname' | 'iata' | 'icao') => {
    try {
      const query = new URLSearchParams({ type, value: val });
      const response = await fetch(`/api/check?${query.toString()}`);
      if (!response.ok) {
        throw new Error(`Status ${response.status}`);
      }

      const data = await response.json();
      const available = Boolean(data?.available);

      setIsAvailable(available);
      setIsChecking(false);
      setStatus(available ? 'available' : 'unavailable');

      if (!available) {
        switch (type) {
          case 'email':
            setMessage('This email is already registered');
            break;
          case 'nickname':
            setMessage('This nickname is already taken');
            break;
          case 'iata':
            setMessage('This IATA code is already in use');
            break;
          case 'icao':
            setMessage('This ICAO code is already in use');
            break;
        }
      } else {
        switch (type) {
          case 'email':
            setMessage('Email is available');
            break;
          case 'nickname':
            setMessage('Nickname is available');
            break;
          case 'iata':
            setMessage('IATA code is available');
            break;
          case 'icao':
            setMessage('ICAO code is available');
            break;
        }
      }
    } catch (error) {
      setIsAvailable(null);
      setIsChecking(false);
      setStatus('idle');
      setMessage('Unable to check availability right now');
    }
  };

  return { isAvailable, isChecking, message, status };
}