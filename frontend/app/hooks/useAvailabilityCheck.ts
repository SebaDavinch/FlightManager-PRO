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
      // Try backend check first
      (async () => {
        try {
          const res = await fetch(`/api/check?type=${checkType}&value=${encodeURIComponent(value)}`);
          if (res.ok) {
            const json = await res.json();
            if (json.available === true) {
              setIsAvailable(true);
              setStatus('available');
              setMessage(checkType === 'email' ? 'Email is available' : checkType === 'nickname' ? 'Nickname is available' : checkType === 'iata' ? 'IATA code is available' : 'ICAO code is available');
            } else if (json.available === false) {
              setIsAvailable(false);
              setStatus('unavailable');
              setMessage(checkType === 'email' ? 'This email is already registered' : checkType === 'nickname' ? 'This nickname is already taken' : checkType === 'iata' ? 'This IATA code is already in use' : 'This ICAO code is already in use');
            } else {
              // Backend couldn't determine — fallback to local check
              checkAvailability(value, checkType);
            }
          } else {
            checkAvailability(value, checkType);
          }
        } catch (err) {
          // Network or backend error — fallback to local check
          checkAvailability(value, checkType);
        }
      })();
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [value, checkType, debounceMs]);

  const checkAvailability = (val: string, type: 'email' | 'nickname' | 'iata' | 'icao') => {
    // Simulate async check - in real app this would be an API call
    setTimeout(() => {
      let taken = false;

      switch (type) {
        case 'email': {
          const savedAccountsStr = localStorage.getItem('accounts');
          const accounts = savedAccountsStr ? JSON.parse(savedAccountsStr) : [];
          taken = accounts.some((acc: any) => acc.email.toLowerCase() === val.toLowerCase());
          break;
        }
        case 'nickname': {
          const savedAccountsStr = localStorage.getItem('accounts');
          const accounts = savedAccountsStr ? JSON.parse(savedAccountsStr) : [];
          taken = accounts.some((acc: any) => acc.nickname.toLowerCase() === val.toLowerCase());
          break;
        }
        case 'iata': {
          const savedAirlinesStr = localStorage.getItem('savedAirlines');
          const airlines = savedAirlinesStr ? JSON.parse(savedAirlinesStr) : [];
          taken = airlines.some((airline: any) => airline.airline.iata === val.toUpperCase());
          break;
        }
        case 'icao': {
          const savedAirlinesStr = localStorage.getItem('savedAirlines');
          const airlines = savedAirlinesStr ? JSON.parse(savedAirlinesStr) : [];
          taken = airlines.some((airline: any) => airline.airline.icao === val.toUpperCase());
          break;
        }
      }

      setIsAvailable(!taken);
      setIsChecking(false);
      setStatus(taken ? 'unavailable' : 'available');
      
      if (taken) {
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
    }, 300); // Simulate network delay
  };

  return { isAvailable, isChecking, message, status };
}