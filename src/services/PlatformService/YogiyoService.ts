import { UnifiedDiscountEvent } from '../types';

export class YogiyoService {
  private static events: UnifiedDiscountEvent[] = [
    {
      id: 'yg-off-101',
      platform: '요기요',
      brand: '요기패스X',
      title: '요기패스X 매장 최소주문금액 충족 시 무제한 무료배달',
      category: '무료배달',
      discountRate: 100,
      discountPrice: 3000,
      originalPrice: 3000,
      freeDelivery: true,
      coupon: '자동적용',
      minimumOrder: 17000,
      cardDiscount: false,
      eventType: 'FREE_DELIVERY',
      region: ['전국'],
      purchaseUrl: 'https://www.yogiyo.co.kr/mobile/#/event/yogipassx',
      officialUrl: 'https://www.yogiyo.co.kr/mobile/#/event/yogipassx',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'yg-off-102',
      platform: '요기요',
      brand: 'BHC',
      title: 'BHC 치킨 요기요 공식 브랜드관 최대 5,000원 할인',
      category: '브랜드 할인',
      discountRate: 25,
      discountPrice: 5000,
      originalPrice: 20000,
      freeDelivery: true,
      coupon: 'BHC5000',
      minimumOrder: 20000,
      cardDiscount: false,
      eventType: 'BRAND_DISCOUNT',
      region: ['전국'],
      purchaseUrl: 'https://www.yogiyo.co.kr/mobile/#/event/bhc-brand',
      officialUrl: 'https://www.yogiyo.co.kr/mobile/#/event/bhc-brand',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getEvents(): UnifiedDiscountEvent[] {
    return this.events.filter((e) => !e.isSoldOut);
  }
}
