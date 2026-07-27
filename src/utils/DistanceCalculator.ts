/**
 * DistanceCalculator
 * 위도/경도(GPS) 좌표 기반 두 지점 간 거리를 계산하고
 * human-readable 거리 문자열(예: 420m, 1.2km)로 포맷팅하는 유틸리티 클래스입니다.
 */

export class DistanceCalculator {
  /**
   * 하버스인(Haversine) 공식을 사용하여 두 좌표 간의 거리(미터 단위)를 계산합니다.
   * @param lat1 지점 1 위도
   * @param lon1 지점 1 경도
   * @param lat2 지점 2 위도
   * @param lon2 지점 2 경도
   * @returns 거리 (미터 m)
   */
  public static calculateDistanceMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371000; // 지구 반지름 (미터)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
        
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  /**
   * 하버스인(Haversine) 공식을 사용하여 두 좌표 간의 거리(킬로미터 단위)를 계산합니다.
   */
  public static calculateDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    return this.calculateDistanceMeters(lat1, lon1, lat2, lon2) / 1000;
  }

  /**
   * 미터 단위 거리를 사용자 친화적인 문자열로 변환합니다.
   * 예) 420 -> "420m", 1250 -> "1.3km"
   */
  public static formatDistance(meters: number): string {
    if (isNaN(meters) || meters < 0) return '위치 정보 없음';
    if (meters < 100) return '100m 이내';
    if (meters < 1000) return `${Math.round(meters)}m`;
    const km = meters / 1000;
    return `${km.toFixed(1)}km`;
  }

  /**
   * 아이템 식별자(ID) 및 고유값을 기반으로 사용자 위치 근처의 안정적인 가상 지점 좌표를 생성합니다.
   * (실제 개별 매장 GPS 좌표가 명시되지 않은 전체/지역 이벤트 카드용 거리 시뮬레이션 지원)
   */
  public static getEstimatedCoordinatesForItem(
    userLat: number,
    userLng: number,
    itemId: string
  ): { latitude: number; longitude: number } {
    let hash = 0;
    for (let i = 0; i < itemId.length; i++) {
      hash = (hash << 5) - hash + itemId.charCodeAt(i);
      hash |= 0;
    }
    const absHash = Math.abs(hash);
    
    // 사용자 위치 기준 약 150m ~ 3.5km 범위 분산 Offset (위도 0.001 ≈ 111m)
    const latOffset = ((absHash % 35) - 15) * 0.0008;
    const lngOffset = (((absHash >> 3) % 35) - 15) * 0.0009;
    
    return {
      latitude: userLat + latOffset,
      longitude: userLng + lngOffset,
    };
  }
}
