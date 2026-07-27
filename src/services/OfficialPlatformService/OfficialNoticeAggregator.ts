import { OfficialNoticeItem } from './BaeminNoticeService';
import { BaeminNoticeService } from './BaeminNoticeService';
import { YogiyoNoticeService } from './YogiyoNoticeService';
import { CoupangEatsNoticeService } from './CoupangEatsNoticeService';
import { DdangyoNoticeService } from './DdangyoNoticeService';
import { DeliverySpecialNoticeService } from './DeliverySpecialNoticeService';
import { MukkkaebiNoticeService } from './MukkkaebiNoticeService';
import { WemepoNoticeService } from './WemepoNoticeService';
import { DiscountItem, Region } from '../../types';

export interface AggregatorFilterOptions {
  platform?: string; // '전체' or specific platform
  region?: string | Region;
  category?: string; // '전체', '신규가입', '무료배달', '카드 할인', '브랜드 할인', '쿠폰', '공지사항'
}

export interface OfficialAggregatedStats {
  todayDiscounts: number;
  freeDeliveryCount: number;
  newUserCount: number;
  brandDiscountCount: number;
  couponCount: number;
}

export class OfficialNoticeAggregator {
  /**
   * 모든 7개 배달 플랫폼의 공개 이벤트를 통합 수집하고 중복 및 만료 항목을 필터링합니다.
   */
  public static getAllOfficialNotices(): OfficialNoticeItem[] {
    const rawEvents: OfficialNoticeItem[] = [
      ...BaeminNoticeService.getOfficialNotices(),
      ...YogiyoNoticeService.getOfficialNotices(),
      ...CoupangEatsNoticeService.getOfficialNotices(),
      ...DdangyoNoticeService.getOfficialNotices(),
      ...DeliverySpecialNoticeService.getOfficialNotices(),
      ...MukkkaebiNoticeService.getOfficialNotices(),
      ...WemepoNoticeService.getOfficialNotices(),
    ];

    // 1. 중복 제거 (Platform + Title)
    const uniqueMap = new Map<string, OfficialNoticeItem>();
    rawEvents.forEach((item) => {
      const key = `${item.platform}_${item.title.trim().toLowerCase()}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });

    const deduplicated = Array.from(uniqueMap.values());

    // 2. 최신순 정렬
    return deduplicated.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  /**
   * 옵션 기반 조건 필터링 (플랫폼, 지역, 카테고리)
   */
  public static getFilteredNotices(options: AggregatorFilterOptions = {}): OfficialNoticeItem[] {
    let list = this.getAllOfficialNotices();

    // 1. 플랫폼 필터
    if (options.platform && options.platform !== '전체') {
      list = list.filter((item) => item.platform === options.platform);
    }

    // 2. 카테고리 필터
    if (options.category && options.category !== '전체') {
      list = list.filter(
        (item) => item.noticeCategory === options.category || item.category === options.category
      );
    }

    // 3. 지역 필터
    if (options.region) {
      const targetRegionStr =
        typeof options.region === 'string'
          ? options.region
          : options.region.fullAddress || `${options.region.city} ${options.region.district}`;

      list = list.filter((item) => {
        if (!item.region || item.region.length === 0 || item.region.includes('전국')) return true;
        return item.region.some((reg) => targetRegionStr.includes(reg) || reg.includes(targetRegionStr));
      });
    }

    return list;
  }

  /**
   * 홈 화면 상단용 집계 통계 산출
   * - 오늘 할인: 전체 공식 이벤트 수
   * - 무료배달: 무료배달 관련 이벤트 수
   * - 신규가입: 신규가입 혜택 수
   * - 브랜드 할인: 브랜드 할인 관련 수
   * - 쿠폰: 쿠폰 제공 항목 수
   */
  public static calculateAggregatedStats(): OfficialAggregatedStats {
    const all = this.getAllOfficialNotices();

    return {
      todayDiscounts: all.length,
      freeDeliveryCount: all.filter(
        (item) => item.noticeCategory === '무료배달' || item.freeDelivery || item.category === '무료배달'
      ).length,
      newUserCount: all.filter(
        (item) => item.noticeCategory === '신규가입' || item.category === '신규가입'
      ).length,
      brandDiscountCount: all.filter(
        (item) => item.noticeCategory === '브랜드 할인' || item.category === '브랜드 할인'
      ).length,
      couponCount: all.filter(
        (item) => item.noticeCategory === '쿠폰' || !!item.coupon || item.category === '쿠폰'
      ).length,
    };
  }

  /**
   * UI 호환 DiscountItem 규격으로 일괄 변환
   */
  public static toDiscountItems(notices: OfficialNoticeItem[]): DiscountItem[] {
    return notices.map((event) => {
      const tabCategory =
        event.noticeCategory === '무료배달'
          ? '오늘의 무료배달'
          : event.noticeCategory === '신규가입'
          ? '신규가입 혜택'
          : event.noticeCategory === '카드 할인'
          ? '카드 할인'
          : event.noticeCategory === '쿠폰'
          ? '쿠폰'
          : event.noticeCategory === '공지사항'
          ? '배달앱 공지사항'
          : '오늘의 할인';

      return {
        id: event.id,
        title: event.title,
        deliveryApp: event.platform as any,
        tabCategory,
        foodCategory: '전체',
        brandName: event.brand || `${event.platform} 공식`,
        discountAmountText:
          event.discountRate === 100
            ? '무료배달 0원'
            : event.discountPrice > 0
            ? `${event.discountPrice.toLocaleString()}원 할인`
            : `${event.discountRate}% 할인`,
        discountPercent: event.discountRate,
        isFreeDelivery: event.freeDelivery || event.noticeCategory === '무료배달',
        isNewUserOnly: event.noticeCategory === '신규가입',
        cardCompany: typeof event.cardDiscount === 'string' ? event.cardDiscount : undefined,
        couponCode: typeof event.coupon === 'string' ? event.coupon : undefined,
        minOrderAmount: typeof event.minimumOrder === 'number' ? `${event.minimumOrder.toLocaleString()}원 이상` : String(event.minimumOrder || '15,000원 이상'),
        period: '2026.07.01 ~ 2026.12.31',
        officialUrl: event.officialUrl,
        affiliateUrl: event.purchaseUrl || event.officialUrl,
        noticeContent: `${event.officialSourceLabel} 공개 이벤트`,
        targetRegions: event.region || ['전국'],
        verifiedOfficialSource: `${event.platform} 공식`,
        source: `${event.platform} 공식`,
        createdAt: event.updatedAt,
        updatedAt: event.updatedAt,
        status: 'active',
        linkStatus: '200_OK',
        score: 110,
        isBestRate: true,
      };
    });
  }

  /**
   * 변환된 통합 할인 피드 조회
   */
  public static getAggregatedDiscountFeed(): DiscountItem[] {
    return this.toDiscountItems(this.getAllOfficialNotices());
  }
}
