import { db, promocodes } from '@psychology-crm/db';
import { isPromoApplicable, PromoValidationTarget } from "@psychology-crm/shared";
import { eq } from 'drizzle-orm';

export const validatePromoCode = async (promo: string, target?: PromoValidationTarget) => {
  const cleanCode = promo.trim().toLowerCase();
  const promoCodeRows = await db.select().from(promocodes).where(eq(promocodes.code, cleanCode));
  if (promoCodeRows.length === 0) {
    return { valid: false, discountPercent: 0, error: 'Промокод не найден' };
  }
  const p = promoCodeRows[0];
  
  if (p.expiresAt && new Date().getTime() > new Date(p.expiresAt).getTime()) {
    return { valid: false, discountPercent: 0, error: 'Срок действия промокода истек' };
  }
  if (p.usageLimit && (p.timesUsed || 0) >= p.usageLimit) {
    return { valid: false, discountPercent: 0, error: 'Лимит использований промокода исчерпан' };
  }
  if (target && !isPromoApplicable(p.applicableServices, target)) {
    return { valid: false, discountPercent: 0, error: 'Промокод не применим к данной услуге или курсу' };
  }
  return { 
    valid: true, 
    code: p.code,
    discountPercent: p.discountPercent,
    maxDiscountAmount: p.maxDiscountAmount,
    applicableServices: p.applicableServices 
  };
};
