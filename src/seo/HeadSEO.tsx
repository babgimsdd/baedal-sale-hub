import React, { useEffect } from 'react';
import { MobileTab, Region, FoodCategory, DiscountTab, DiscountItem } from '../types';
import {
  DEFAULT_SEO,
  generateWebSiteJsonLd,
  generateOrganizationJsonLd,
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
  generateOfferCatalogJsonLd,
} from './index';
import { initAnalytics, injectSearchEngineVerifications, trackPageView } from '../analytics';

interface HeadSEOProps {
  activeTab: MobileTab;
  currentRegion: Region;
  activeDiscountTab?: DiscountTab;
  selectedFoodCategory?: FoodCategory;
  items?: DiscountItem[];
}

export const HeadSEO: React.FC<HeadSEOProps> = ({
  activeTab,
  currentRegion,
  selectedFoodCategory = '전체',
  items = [],
}) => {
  useEffect(() => {
    // Initialize GA4 & Search Console Meta Verification Tags
    initAnalytics();
    injectSearchEngineVerifications();
  }, []);

  useEffect(() => {
    // Track Page View on active tab or category change
    const path = `/#${activeTab}${selectedFoodCategory !== '전체' ? `?category=${encodeURIComponent(selectedFoodCategory)}` : ''}`;
    trackPageView(path);
  }, [activeTab, selectedFoodCategory]);

  useEffect(() => {
    // 1. Dynamic Title & Description Calculation based on current state
    let title = DEFAULT_SEO.title;
    let description = DEFAULT_SEO.description;
    let keywords = [...DEFAULT_SEO.keywords];

    const regionText = currentRegion.district || currentRegion.city || '전국';

    switch (activeTab) {
      case 'home':
        title = `[${regionText}] 대한민국 배달 할인 허브 | 실시간 무료배달·쿠폰 총정리`;
        description = `${currentRegion.fullAddress} 지역 배달의민족, 요기요, 쿠팡이츠, 땡겨요, 자사앱 실시간 무료배달 및 브랜드 할인 쿠폰을 한눈에 확인하세요.`;
        keywords.push(`${regionText} 배달할인`, `${regionText} 무료배달`);
        break;

      case 'discounts':
        if (selectedFoodCategory !== '전체') {
          title = `${selectedFoodCategory} 배달 할인 쿠폰 모음 | 대한민국 배달 할인 허브`;
          description = `${regionText} ${selectedFoodCategory} 브랜드(치킨, 피자, 패스트푸드 등) 실시간 쿠폰 및 무료배달 혜택 총정리.`;
          keywords.push(`${selectedFoodCategory} 할인`, `${selectedFoodCategory} 쿠폰`);
        } else {
          title = `실시간 배달 앱 할인 & 무료배달 모음 | 대한민국 배달 할인 허브`;
          description = `배달의민족, 요기요, 쿠팡이츠, 땡겨요, 자사앱 및 카드사 제휴 할인 혜택을 실시간으로 비교하고 할인받으세요.`;
        }
        break;

      case 'favorites':
        title = `내 관심 배달 할인 & 즐겨찾기 | 대한민국 배달 할인 허브`;
        description = `내가 찜한 배달 할인 쿠폰과 자주 찾는 배달 앱의 실시간 혜택 목록입니다.`;
        break;

      case 'alerts':
        title = `배달 할인 타임세일 알림 설정 | 대한민국 배달 할인 허브`;
        description = `치킨, 피자, 무료배달 및 선호 배달 앱의 타임세일과 할인 쿠폰 오픈 알림을 실시간으로 설정하세요.`;
        break;

      case 'settings':
        title = `설정 및 테마 변경 | 대한민국 배달 할인 허브`;
        description = `대한민국 배달 할인 허브 테마 모드 및 앱 설정 페이지입니다.`;
        break;

      case 'admin':
        title = `실시간 데이터 수집 & 검증 엔진 현황 | 대한민국 배달 할인 허브`;
        description = `공식 배달 할인 수집 크롤러 및 검증 데이터 엔진 파이프라인 관리자 화면입니다.`;
        break;

      default:
        break;
    }

    const canonicalUrl = `${DEFAULT_SEO.siteUrl}/`;
    const ogImage = DEFAULT_SEO.ogImage;

    // 2. Helper to set or create meta element in <head>
    const setMetaTag = (attrName: string, attrVal: string, contentVal: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentVal);
    };

    // Helper to set or create link element in <head>
    const setLinkTag = (relVal: string, hrefVal: string) => {
      let element = document.querySelector(`link[rel="${relVal}"]`);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', relVal);
        document.head.appendChild(element);
      }
      element.setAttribute('href', hrefVal);
    };

    // Update <title>
    document.title = title;

    // Update standard Meta Tags
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords.join(', '));
    setMetaTag(
      'name',
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    setLinkTag('canonical', canonicalUrl);

    // Update OpenGraph Meta Tags
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:image:width', '1200');
    setMetaTag('property', 'og:image:height', '630');
    setMetaTag('property', 'og:image:alt', '대한민국 배달 할인 허브 공식 대표 이미지');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', DEFAULT_SEO.siteName);
    setMetaTag('property', 'og:locale', 'ko_KR');

    // Update Twitter Card Meta Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    setMetaTag('name', 'twitter:site', '@delivery_deal_kr');

    // 3. Update Injected JSON-LD Structured Data
    let scriptTag = document.getElementById('json-ld-seo-data') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'json-ld-seo-data';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const currentCategory = (selectedFoodCategory || '전체') as FoodCategory;

    const structuredDataList = [
      generateWebSiteJsonLd(DEFAULT_SEO.siteUrl),
      generateOrganizationJsonLd(DEFAULT_SEO.siteUrl),
      generateBreadcrumbJsonLd(activeTab, currentCategory, DEFAULT_SEO.siteUrl),
      generateCollectionPageJsonLd(items, currentRegion, currentCategory, DEFAULT_SEO.siteUrl),
      generateOfferCatalogJsonLd(items, DEFAULT_SEO.siteUrl),
    ];

    scriptTag.text = JSON.stringify(structuredDataList);
  }, [activeTab, currentRegion, selectedFoodCategory, items]);

  return null;
};
