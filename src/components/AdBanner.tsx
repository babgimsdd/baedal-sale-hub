import React, { useEffect, useRef, useState } from 'react';
import { Info, Sparkles, ExternalLink } from 'lucide-react';
import { AdType, AdSenseManager } from '../services/AdSenseManager';
import { trackEvent } from '../analytics';

interface AdBannerProps {
  type: AdType;
  slotId?: string;
  enabled?: boolean;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  type,
  slotId = 'default-slot',
  enabled = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAdBlocked, setIsAdBlocked] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const slotConfig = AdSenseManager.getSlotConfig(type, slotId);
  const isAdEnabled = enabled && AdSenseManager.isEnabled() && slotConfig.enabled;

  // 1. Lazy Loading via Intersection Observer (Core Web Vitals LCP & FID optimization)
  useEffect(() => {
    if (!containerRef.current || !isAdEnabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isAdEnabled]);

  // 2. Trigger AdSense Push & Fallback detection
  useEffect(() => {
    if (!isVisible || !isAdEnabled) return;

    const timer = setTimeout(() => {
      try {
        const success = AdSenseManager.pushAd(`ad-ins-${slotId}`);
        if (!success) {
          setIsAdBlocked(true);
        } else {
          setIsLoaded(true);
        }
      } catch {
        setIsAdBlocked(true);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isVisible, isAdEnabled, slotId]);

  const handleAdClick = () => {
    trackEvent({
      action: 'click_ad',
      category: 'AdSense',
      label: `${type} (${slotId})`,
    });
  };

  if (!isAdEnabled) {
    return null; // Return null if ads are explicitly toggled off
  }

  // Common CLS-Prevention Reserved Container Min-Height Styles
  const minHeightStyle = {
    minHeight: `${slotConfig.minHeightPx}px`,
  };

  // Top Banner Layout
  if (type === 'top-banner') {
    return (
      <div
        ref={containerRef}
        id={`ad-slot-top-${slotId}`}
        style={minHeightStyle}
        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 my-3 text-center relative overflow-hidden shadow-2xs transition-all"
        onClick={handleAdClick}
      >
        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 px-1">
          <span className="font-semibold tracking-wider uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
            광고 (Google AdSense)
          </span>
          <span className="flex items-center gap-0.5">
            <Info className="w-3 h-3" /> 배달 혜택 추천
          </span>
        </div>

        {/* AdSense Unit or Fallback */}
        {!isAdBlocked ? (
          <div className="min-h-[72px] sm:min-h-[90px] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/80 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-3 relative">
            <ins
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', minHeight: '72px' }}
              data-ad-client="ca-pub-0000000000000000"
              data-ad-slot={slotId}
              data-ad-format="auto"
              data-full-width-responsive="true"
              id={`ad-ins-${slotId}`}
            />
            {!isLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/90 dark:bg-slate-950/90 rounded-xl">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                  배달 할인 파트너십 및 스폰서 브랜드 배너
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Google AdSense 정책 준수 반응형 배치 구역
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Fallback UI when AdBlock is active or AdSense fails to serve */
          <div className="min-h-[72px] sm:min-h-[90px] flex flex-col sm:flex-row items-center justify-between bg-gradient-to-r from-rose-50 to-amber-50 dark:from-slate-900 dark:to-rose-950/30 rounded-xl border border-rose-200/60 dark:border-rose-900/40 p-3 px-4">
            <div className="flex items-center gap-2.5 text-left mb-2 sm:mb-0">
              <div className="w-8 h-8 rounded-full bg-rose-500/10 dark:bg-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold text-xs">
                HOT
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                  오늘의 스폰서 배달 쿠폰 추천 혜택
                  <ExternalLink className="w-3 h-3 text-rose-500" />
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  배달의민족·요기요·쿠팡이츠 첫주문 & 신한/KB카드 추가 할인
                </p>
              </div>
            </div>
            <a
              href="#discounts"
              className="text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shadow-2xs"
            >
              혜택 받기
            </a>
          </div>
        )}
      </div>
    );
  }

  // In-Feed / Sidebar / Native / Display Ad Layout
  return (
    <div
      ref={containerRef}
      id={`ad-slot-${type}-${slotId}`}
      style={minHeightStyle}
      className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-center my-2 shadow-2xs transition-all overflow-hidden"
      onClick={handleAdClick}
    >
      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
        <span className="font-semibold uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
          광고
        </span>
        <span>AdSense In-Feed</span>
      </div>

      {!isAdBlocked ? (
        <div className="py-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center relative min-h-[90px]">
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', minHeight: '80px' }}
            data-ad-client="ca-pub-0000000000000000"
            data-ad-slot={slotId}
            data-ad-format="fluid"
            id={`ad-ins-${slotId}`}
          />
          {!isLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/90 dark:bg-slate-950/90 rounded-xl p-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                스폰서 배달 브랜드 & 카드 혜택 배너
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Fallback UI */
        <div className="py-3 px-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500" />
            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                추천 배달 브랜드 및 파트너 쿠폰
              </p>
              <p className="text-[10px] text-slate-400">
                실시간 할인 및 무료배달 쿠폰을 확인해보세요.
              </p>
            </div>
          </div>
          <a
            href="#discounts"
            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap"
          >
            모두 보기 →
          </a>
        </div>
      )}
    </div>
  );
};
