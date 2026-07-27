import { UnifiedDiscountEvent } from '../types';

export class CoupangEatsService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'cp-off-101',
      platform: '쿠팡이츠',
      brand: '쿠팡 와우',
      title: '쿠팡 와우 회원 무제한 0원 무료배달',
      category: '무료배달',
      discountRate: 100,
      discountPrice: 3000,
      originalPrice: 3000,
      freeDelivery: true,
      coupon: '와우 회원 자동혜택',
      minimumOrder: 15000,
      cardDiscount: false,
      eventType: 'FREE_DELIVERY',
      region: ['전국'],
      purchaseUrl: 'https://www.coupangeats.com/promotions/wow-free',
      officialUrl: 'https://www.coupangeats.com/promotions/wow-free',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'cp-off-102',
      platform: '쿠팡이츠',
      brand: '도미노피자',
      title: '도미노피자 쿠팡이츠 타임딜 8,000원 공식 쿠폰',
      category: '쿠폰',
      discountRate: 32,
      discountPrice: 8000,
      originalPrice: 25000,
      freeDelivery: true,
      coupon: 'DOMINO8000',
      minimumOrder: 25000,
      cardDiscount: false,
      eventType: 'COUPON',
      region: ['전국'],
      purchaseUrl: 'https://www.coupangeats.com/promotions/domino-deal',
      officialUrl: 'https://www.coupangeats.com/promotions/domino-deal',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
