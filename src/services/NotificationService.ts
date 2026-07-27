export interface NotificationSubscription {
  interestedBrands: string[];
  interestedCategories: string[];
  notifyOnFreeDelivery: boolean;
  notifyOnEndingSoon: boolean;
  notifyOnNewDiscount: boolean;
}

export interface PushNotificationPayload {
  id: string;
  title: string;
  body: string;
  targetUrl: string;
  timestamp: string;
}

export class NotificationService {
  private subscription: NotificationSubscription = {
    interestedBrands: ['BBQ', 'BHC', '도미노피자'],
    interestedCategories: ['치킨', '피자', '무료배달'],
    notifyOnFreeDelivery: true,
    notifyOnEndingSoon: true,
    notifyOnNewDiscount: true,
  };

  /**
   * 브라우저 웹 푸시 권한 요청
   */
  public async requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  /**
   * 관심 브랜드 및 카테고리 알림 구독 설정 업데이트
   */
  public updateSubscription(newSub: Partial<NotificationSubscription>) {
    this.subscription = { ...this.subscription, ...newSub };
  }

  /**
   * 알림 발생 오케스트레이터 (로컬 알림 발송)
   */
  public dispatchLocalPush(payload: PushNotificationPayload) {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(payload.title, {
        body: payload.body,
        icon: '/pwa-192x192.png',
      });
    } else {
      console.log('[NotificationService Dispatch]', payload);
    }
  }

  public getSubscription(): NotificationSubscription {
    return { ...this.subscription };
  }
}

export const notificationService = new NotificationService();
