import { OfficialNoticeItem } from './BaeminNoticeService';

export class DdangyoNoticeService {
  private static notices: OfficialNoticeItem[] = [
    {
      id: 'dd-notice-001',
      platform: '땡겨요',
      brand: '땡겨요',
      title: '신한 땡겨요 첫 주문 & 재주문 각 5,000원 쿠폰 지급',
      category: '신규가입',
      noticeCategory: '신규가입',
      officialSourceLabel: '땡겨요 공식',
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
    {
      id: 'dd-notice-002',
      platform: '땡겨요',
      brand: '땡겨요',
      title: '서울Pay / 지역화폐 결제 시 15% 중복 할인',
      category: '카드 할인',
      noticeCategory: '카드 할인',
      officialSourceLabel: '땡겨요 공식',
      discountRate: 15,
      discountPrice: 3000,
      originalPrice: 20000,
      freeDelivery: false,
      coupon: false,
      minimumOrder: 12000,
      cardDiscount: '서울Pay/지역화폐',
      eventType: 'CARD_DISCOUNT',
      region: ['서울특별시', '경기도', '인천광역시'],
      purchaseUrl: 'https://www.ddangyo.com/event/local-currency',
      officialUrl: 'https://www.ddangyo.com/event/local-currency',
      isOfficial: true,
      isSoldOut: false,
      updatedAt: new Date().toISOString(),
    },
  ];

  public static getOfficialNotices(): OfficialNoticeItem[] {
    return this.notices.filter((item) => !item.isSoldOut && item.isOfficial);
  }
}
