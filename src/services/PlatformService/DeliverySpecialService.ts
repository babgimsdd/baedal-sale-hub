import { UnifiedDiscountEvent } from '../types';

export class DeliverySpecialService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'dt-off-101',
      platform: '배달특급',
      brand: '경기도 공공배달',
      title: '경기도 공공배달 배달특급 주말 배달비 3,000원 쿠폰',
      category: '무료배달',
      discountRate: 100,
      discountPrice: 3000,
      originalPrice: 3000,
      freeDelivery: true,
      coupon: 'GG3000',
      minimumOrder: 15000,
      cardDiscount: false,
      eventType: 'FREE_DELIVERY',
      region: ['경기도'],
      purchaseUrl: 'https://www.specialdelivery.or.kr/event/weekend-free',
      officialUrl: 'https://www.specialdelivery.or.kr/event/weekend-free',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
