import React, { createContext, useContext, useState, useEffect } from 'react';

const JurisdictionContext = createContext();

export const jurisdictions = {
  ZA: { 
    code: 'ZA', 
    name: 'South Africa', 
    flag: '🇿🇦', 
    currency: 'ZAR',
    currencySymbol: 'R',
    available: true,
    taxYear: '2026/2027',
  },
  US: {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    currencySymbol: '$',
    available: true,
    taxYear: '2026',
  },
  CA: { 
    code: 'CA', 
    name: 'Canada', 
    flag: '🇨🇦', 
    currency: 'CAD',
    currencySymbol: 'C$',
    available: false,
  },
  UK: { 
    code: 'UK', 
    name: 'United Kingdom', 
    flag: '🇬🇧', 
    currency: 'GBP',
    currencySymbol: '£',
    available: false,
  },
  AU: { 
    code: 'AU', 
    name: 'Australia', 
    flag: '🇦🇺', 
    currency: 'AUD',
    currencySymbol: 'A$',
    available: false,
  },
};

// Whether the visitor has already been asked (or was told directly, e.g. via
// a jurisdiction-specific link like /us) which country they're in — kept as
// real React state here, not just a flag read once inside JurisdictionGate's
// own useState initializer, so a programmatic answer (markJurisdictionChosen)
// actually re-renders the gate away instead of silently writing to
// localStorage a mounted gate never re-reads.
export const JURISDICTION_CHOSEN_STORAGE_KEY = 'advisorypro_jurisdiction_chosen';

export const JurisdictionProvider = ({ children }) => {
  const [jurisdiction, setJurisdiction] = useState(() => {
    const saved = localStorage.getItem('jurisdiction');
    return saved && jurisdictions[saved]?.available ? saved : 'ZA';
  });
  const [jurisdictionChosen, setJurisdictionChosen] = useState(() => {
    try {
      return localStorage.getItem(JURISDICTION_CHOSEN_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem('jurisdiction', jurisdiction);
  }, [jurisdiction]);

  const currentJurisdiction = jurisdictions[jurisdiction];

  const switchJurisdiction = (code) => {
    if (jurisdictions[code]?.available) {
      setJurisdiction(code);
    }
  };

  const markJurisdictionChosen = () => {
    try {
      localStorage.setItem(JURISDICTION_CHOSEN_STORAGE_KEY, 'true');
    } catch {
      // localStorage unavailable; the gate will just re-show next visit.
    }
    setJurisdictionChosen(true);
  };

  const isUS = jurisdiction === 'US';
  const isZA = jurisdiction === 'ZA';

  return (
    <JurisdictionContext.Provider value={{
      jurisdiction,
      currentJurisdiction,
      switchJurisdiction,
      jurisdictionChosen,
      markJurisdictionChosen,
      isUS,
      isZA,
      jurisdictions: Object.values(jurisdictions),
    }}>
      {children}
    </JurisdictionContext.Provider>
  );
};

export const useJurisdiction = () => {
  const context = useContext(JurisdictionContext);
  if (!context) {
    throw new Error('useJurisdiction must be used within a JurisdictionProvider');
  }
  return context;
};
