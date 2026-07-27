import { DiscountItem, Region, FoodCategory, DeliveryApp } from '../types';

export interface ClickLogEntry {
  id: string;
  itemId: string;
  brandName?: string;
  deliveryApp: DeliveryApp;
  foodCategory: FoodCategory;
  regionAddress: string;
  timestamp: string; // ISO string
}

export interface BrandClickSummary {
  brandName: string;
  clicks: number;
  lastClickedAt: string;
}

export interface CategoryClickSummary {
  category: FoodCategory;
  clicks: number;
}

const LOCAL_STORAGE_CLICK_LOGS = 'kr_delivery_click_logs_v1';
const LOCAL_STORAGE_ITEM_CLICKS = 'kr_delivery_item_clicks_v1';
const LOCAL_STORAGE_ITEM_VIEWS = 'kr_delivery_item_views_v1';

export class ClickLogService {
  /**
   * Log a user click on a specific discount item
   */
  public static logClick(item: DiscountItem, currentRegion?: Region): void {
    if (typeof window === 'undefined') return;

    try {
      const now = new Date().toISOString();
      const entry: ClickLogEntry = {
        id: `click_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        itemId: item.id,
        brandName: item.brandName || item.deliveryApp,
        deliveryApp: item.deliveryApp,
        foodCategory: item.foodCategory,
        regionAddress: currentRegion?.fullAddress || '전국',
        timestamp: now,
      };

      // 1. Save individual log entry (keep last 500 entries)
      const rawLogs = localStorage.getItem(LOCAL_STORAGE_CLICK_LOGS);
      const logs: ClickLogEntry[] = rawLogs ? JSON.parse(rawLogs) : [];
      logs.unshift(entry);
      if (logs.length > 500) logs.pop();
      localStorage.setItem(LOCAL_STORAGE_CLICK_LOGS, JSON.stringify(logs));

      // 2. Increment item click counter
      const rawItemClicks = localStorage.getItem(LOCAL_STORAGE_ITEM_CLICKS);
      const itemClicks: Record<string, number> = rawItemClicks ? JSON.parse(rawItemClicks) : {};
      itemClicks[item.id] = (itemClicks[item.id] || 0) + 1;
      localStorage.setItem(LOCAL_STORAGE_ITEM_CLICKS, JSON.stringify(itemClicks));
    } catch (err) {
      console.warn('Failed to persist click log:', err);
    }
  }

  /**
   * Log an item view / impression
   */
  public static logImpression(itemId: string): void {
    if (typeof window === 'undefined') return;

    try {
      const rawItemViews = localStorage.getItem(LOCAL_STORAGE_ITEM_VIEWS);
      const itemViews: Record<string, number> = rawItemViews ? JSON.parse(rawItemViews) : {};
      itemViews[itemId] = (itemViews[itemId] || 0) + 1;
      localStorage.setItem(LOCAL_STORAGE_ITEM_VIEWS, JSON.stringify(itemViews));
    } catch (err) {
      console.warn('Failed to persist impression log:', err);
    }
  }

  /**
   * Get click count for a specific item
   */
  public static getItemClickCount(itemId: string): number {
    if (typeof window === 'undefined') return 0;
    try {
      const rawItemClicks = localStorage.getItem(LOCAL_STORAGE_ITEM_CLICKS);
      const itemClicks: Record<string, number> = rawItemClicks ? JSON.parse(rawItemClicks) : {};
      return itemClicks[itemId] || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get impression count for a specific item
   */
  public static getItemImpressionCount(itemId: string): number {
    if (typeof window === 'undefined') return 0;
    try {
      const rawItemViews = localStorage.getItem(LOCAL_STORAGE_ITEM_VIEWS);
      const itemViews: Record<string, number> = rawItemViews ? JSON.parse(rawItemViews) : {};
      return itemViews[itemId] || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Get aggregated brand click summary
   */
  public static getBrandClickSummaries(): BrandClickSummary[] {
    if (typeof window === 'undefined') return [];
    try {
      const rawLogs = localStorage.getItem(LOCAL_STORAGE_CLICK_LOGS);
      const logs: ClickLogEntry[] = rawLogs ? JSON.parse(rawLogs) : [];

      const map = new Map<string, { clicks: number; lastClickedAt: string }>();

      logs.forEach((log) => {
        const brand = log.brandName || log.deliveryApp;
        const existing = map.get(brand);
        if (!existing) {
          map.set(brand, { clicks: 1, lastClickedAt: log.timestamp });
        } else {
          existing.clicks += 1;
          if (new Date(log.timestamp) > new Date(existing.lastClickedAt)) {
            existing.lastClickedAt = log.timestamp;
          }
        }
      });

      return Array.from(map.entries())
        .map(([brandName, data]) => ({
          brandName,
          clicks: data.clicks,
          lastClickedAt: data.lastClickedAt,
        }))
        .sort((a, b) => b.clicks - a.clicks);
    } catch {
      return [];
    }
  }

  /**
   * Get aggregated category click summary
   */
  public static getCategoryClickSummaries(): CategoryClickSummary[] {
    if (typeof window === 'undefined') return [];
    try {
      const rawLogs = localStorage.getItem(LOCAL_STORAGE_CLICK_LOGS);
      const logs: ClickLogEntry[] = rawLogs ? JSON.parse(rawLogs) : [];

      const map = new Map<FoodCategory, number>();

      logs.forEach((log) => {
        const cat = log.foodCategory;
        map.set(cat, (map.get(cat) || 0) + 1);
      });

      return Array.from(map.entries())
        .map(([category, clicks]) => ({ category, clicks }))
        .sort((a, b) => b.clicks - a.clicks);
    } catch {
      return [];
    }
  }

  /**
   * Get all click logs
   */
  public static getAllLogs(): ClickLogEntry[] {
    if (typeof window === 'undefined') return [];
    try {
      const rawLogs = localStorage.getItem(LOCAL_STORAGE_CLICK_LOGS);
      return rawLogs ? JSON.parse(rawLogs) : [];
    } catch {
      return [];
    }
  }
}
