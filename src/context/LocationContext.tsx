import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Region, RadiusFilter } from '../types';
import { INITIAL_REGION } from '../data/discountsData';
import { locationService } from '../services/LocationService';

interface LocationContextType {
  currentRegion: Region;
  radiusKm: RadiusFilter;
  isDetectingGps: boolean;
  gpsError: string | null;
  showPermissionNotice: boolean;
  isLocationModalOpen: boolean;
  requestGpsLocation: () => Promise<boolean>;
  selectRegion: (region: Region) => void;
  setRadiusFilter: (radius: RadiusFilter) => void;
  dismissNotice: () => void;
  openLocationModal: () => void;
  closeLocationModal: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

interface LocationProviderProps {
  children: ReactNode;
}

export const LocationProvider: React.FC<LocationProviderProps> = ({ children }) => {
  const [currentRegion, setCurrentRegion] = useState<Region>(() => {
    const saved = localStorage.getItem('kr_delivery_region');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_REGION;
      }
    }
    return INITIAL_REGION;
  });

  const [radiusKm, setRadiusKm] = useState<RadiusFilter>(() => {
    const saved = localStorage.getItem('kr_delivery_radius');
    if (saved) {
      if (saved === 'all') return 'all';
      const num = parseFloat(saved);
      if (!isNaN(num)) return num as RadiusFilter;
    }
    return 'all';
  });

  const [showPermissionNotice, setShowPermissionNotice] = useState<boolean>(() => {
    const hasAsked = localStorage.getItem('kr_delivery_gps_asked');
    return !hasAsked;
  });

  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);

  // 저장된 위치 또는 기본 위치로 localStorage 동기화
  const selectRegion = useCallback((region: Region) => {
    setCurrentRegion(region);
    localStorage.setItem('kr_delivery_region', JSON.stringify(region));
  }, []);

  const setRadiusFilter = useCallback((radius: RadiusFilter) => {
    setRadiusKm(radius);
    localStorage.setItem('kr_delivery_radius', String(radius));
  }, []);

  const dismissNotice = useCallback(() => {
    setShowPermissionNotice(false);
    localStorage.setItem('kr_delivery_gps_asked', 'true');
  }, []);

  const openLocationModal = useCallback(() => {
    setIsLocationModalOpen(true);
  }, []);

  const closeLocationModal = useCallback(() => {
    setIsLocationModalOpen(false);
  }, []);

  // 브라우저 GPS 위치 요청
  const requestGpsLocation = useCallback(async (): Promise<boolean> => {
    setIsDetectingGps(true);
    setGpsError(null);
    localStorage.setItem('kr_delivery_gps_asked', 'true');
    setShowPermissionNotice(false);

    try {
      const region = await locationService.getCurrentGpsPosition();
      selectRegion(region);
      setIsDetectingGps(false);
      return true;
    } catch (err: unknown) {
      setIsDetectingGps(false);
      const errorMessage =
        err instanceof Error
          ? err.message
          : '현재 위치를 수신할 수 없습니다. 주소를 직접 검색해주세요.';
      setGpsError(errorMessage);
      
      // 위치 권한 거부 또는 실패 시 자동 주소 검색 모달 오픈
      setIsLocationModalOpen(true);
      return false;
    }
  }, [selectRegion]);

  useEffect(() => {
    // GPS가 없는 PC 브라우저 또는 미지원 환경 감지 시 초기 모달 준비
    if (!navigator.geolocation) {
      setGpsError('사용 중인 브라우저/PC에서 위치 서비스를 지원하지 않아 주소 검색 모드로 동작합니다.');
    }
  }, []);

  return (
    <LocationContext.Provider
      value={{
        currentRegion,
        radiusKm,
        isDetectingGps,
        gpsError,
        showPermissionNotice,
        isLocationModalOpen,
        requestGpsLocation,
        selectRegion,
        setRadiusFilter,
        dismissNotice,
        openLocationModal,
        closeLocationModal,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = (): LocationContextType => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
