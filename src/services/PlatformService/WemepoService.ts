import { UnifiedDiscountEvent } from '../types';

export class WemepoService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'wm-off-101',
      platform: '위메프오',
      brand: '위메프오',
      title: '위메프오 단골 매장 픽업/배달 최대 10% 페이백',
      category: '쿠폰',
      discountRate: 10,
      discountPrice: 2000,
      originalPrice: 20000,
      freeDelivery: false,
      coupon: 'PAYBACK10',
      minimumOrder: 10000,
      cardDiscount: false,
      eventType: 'COUPON',
      region: ['전국'],
      purchaseUrl: 'https://www.wmpo.co.kr/event/payback-10',
      officialUrl: 'https://www.wmpo.co.kr/event/payback-10',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
