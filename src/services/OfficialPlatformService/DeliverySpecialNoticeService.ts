import { OfficialNoticeItem } from './BaeminNoticeService';

export class DeliverySpecialNoticeService {
  private static notices: OfficialNoticeItem[] = [
    {
      id: 'dt-notice-001',
      platform: '배달특급',
      brand: '경기도 공공배달',
      title: '경기도 공공배달 배달특급 주말 배달비 3,000원 쿠폰',
      category: '무료배달',
      noticeCategory: '무료배달',
      officialSourceLabel: '배달특급 공식',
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
    {
      id: 'dt-notice-002',
      platform: '배달특급',
      brand: '배달특급',
      title: '[공지] 배달특급 지역화폐 결제 5% 소득공제 및 상생 이벤트',
      category: '공지사항',
      noticeCategory: '공지사항',
      officialSourceLabel: '배달특급 공식',
      discountRate: 5,
      discountPrice: 1000,
      originalPrice: 20000,
      freeDelivery: false,
      coupon: false,
      minimumOrder: 15000,
      cardDiscount: '경기지역화폐',
      eventType: 'NOTICE',
      region: ['경기도'],
      purchaseUrl: 'https://www.specialdelivery.or.kr/notice/local-tax',
      officialUrl: 'https://www.specialdelivery.or.kr/notice/local-tax',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getOfficialNotices(): OfficialNoticeItem[] {
    return this.notices.filter((item) => !item.isSoldOut && item.isOfficial);
  }
}
