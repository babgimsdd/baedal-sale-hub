import { DiscountItem, DeliveryApp } from '../types';
import { ClickLogService } from './ClickLogService';
import { trackEvent } from '../analytics';

export type AffiliateLinkType = 'partner' | 'referral' | 'normal';

export interface AffiliateRoutingResult {
  targetUrl: string;
  linkType: AffiliateLinkType;
  trackedAt: string;
  isVerified: boolean;
  utmSource: string;
}

export interface AffiliateMetrics {
  itemId: string;
  clicks: number;
  impressions: number;
  ctr: number; // Click-Through Rate percentage
}

// Brand-specific affiliate partner mapping defaults
const BRAND_AFFILIATE_MAP: Record<string, string> = {
  '배달의민족': 'https://www.baemin.com/?utm_source=delivery_deal_kr&utm_medium=affiliate',
  '요기요': 'https://www.yogiyo.co.kr/?utm_source=delivery_deal_kr&utm_medium=affiliate',
  '쿠팡이츠': 'https://eats.coupang.com/?utm_source=delivery_deal_kr&utm_medium=affiliate',
  '땡겨요': 'https://www.ddangyo.com/?utm_source=delivery_deal_kr&utm_medium=affiliate',
  '컬리': 'https://www.kurly.com/?utm_source=delivery_deal_kr&utm_medium=affiliate',
  'CJ더마켓': 'https://www.cjthemarket.com/?utm_source=delivery_deal_kr&utm_medium=affiliate',
};

export class AffiliateService {
  /**
   * Determine and construct optimal routed affiliate link
   */
  public static getRoutedAffiliateUrl(item: DiscountItem): AffiliateRoutingResult {
    let targetUrl = item.officialUrl;
    let linkType: AffiliateLinkType = 'normal';

    // 1. Partner Link Priority
    if (item.affiliateUrl && item.affiliateUrl.startsWith('http')) {
      targetUrl = this.appendUtmParameters(item.affiliateUrl);
      linkType = 'partner';
    } else if (BRAND_AFFILIATE_MAP[item.deliveryApp]) {
      targetUrl = this.appendUtmParameters(item.officialUrl || BRAND_AFFILIATE_MAP[item.deliveryApp]);
      linkType = 'partner';
    }
    // 2. Referral / Promo Code Link
    else if (item.couponCode) {
      targetUrl = this.appendUtmParameters(item.officialUrl, item.couponCode);
      linkType = 'referral';
    }
    // 3. Fallback Normal Link
    else {
      targetUrl = this.appendUtmParameters(item.officialUrl || 'https://www.baemin.com');
      linkType = 'normal';
    }

    return {
      targetUrl,
      linkType,
      trackedAt: new Date().toISOString(),
      isVerified: Boolean(item.verifiedOfficialSource),
      utmSource: 'delivery_deal_kr',
    };
  }

  /**
   * Helper to append UTM parameters and optional coupon promo query
   */
  private static appendUtmParameters(url: string, promoCode?: string): string {
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      parsed.searchParams.set('utm_source', 'delivery_deal_kr');
      parsed.searchParams.set('utm_medium', 'affiliate');
      parsed.searchParams.set('utm_campaign', 'deal_hub_revenue');
      if (promoCode) {
        parsed.searchParams.set('promo', promoCode);
      }
      return parsed.toString();
    } catch {
      return url;
    }
  }

  /**
   * Safe Redirect with analytics logging and click log recording
   */
  public static redirectToAffiliate(item: DiscountItem, linkTypeOverride?: AffiliateLinkType): void {
    const routeInfo = this.getRoutedAffiliateUrl(item);
    const linkType = linkTypeOverride || routeInfo.linkType;

    // 1. Record Click Log in localStorage
    ClickLogService.logClick(item);

    // 2. GA4 Event Tracking
    trackEvent({
      action: 'click_affiliate_link',
      category: 'Affiliate Engine',
      label: `[${item.deliveryApp}] ${item.title} (${linkType})`,
      value: item.discountPercent || 0,
    });

    // 3. Perform window redirect in external tab
    if (typeof window !== 'undefined') {
      window.open(routeInfo.targetUrl, '_blank', 'noopener,noreferrer');
    }
  }

  /**
   * Calculate Click-Through Rate (CTR) for an item
   */
  public static getAffiliateMetrics(item: DiscountItem): AffiliateMetrics {
    const clicks = ClickLogService.getItemClickCount(item.id);
    const impressions = Math.max(ClickLogService.getItemImpressionCount(item.id), clicks);
    const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;

    return {
      itemId: item.id,
      clicks,
      impressions,
      ctr,
    };
  }
}
