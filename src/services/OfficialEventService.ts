import { DiscountItem } from '../types';
import { OfficialNoticeAggregator } from './OfficialPlatformService/OfficialNoticeAggregator';

export type OfficialDiscountType = 'AMOUNT' | 'RATE' | 'FREE_DELIVERY' | 'COUPON';

export type OfficialEventCategory =
  | '신규가입'
  | '무료배달'
  | '카드할인'
  | '브랜드할인'
  | '쿠폰'
  | '공지사항';

export interface OfficialEvent {
  id: string;
  platform: '배달의민족' | '요기요' | '쿠팡이츠' | '땡겨요' | '배달특급' | '먹깨비' | '위메프오' | string;
  title: string;
  description: string;
  discountType: OfficialDiscountType;
  discountValue: number;
  minimumOrder?: string;
  cardCompany?: string;
  region?: string[];
  startDate: string;
  endDate: string;
  officialUrl: string;
  image?: string;
  updatedAt: string;
  category: OfficialEventCategory;
  isOfficial: boolean;
}

export interface OfficialStats {
  todayDiscounts: number;
  freeDeliveryCount: number;
  newUserCount: number;
  couponCount: number;
}

export class OfficialEventService {
  public getTopStats(): OfficialStats {
    const stats = OfficialNoticeAggregator.calculateAggregatedStats();
    return {
      todayDiscounts: stats.todayDiscounts,
      freeDeliveryCount: stats.freeDeliveryCount,
      newUserCount: stats.newUserCount,
      couponCount: stats.couponCount,
    };
  }

  public getDiscountItemsFeed(): DiscountItem[] {
    return OfficialNoticeAggregator.getAggregatedDiscountFeed();
  }
}

export const officialEventService = new OfficialEventService();
