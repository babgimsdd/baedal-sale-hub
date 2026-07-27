import { UnifiedDiscountEvent } from '../types';

export class DdangyoService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'dd-off-101',
      platform: '땡겨요',
      brand: '땡겨요',
      title: '신한 땡겨요 첫 주문 & 재주문 각 5,000원 쿠폰 지급',
      category: '신규가입',
      discountRate: 50,
      discountPrice: 5000,
      originalPrice: 10000,
      freeDelivery: false,
      coupon: 'WELCOME5000',
      minimumOrder: 10000,
      cardDiscount: false,
      eventType: 'NEW_USER',
      region: ['전국'],
      purchaseUrl: 'https://www.ddangyo.com/event/welcome-coupon',
      officialUrl: 'https://www.ddangyo.com/event/welcome-coupon',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
