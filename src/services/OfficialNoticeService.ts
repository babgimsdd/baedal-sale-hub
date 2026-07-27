import { UnifiedDiscountEvent } from './types';
import { BaeminService } from './PlatformService/BaeminService';
import { YogiyoService } from './PlatformService/YogiyoService';
import { CoupangEatsService } from './PlatformService/CoupangEatsService';
import { DdangyoService } from './PlatformService/DdangyoService';
import { DeliverySpecialService } from './PlatformService/DeliverySpecialService';
import { MukkkaebiService } from './PlatformService/MukkkaebiService';
import { WemepoService } from './PlatformService/WemepoService';

export class OfficialNoticeService {
  /**
   * 모든 플랫폼 서비스에서 공식 검증된 이벤트 목록을 통합 수집
   */
  public static getAllOfficialEvents(): UnifiedDiscountEvent[] {
    const all = [
      ...BaeminService.getEvents(),
      ...YogiyoService.getEvents(),
      ...CoupangEatsService.getEvents(),
      ...DdangyoService.getEvents(),
      ...DeliverySpecialService.getEvents(),
      ...MukkkaebiService.getEvents(),
      ...WemepoService.getEvents(),
    ];

    // 중복 및 품절/종료 항목 제거
    const uniqueMap = new Map<string, UnifiedDiscountEvent>();
    all.forEach((item) => {
      if (!item.isSoldOut && item.isOfficial) {
        uniqueMap.set(item.id, item);
      }
    });

    return Array.from(uniqueMap.values());
  }

  /**
   * 6대 공식 카테고리별 필터링
   * - 신규가입
   * - 브랜드 할인
   * - 카드 할인
   * - 무료배달
   * - 공지사항
   * - 쿠폰
   */
  public static getEventsByCategory(category: string): UnifiedDiscountEvent[] {
    const all = this.getAllOfficialEvents();
    if (category === '전체') return all;
    return all.filter((e) => e.category === category || e.eventType === category);
  }

  /**
   * 공식 공지사항 및 주요 이벤트 리스트
   */
  public static getOfficialNotices(): UnifiedDiscountEvent[] {
    return this.getAllOfficialEvents().filter(
      (e) => e.category === '공지사항' || e.isOfficial
    );
  }
}
