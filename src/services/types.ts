export interface UnifiedDiscountEvent {
  id: string;
  platform: string;
  brand: string;
  title: string;
  category: string;
  discountRate: number;
  discountPrice: number;
  originalPrice: number;
  freeDelivery: boolean;
  coupon: boolean | string;
  minimumOrder: number | string;
  cardDiscount: boolean | string;
  eventType: string;
  region: string[];
  latitude?: number;
  longitude?: number;
  image?: string;
  purchaseUrl: string;
  officialUrl: string;
  isOfficial: boolean;
  isSoldOut: boolean;
  updatedAt: string;
}
