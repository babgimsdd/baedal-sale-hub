import { UnifiedDiscountEvent } from './types';

export class RankingService {
  /**
   * 랭킹 가중치 계산
   * 1. 할인율이 높은 순 (+ discountRate)
   * 2. 무료배달 우선 (+ 50점)
   * 3. 공식 이벤트 우선 (+ 100점)
   * 4. 신규 이벤트 우선 (+ 30점)
   */
  public static calculateUnifiedScore(event: UnifiedDiscountEvent): number {
    let score = 0;

    // 1. 공식 이벤트 가산점
    if (event.isOfficial) {
      score += 100;
    }

    // 2. 무료배달 가산점
    if (event.freeDelivery) {
      score += 50;
    }

    // 3. 할인율 반영
    if (event.discountRate) {
      score += event.discountRate;
    }

    // 4. 신규/오늘 업데이트 가산점
    const isNew = new Date().getTime() - new Date(event.updatedAt).getTime() < 24 * 60 * 60 * 1000;
    if (isNew) {
      score += 30;
    }

    return score;
  }

  /**
   * 전체 이벤트를 랭킹 가중치에 따라 내림차순 정렬
   */
  public static rankUnifiedEvents(events: UnifiedDiscountEvent[]): UnifiedDiscountEvent[] {
    return [...events].sort((a, b) => {
      const scoreA = this.calculateUnifiedScore(a);
      const scoreB = this.calculateUnifiedScore(b);
      return scoreB - scoreA;
    });
  }
}
