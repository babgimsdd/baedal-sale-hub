/**
 * Enterprise Analytics, Automated GA4 & Search Console Engine
 * Supports Google Analytics 4, Search Console, Bing Webmaster, Naver Search Advisor
 */

export interface AnalyticsEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    clarity?: (...args: any[]) => void;
  }
}

export const ANALYTICS_CONFIG = {
  ga4TrackingId:
    process.env.VITE_GA_MEASUREMENT_ID ||
    process.env.VITE_GA4_TRACKING_ID ||
    'G-DELIVERYDEALKR',
  gscVerification: process.env.VITE_GSC_VERIFICATION || '',
  bingVerification: process.env.VITE_BING_VERIFICATION || '',
  naverVerification: process.env.VITE_NAVER_VERIFICATION || '',
};

/**
 * Dynamically initialize Google Analytics 4 (GA4) script if missing
 */
export function initAnalytics() {
  if (typeof window === 'undefined') return;

  const gaId = ANALYTICS_CONFIG.ga4TrackingId;
  if (gaId && !document.getElementById('ga4-script')) {
    const script = document.createElement('script');
    script.id = 'ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(script);

    window.gtag = window.gtag || function (...args: any[]) {
      (window as any).dataLayer = (window as any).dataLayer || [];
      (window as any).dataLayer.push(args);
    };

    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      send_page_view: true,
      anonymize_ip: true,
    });
  }

  // Inject Search Engine Verification Meta Tags
  injectSearchEngineVerifications();

  // Initial Page View Tracking
  trackPageView(window.location.pathname + window.location.hash);
}

/**
 * Inject Search Engine Verification Meta Tags (Google Search Console, Bing, Naver)
 */
export function injectSearchEngineVerifications() {
  if (typeof document === 'undefined') return;

  const setMeta = (name: string, content: string) => {
    if (!content) return;
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', name);
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', content);
  };

  // 1. Google Search Console
  setMeta(
    'google-site-verification',
    ANALYTICS_CONFIG.gscVerification || 'google-site-verification-placeholder-delivery-deal'
  );

  // 2. Bing Webmaster
  setMeta(
    'msvalidate.01',
    ANALYTICS_CONFIG.bingVerification || 'bing-verification-placeholder-delivery-deal'
  );

  // 3. Naver Search Advisor
  setMeta(
    'naver-site-verification',
    ANALYTICS_CONFIG.naverVerification || 'naver-verification-placeholder-delivery-deal'
  );
}

/**
 * Tracks Page view for GA4
 */
export function trackPageView(url: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', ANALYTICS_CONFIG.ga4TrackingId, {
      page_path: url,
    });
  }
}

/**
 * Tracks custom user interactions
 */
export function trackEvent({ action, category, label, value }: AnalyticsEvent) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
}

/**
 * Core Web Vitals performance tracker logger (LCP, CLS, INP)
 */
export function reportWebVitals(metric: { name: string; value: number; id: string }) {
  trackEvent({
    action: metric.name,
    category: 'Web Vitals',
    value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    label: metric.id,
  });
}
