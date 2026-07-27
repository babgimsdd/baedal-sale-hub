import { OfficialNoticeItem } from './BaeminNoticeService';

export class MukkkaebiNoticeService {
  private static notices: OfficialNoticeItem[] = [
    {
      id: 'mk-notice-001',
      platform: '먹깨비',
      brand: '먹깨비',
      title: '전국 공공배달 먹깨비 첫 가입 3,000원 할인 쿠폰',
      category: '신규가입',
      noticeCategory: '신규가입',
      officialSourceLabel: '먹깨비 공식',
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
    {
      id: 'mk-notice-002',
      platform: '먹깨비',
      brand: '먹깨비',
      title: '지자체 배달팁 지원금 매일 2,000원 쿠폰 증정',
      category: '무료배달',
      noticeCategory: '무료배달',
      officialSourceLabel: '먹깨비 공식',
      discountRate: 100,
      discountPrice: 2000,
      originalPrice: 2000,
      freeDelivery: true,
      coupon: 'TIPSUPPORT',
      minimumOrder: 15000,
      cardDiscount: false,
      eventType: 'FREE_DELIVERY',
      region: ['충청북도', '경상북도', '전라남도', '강원특별자치도'],
      purchaseUrl: 'https://www.mukkebi.com/event/delivery-tip-support',
      officialUrl: 'https://www.mukkebi.com/event/delivery-tip-support',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getOfficialNotices(): OfficialNoticeItem[] {
    return this.notices.filter((item) => !item.isSoldOut && item.isOfficial);
  }
}
