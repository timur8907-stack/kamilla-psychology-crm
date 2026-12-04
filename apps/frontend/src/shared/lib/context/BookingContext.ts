import { createContext, useContext } from 'react';

// Using a type alias that allows strings to be compatible with original code
export type PurchaseType = 'single' | 'package' | 'course' | 'certificate' | 'slot' | string;

export interface BookingContextState {
  isOpen: boolean;
  purchaseType?: PurchaseType | null;
  initialPurchaseType?: PurchaseType | null;
  selectedCourse?: any | null;
  selectedPackage?: any | null; 
  preselectedServiceId?: string | null;
  categoryFilter?: string | null;
  openBooking: (serviceId?: string, categoryFilter?: string, purchaseType?: PurchaseType) => void;
  closeBooking: () => void;
}

export const BookingContext = createContext<BookingContextState | undefined>(undefined);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
