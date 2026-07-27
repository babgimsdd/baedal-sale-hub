import { OfficialNoticeItem } from './BaeminNoticeService';

export class WemepoNoticeService {
  private static notices: OfficialNoticeItem[] = [
    {
      id: 'wm-notice-001',
      platform: '위메프오',
      brand: '위메프오',
      title: '위메프오 단골 매장 픽업/배달 최대 10% 페이백',
      category: '쿠폰',
      noticeCategory: '쿠폰',
      officialSourceLabel: '위메프오 공식',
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
    {
      id: 'wm-notice-002',
      platform: '위메프오',
      brand: '위메프오',
      title: '[공지] 위메프오 프랜차이즈 릴레이 타임쿠폰 공지',
      category: '공지사항',
      noticeCategory: '공지사항',
      officialSourceLabel: '위메프오 공식',
      discountRate: 20,
      discountPrice: 4000,
      originalPrice: 20000,
      freeDelivery: false,
      coupon: 'RELAY4000',
      minimumOrder: 18000,
      cardDiscount: false,
      eventType: 'NOTICE',
      region: ['전국'],
      purchaseUrl: 'https://www.wmpo.co.kr/notice/brand-relay',
      officialUrl: 'https://www.wmpo.co.kr/notice/brand-relay',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getOfficialNotices(): OfficialNoticeItem[] {
    return this.notices.filter((item) => !item.isSoldOut && item.isOfficial);
  }
}
