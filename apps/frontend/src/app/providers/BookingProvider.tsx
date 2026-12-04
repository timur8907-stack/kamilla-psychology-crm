import { useState, ReactNode } from 'react';
import { BookingContext, PurchaseType } from '@/src/shared/lib/context/BookingContext';

export const BookingProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>();
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [initialPurchaseType, setInitialPurchaseType] = useState<PurchaseType | undefined>();

  const openBooking = (type?: PurchaseType | string, serviceId?: string, category?: string) => {
    // Implementation placeholder - signature matches usage
  };

  const closeBooking = () => {
    setIsOpen(false);
    setPreselectedServiceId(undefined);
    setCategoryFilter(undefined);
    setInitialPurchaseType(undefined);
  };

  return (
    <BookingContext.Provider value={{ 
      isOpen, 
      preselectedServiceId, 
      categoryFilter, 
      initialPurchaseType, 
      purchaseType: initialPurchaseType || null,
      selectedCourse: null,
      selectedPackage: null,
      openBooking: (serviceId?: string, category?: string, purchaseType?: PurchaseType) => {
          setPreselectedServiceId(serviceId);
          setCategoryFilter(category);
          setInitialPurchaseType(purchaseType);
          setIsOpen(true);
      }, 
      closeBooking 
    }}>
      {children}
    </BookingContext.Provider>
  );
};
