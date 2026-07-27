import { Region, DiscountItem, RadiusFilter } from '../types';
import { DistanceCalculator } from '../utils/DistanceCalculator';

/**
 * Address Search Provider Interface
 * 카카오 주소 검색 API 등 외부 지도/지오코딩 서비스 연동용 프로바이더 인터페이스입니다.
 */
export interface AddressProvider {
  searchAddress(keyword: string): Promise<Region[]>;
  reverseGeocode(lat: number, lng: number): Promise<Region>;
}

/**
 * KakaoAddressProvider
 * 카카오 주소/장소 검색 API (REST API / JS SDK) 연동 프로바이더 구현체입니다.
 * 환경변수 VITE_KAKAO_MAP_API_KEY 혹은 VITE_KAKAO_REST_API_KEY가 설정되어 있을 때 실제 카카오 REST API를 호출합니다.
 * 미설정 시 로컬 기본 행정동 데이터베이스로 자동 폴백(Fallback) 처리됩니다.
 */
export class KakaoAddressProvider implements AddressProvider {
  private apiKey: string;

  constructor() {
    const env = (import.meta as unknown as { env?: Record<string, string> }).env || {};
    this.apiKey = env.VITE_KAKAO_MAP_API_KEY || env.VITE_KAKAO_REST_API_KEY || '';
  }

  public async searchAddress(keyword: string): Promise<Region[]> {
    const trimmed = keyword.trim();
    if (!trimmed) return [];

    /* =========================================================================
     * [실제 카카오 API 연동 위치 (Kakao Local API Connection Hook)]
     * .env 파일에 VITE_KAKAO_MAP_API_KEY=your_key 또는 VITE_KAKAO_REST_API_KEY=your_key 입력 시
     * 아래 fetch 구문이 카카오 REST API (https://dapi.kakao.com/v2/local/search/address.json)를 호출합니다.
     * ========================================================================= */
    if (this.apiKey) {
      try {
        const response = await fetch(
          `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(trimmed)}`,
          {
            headers: {
              Authorization: `KakaoAK ${this.apiKey}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.documents && data.documents.length > 0) {
            return data.documents.map((doc: {
              address_name: string;
              address?: { region_1depth_name: string; region_2depth_name: string; region_3depth_name: string; h_name?: string };
              x: string;
              y: string;
            }) => {
              const addr = doc.address || {
                region_1depth_name: '서울특별시',
                region_2depth_name: '강남구',
                region_3depth_name: '역삼동',
              };
              return {
                city: addr.region_1depth_name,
                district: addr.region_2depth_name,
                dong: addr.region_3depth_name || addr.h_name || '',
                fullAddress: doc.address_name,
                latitude: parseFloat(doc.y),
                longitude: parseFloat(doc.x),
              };
            });
          }
        }
      } catch (error) {
        console.warn('카카오 주소검색 API 호출 오류 (로컬 폴백 적용):', error);
      }
    }

    // API Key가 없거나 API 오류 시 백업 로컬 지오코딩 데이터베이스
    return new LocalDatabaseAddressProvider().searchAddress(trimmed);
  }

  public async reverseGeocode(lat: number, lng: number): Promise<Region> {
    /* =========================================================================
     * [실제 카카오 역지오코딩 API 연동 위치 (Kakao Reverse Geocoding Connection Hook)]
     * 카카오 좌표 -> 행정동 변환 API (https://dapi.kakao.com/v2/local/geo/coord2regioncode.json)
     * ========================================================================= */
    if (this.apiKey) {
      try {
        const response = await fetch(
          `https://dapi.kakao.com/v2/local/geo/coord2regioncode.json?x=${lng}&y=${lat}`,
          {
            headers: {
              Authorization: `KakaoAK ${this.apiKey}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          const doc = data.documents?.find((d: { region_type: string }) => d.region_type === 'H') || data.documents?.[0];
          if (doc) {
            return {
              city: doc.region_1depth_name,
              district: doc.region_2depth_name,
              dong: doc.region_3depth_name,
              fullAddress: `${doc.region_1depth_name} ${doc.region_2depth_name} ${doc.region_3depth_name}`,
              latitude: lat,
              longitude: lng,
            };
          }
        }
      } catch (error) {
        console.warn('카카오 역지오코딩 API 호출 오류 (로컬 폴백 적용):', error);
      }
    }

    return new LocalDatabaseAddressProvider().reverseGeocode(lat, lng);
  }
}

/**
 * LocalDatabaseAddressProvider
 * 카카오 API 키가 설정되지 않은 개발 환경 또는 GPS 오프라인 환경을 위한 기본 대한민국 시/구/동 데이터베이스 프로바이더
 */
export class LocalDatabaseAddressProvider implements AddressProvider {
  private db: Region[] = [
    { city: '서울특별시', district: '강남구', dong: '역삼동', fullAddress: '서울특별시 강남구 역삼동', latitude: 37.4979, longitude: 127.0276 },
    { city: '서울특별시', district: '강남구', dong: '삼성동', fullAddress: '서울특별시 강남구 삼성동', latitude: 37.514, longitude: 127.0565 },
    { city: '서울특별시', district: '강남구', dong: '청담동', fullAddress: '서울특별시 강남구 청담동', latitude: 37.525, longitude: 127.048 },
    { city: '서울특별시', district: '서초구', dong: '서초동', fullAddress: '서울특별시 서초구 서초동', latitude: 37.4919, longitude: 127.0079 },
    { city: '서울특별시', district: '송파구', dong: '잠실동', fullAddress: '서울특별시 송파구 잠실동', latitude: 37.5133, longitude: 127.0801 },
    { city: '서울특별시', district: '마포구', dong: '서교동', fullAddress: '서울특별시 마포구 서교동', latitude: 37.555, longitude: 126.921 },
    { city: '경기도', district: '성남시 분당구', dong: '정자동', fullAddress: '경기도 성남시 분당구 정자동', latitude: 37.362, longitude: 127.108 },
    { city: '경기도', district: '수원시 팔달구', dong: '인계동', fullAddress: '경기도 수원시 팔달구 인계동', latitude: 37.2636, longitude: 127.0286 },
    { city: '부산광역시', district: '해운대구', dong: '우동', fullAddress: '부산광역시 해운대구 우동', latitude: 35.1631, longitude: 129.1636 },
  ];

  public async searchAddress(keyword: string): Promise<Region[]> {
    if (!keyword.trim()) return this.db;
    const q = keyword.trim().toLowerCase();
    return this.db.filter((item) => item.fullAddress.toLowerCase().includes(q));
  }

  public async reverseGeocode(lat: number, lng: number): Promise<Region> {
    // 가장 가까운 좌표 매칭
    let closest = this.db[0];
    let minDistance = Infinity;

    for (const item of this.db) {
      if (item.latitude && item.longitude) {
        const dist = DistanceCalculator.calculateDistanceMeters(lat, lng, item.latitude, item.longitude);
        if (dist < minDistance) {
          minDistance = dist;
          closest = item;
        }
      }
    }

    return {
      ...closest,
      latitude: lat,
      longitude: lng,
      fullAddress: `${closest.city} ${closest.district} ${closest.dong || ''} (GPS)`,
    };
  }
}

/**
 * LocationService
 * 현위치 수신, 거리 계산, 반경 필터링 및 카카오 주소 검색 프로바이더 조율 핵심 서비스
 */
export class LocationService {
  private addressProvider: AddressProvider;

  constructor(provider?: AddressProvider) {
    this.addressProvider = provider || new KakaoAddressProvider();
  }

  /**
   * 브라우저 GPS 기반 현위치 좌표 및 주소 취득
   */
  public async getCurrentGpsPosition(): Promise<Region> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('사용하시는 브라우저/기기에서 위치 서비스를 지원하지 않습니다.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          try {
            const region = await this.addressProvider.reverseGeocode(lat, lng);
            resolve(region);
          } catch {
            resolve({
              city: '서울특별시',
              district: '강남구',
              dong: '역삼동',
              fullAddress: '서울특별시 강남구 역삼동 (GPS)',
              latitude: lat,
              longitude: lng,
            });
          }
        },
        (error) => {
          reject(error);
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    });
  }

  /**
   * 주소 검색 (카카오 API 또는 로컬 DB 연동)
   */
  public async searchAddress(keyword: string): Promise<Region[]> {
    return this.addressProvider.searchAddress(keyword);
  }

  /**
   * 특정 사용자의 GPS 좌표 기준으로 할인 카드 목록에 거리를 부여하고 지정된 반경(m) 내 아이템만 필터링합니다.
   * @param items 할인 정보 리스트
   * @param userLat 사용자 위도
   * @param userLng 사용자 경도
   * @param radiusKm 필터링 반경 (km단위: 0.5, 1, 3, 5, 10 또는 'all')
   */
  public attachDistanceAndFilter(
    items: DiscountItem[],
    userLat?: number,
    userLng?: number,
    radiusKm: RadiusFilter = 'all'
  ): DiscountItem[] {
    const defaultLat = userLat || 37.4979;
    const defaultLng = userLng || 127.0276;

    const itemsWithDistance = items.map((item) => {
      let itemLat = item.latitude;
      let itemLng = item.longitude;

      if (!itemLat || !itemLng) {
        // 아이템의 좌표가 지정되지 않은 경우 식별자 해시 기반 가상 주변 위치 생성
        const est = DistanceCalculator.getEstimatedCoordinatesForItem(defaultLat, defaultLng, item.id);
        itemLat = est.latitude;
        itemLng = est.longitude;
      }

      const distMeters = DistanceCalculator.calculateDistanceMeters(defaultLat, defaultLng, itemLat, itemLng);

      return {
        ...item,
        latitude: itemLat,
        longitude: itemLng,
        distanceMeters: distMeters,
      };
    });

    if (radiusKm === 'all') {
      return itemsWithDistance;
    }

    const maxMeters = radiusKm * 1000;
    return itemsWithDistance.filter((item) => (item.distanceMeters || 0) <= maxMeters);
  }
}

export const locationService = new LocationService();
