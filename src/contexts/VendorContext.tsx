// NEW IMPLEMENTATION START
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import "@/i18n/i18n";

export type VendorType = 'Retail' | 'Hotel' | 'Buffet' | 'Event' | 'Movies';


interface VendorContextValue {
  vendorType: VendorType;
  setVendorType: (v: VendorType) => void;
}

const VendorContext = createContext<VendorContextValue | undefined>(undefined);

export function VendorProvider({ children }: { children: ReactNode }) {
  const [vendorType, setVendorType] = useState<VendorType>('Hotel');

  return (
    <VendorContext.Provider value={{ vendorType, setVendorType }}>
      {children}
    </VendorContext.Provider>
  );
}

export function useVendorContext() {
  const context = useContext(VendorContext);
  if (context === undefined) {
    throw new Error('useVendorContext must be used within a VendorProvider');
  }
  return context;
}
// NEW IMPLEMENTATION END