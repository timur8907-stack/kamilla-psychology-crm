import { calculateFinalPrice, PromoValidationTarget, isPromoApplicable } from '@psychology-crm/shared';
import { db, clientCustomPrices, promocodes, servicePackages } from '@psychology-crm/db';
import { eq, and } from 'drizzle-orm';

export { calculateFinalPrice };

export class PricingService {
  static calculateFinalPrice = calculateFinalPrice;

  /**
   * Calculates the final price for a service/package, taking into account:
   * - Custom client prices
   * - Package discounts
   * - Promo codes
   */
  static async calculateBookingPrice(
    tx: any,
    clientId: number,
    service: any,
    purchaseType: string,
    promoCodeString?: string
  ) {
    let basePrice = service.price;
    
    // 1. Check custom prices
    const customPriceRows = await tx.select().from(clientCustomPrices)
      .where(and(eq(clientCustomPrices.userId, clientId), eq(clientCustomPrices.serviceId, service.id)));
    if (customPriceRows.length > 0) {
      basePrice = customPriceRows[0].customPrice;
    }

    // 2. Check packages
    let packageSize = 1;
    let packageDiscountPercent = 0;
    
    if (purchaseType !== 'use_balance' && purchaseType !== 'single') {
      const pkgs = await tx.select().from(servicePackages).where(
        purchaseType === 'package' 
          ? eq(servicePackages.serviceId, service.id) 
          : eq(servicePackages.id, purchaseType)
      );
      
      if (pkgs.length > 0) {
        packageSize = pkgs[0].packageSize;
        packageDiscountPercent = pkgs[0].discountPercent;
      } else if (purchaseType === 'package') {
        packageSize = 5;
        packageDiscountPercent = 10;
      }
    }

    // 3. Check promo code
    let discount = 0;
    let maxDiscountAmount: number | null = null;
    let appliedPromoCode: string | null = null;

    if (promoCodeString) {
      const cleanPromo = promoCodeString.trim().toLowerCase();
      const promoCodeRows = await tx.select().from(promocodes).where(eq(promocodes.code, cleanPromo)).for('update');
      
      if (promoCodeRows.length > 0) {
        const p = promoCodeRows[0];
        const isExpired = p.expiresAt && new Date().getTime() > new Date(p.expiresAt).getTime();
        const isLimitReached = p.usageLimit && (p.timesUsed || 0) >= p.usageLimit;
        
        const target: PromoValidationTarget = {
          id: service.id,
          category: service.category || 'therapy',
          type: service.type,
          isPackage: purchaseType !== 'single' && purchaseType !== 'use_balance'
        };
        const applicable = isPromoApplicable(p.applicableServices, target);
        
        if (isExpired) throw new Error('Срок действия промокода истек');
        if (isLimitReached) throw new Error('Лимит использований промокода исчерпан');
        if (!applicable) throw new Error('Промокод не применим к данной услуге');

        discount = p.discountPercent;
        maxDiscountAmount = p.maxDiscountAmount ?? null;
        appliedPromoCode = p.code;
      } else {
        throw new Error('Промокод не найден');
      }
    }

    const finalPrice = calculateFinalPrice(basePrice, packageSize, packageDiscountPercent, discount, maxDiscountAmount);

    return {
      basePrice,
      packageSize,
      packageDiscountPercent,
      discount,
      maxDiscountAmount,
      appliedPromoCode,
      finalPrice
    };
  }
}
