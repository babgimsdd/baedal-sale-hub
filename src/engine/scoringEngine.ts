import { DiscountItem } from '../types';
import { ClickLogService } from '../services/ClickLogService';

export interface PopularityScoreBreakdown {
  totalScore: number;
  clickScore: number;
  viewScore: number;
  recencyScore: number;
  discountRateScore: number;
  freeDeliveryScore: number;
  newPromoScore: number;
  verifiedScore: number;
}

/**
 * Enhanced Popularity Ranking Algorithm for Discount Items
 * Formula:
 * Total Score = (Clicks * 8.0)
 *             + (Views * 0.8)
 *             + Recency Decay Factor (Max 25 pts)
 *             + (DiscountPercent * 0.8)
 *             + (FreeDelivery ? 15 : 0)
 *             + (NewUserOnly ? 10 : 0)
 *             + (CouponPresent ? 8 : 0)
 *             + (VerifiedOfficialSource ? 20 : 0)
 */
export function calculatePopularityScore(item: DiscountItem): PopularityScoreBreakdown {
  const clicks = ClickLogService.getItemClickCount(item.id);
  const views = ClickLogService.getItemImpressionCount(item.id);

  // 1. Click & View Score
  const clickScore = clicks * 8.0;
  const viewScore = views * 0.8;

  // 2. Recency Decay Score (decay over 48 hours)
  const nowMs = Date.now();
  const createdMs = item.createdAt ? new Date(item.createdAt).getTime() : nowMs;
  const hoursOld = Math.max(0, (nowMs - createdMs) / (1000 * 60 * 60));
  const recencyScore = Math.max(0, 25 - hoursOld * 0.5);

  // 3. Discount Rate Score
  const discountRateScore = (item.discountPercent || 0) * 0.8;

  // 4. Feature Bonuses
  const freeDeliveryScore = item.isFreeDelivery ? 15 : 0;
  const newPromoScore = item.isNewUserOnly ? 10 : 0;
  const verifiedScore = item.verifiedOfficialSource ? 20 : 0;

  const totalScore = Math.round(
    clickScore +
      viewScore +
      recencyScore +
      discountRateScore +
      freeDeliveryScore +
      newPromoScore +
      verifiedScore
  );

  return {
    totalScore,
    clickScore,
    viewScore,
    recencyScore,
    discountRateScore,
    freeDeliveryScore,
    newPromoScore,
    verifiedScore,
  };
}

/**
 * Re-sort items by calculated popularity score
 */
export function sortItemsByPopularity(items: DiscountItem[]): DiscountItem[] {
  return [...items]
    .map((item) => {
      const breakdown = calculatePopularityScore(item);
      return {
        ...item,
        score: breakdown.totalScore,
      };
    })
    .sort((a, b) => (b.score || 0) - (a.score || 0));
}
