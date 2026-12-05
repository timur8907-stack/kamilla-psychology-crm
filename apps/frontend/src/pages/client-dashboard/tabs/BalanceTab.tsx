
import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { ClientDashboardData } from '@/src/entities/Client';
import {  useBooking  } from '@/src/shared/lib/context/BookingContext';;

import { useBalanceTab } from './hooks/balance/useBalanceTab';
import { ActiveBalances } from './components/balance/ActiveBalances';
import { AvailablePackages } from './components/balance/AvailablePackages';
import { HowPackagesWork } from './components/balance/HowPackagesWork';
import { PurchaseModal } from './components/balance/PurchaseModal';

export const BalanceTab = () => {
  const { data } = useOutletContext<{ data: ClientDashboardData | null; }>();
  const { openBooking } = useBooking();
  
  const {
    eligibleServices,
    isLoadingServices,
    getPackagesForService,
    selectedPackage,
    promoCode,
    setPromoCode,
    promoDiscount,
    setPromoDiscount,
    promoStatus,
    setPromoStatus,
    isValidatingPromo,
    isSubmitting,
    purchaseError,
    handleOpenBuyModal,
    handleCloseModal,
    handleApplyPromo,
    calculatePricing,
    handleConfirmPurchase,
  } = useBalanceTab();

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-300">
      
      {/* 1. Active Packages */}
      <ActiveBalances data={data} openBooking={openBooking} />
      
      <hr className="border-t border-stone-200/60" />

      {/* 2. Available Packages */}
      <AvailablePackages 
        eligibleServices={eligibleServices}
        isLoadingServices={isLoadingServices}
        getPackagesForService={getPackagesForService}
        handleOpenBuyModal={handleOpenBuyModal}
      />
      
      {/* 3. How It Works */}
      <HowPackagesWork />

      {/* 4. Purchase Modal */}
      <PurchaseModal 
        selectedPackage={selectedPackage}
        handleCloseModal={handleCloseModal}
        isSubmitting={isSubmitting}
        promoCode={promoCode}
        setPromoCode={setPromoCode}
        promoDiscount={promoDiscount}
        setPromoDiscount={setPromoDiscount}
        promoStatus={promoStatus}
        setPromoStatus={setPromoStatus}
        isValidatingPromo={isValidatingPromo}
        handleApplyPromo={handleApplyPromo}
        purchaseError={purchaseError}
        calculatePricing={calculatePricing}
        handleConfirmPurchase={handleConfirmPurchase}
      />
    </div>
  );
};
