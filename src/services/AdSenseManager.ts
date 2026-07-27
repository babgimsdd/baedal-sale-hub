export type AdType = 'top-banner' | 'in-feed' | 'sidebar' | 'display' | 'native';

export interface AdSlotConfig {
  id: string;
  type: AdType;
  slotId: string;
  minHeightPx: number;
  enabled: boolean;
  format?: 'auto' | 'fluid' | 'rectangle';
}

export class AdSenseManager {
  private static isGlobalEnabled: boolean =
    process.env.VITE_ADSENSE_ENABLED !== 'false';

  /**
   * Check if AdSense is globally enabled
   */
  public static isEnabled(): boolean {
    return this.isGlobalEnabled;
  }

  /**
   * Toggle global ad status dynamically
   */
  public static setEnabled(enabled: boolean): void {
    this.isGlobalEnabled = enabled;
  }

  /**
   * Default slot configurations with strict min-height for CLS prevention
   */
  public static getSlotConfig(type: AdType, customSlotId?: string): AdSlotConfig {
    const slotId = customSlotId || `slot-${type}-${Math.random().toString(36).substring(2, 6)}`;

    let minHeightPx = 90;
    if (type === 'in-feed') minHeightPx = 120;
    if (type === 'sidebar') minHeightPx = 250;
    if (type === 'display') minHeightPx = 200;

    return {
      id: `ad_slot_${slotId}`,
      type,
      slotId,
      minHeightPx,
      enabled: this.isGlobalEnabled,
      format: type === 'in-feed' ? 'fluid' : 'auto',
    };
  }

  /**
   * Push Google AdSense ad safely
   */
  public static pushAd(slotElementId: string): boolean {
    if (typeof window === 'undefined' || !this.isGlobalEnabled) return false;

    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      return true;
    } catch (e) {
      console.warn(`AdSense push failed for slot ${slotElementId}:`, e);
      return false;
    }
  }
}
