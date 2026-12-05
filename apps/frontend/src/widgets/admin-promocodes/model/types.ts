export interface Promocode {
  code: string;
  discountPercent: number;
  maxDiscountAmount: number | null;
  applicableServices: string[] | null;
  expiresAt: string | null;
  usageLimit: number | null;
  timesUsed: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  category?: string;
  type?: string;
  price?: number;
}

export interface CourseItem {
  id: string;
  title: string;
  category?: string;
  price?: number;
}
