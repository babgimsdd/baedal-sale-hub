import { UnifiedDiscountEvent } from '../types';

export class MukkkaebiService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'mk-off-101',
      platform: '먹깨비',
      brand: '먹깨비',
      title: '전국 공공배달 먹깨비 첫 가입 3,000원 할인 쿠폰',
      category: '신규가입',
      discountRate: 25,
      discountPrice: 3000,
      originalPrice: 12000,
      freeDelivery: false,
      coupon: 'MUKKEBI3000',
      minimumOrder: 12000,
      cardDiscount: false,
      eventType: 'NEW_USER',
      region: ['전국'],
      purchaseUrl: 'https://www.mukkebi.com/event/new-user',
      officialUrl: 'https://www.mukkebi.com/event/new-user',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
