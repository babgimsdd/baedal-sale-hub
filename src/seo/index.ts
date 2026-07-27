import { DiscountItem, Region, MobileTab, FoodCategory } from '../types';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  imageUrl?: string;
  keywords?: string[];
}

export const DEFAULT_SEO = {
  title: '대한민국 배달 할인 허브 | 실시간 무료배달·할인쿠폰 총정리',
  description: '배달의민족, 요기요, 쿠팡이츠, 땡겨요, 자사앱 실시간 무료배달, 카드사 혜택 및 동네 할인 소식을 한눈에 확인하세요.',
  siteUrl: 'https://delivery-deal.kr',
  ogImage: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&q=80&w=1200',
  siteName: '대한민국 배달 할인 허브',
  keywords: [
    '배달할인',
    '무료배달',
    '배달의민족 쿠폰',
    '요기요 할인',
    '쿠팡이츠 할인',
    '땡겨요 상품권',
    '치킨 할인',
    '피자 할인',
    '배달앱 쿠폰',
    '카드사 배달할인',
  ],
};

/**
 * 1. WebSite Schema.org Structured Data
 */
export function generateWebSiteJsonLd(siteUrl: string = DEFAULT_SEO.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    'url': siteUrl,
    'name': DEFAULT_SEO.siteName,
    'alternateName': ['배달할인허브', '대한민국배달할인지도', 'Delivery Deal Hub'],
    'description': DEFAULT_SEO.description,
    'inLanguage': 'ko-KR',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': {
        '@type': 'EntryPoint',
        'urlTemplate': `${siteUrl}/?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * 2. Organization Schema.org Structured Data
 */
export function generateOrganizationJsonLd(siteUrl: string = DEFAULT_SEO.siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    'name': DEFAULT_SEO.siteName,
    'url': siteUrl,
    'logo': {
      '@type': 'ImageObject',
      'url': 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=512&auto=format&fit=crop&q=80',
      'width': '512',
      'height': '512',
    },
    'image': DEFAULT_SEO.ogImage,
    'description': DEFAULT_SEO.description,
    'sameAs': [
      'https://twitter.com/delivery_deal_kr',
      'https://facebook.com/deliverydealkr',
    ],
  };
}

/**
 * 3. BreadcrumbList Schema.org Structured Data
 */
export function generateBreadcrumbJsonLd(
  activeTab: MobileTab,
  category: FoodCategory = '전체',
  siteUrl: string = DEFAULT_SEO.siteUrl
) {
  const tabNames: Record<MobileTab, string> = {
    home: '홈',
    discounts: '실시간 할인 모음',
    favorites: '내 관심 할인',
    alerts: '알림 설정',
    settings: '설정',
    admin: '관리자',
  };

  const breadcrumbs = [
    {
      '@type': 'ListItem',
      'position': 1,
      'name': '홈',
      'item': `${siteUrl}/`,
    },
  ];

  if (activeTab !== 'home') {
    breadcrumbs.push({
      '@type': 'ListItem',
      'position': 2,
      'name': tabNames[activeTab] || '할인 모음',
      'item': `${siteUrl}/#${activeTab}`,
    });

    if (activeTab === 'discounts' && category !== '전체') {
      breadcrumbs.push({
        '@type': 'ListItem',
        'position': 3,
        'name': `${category} 할인`,
        'item': `${siteUrl}/#discounts?category=${encodeURIComponent(category)}`,
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs,
  };
}

/**
 * 4. CollectionPage Schema.org Structured Data (Google Discover & Category Page Optimization)
 */
export function generateCollectionPageJsonLd(
  items: DiscountItem[],
  region: Region,
  category: FoodCategory = '전체',
  siteUrl: string = DEFAULT_SEO.siteUrl
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/#collection`,
    'name': `${region.district || '전국'} ${category !== '전체' ? category : ''} 배달 할인 모음`,
    'description': `${region.fullAddress} 지역 배달의민족, 요기요, 쿠팡이츠, 땡겨요 및 공식 자사앱 ${category !== '전체' ? category : ''} 할인 혜택 및 무료배달 목록입니다.`,
    'url': siteUrl,
    'inLanguage': 'ko-KR',
    'mainEntity': {
      '@type': 'ItemList',
      'numberOfItems': items.length,
      'itemListElement': items.slice(0, 15).map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'item': generateSingleOfferJsonLd(item, siteUrl),
      })),
    },
  };
}

/**
 * 5. OfferCatalog Schema.org Structured Data
 */
export function generateOfferCatalogJsonLd(
  items: DiscountItem[],
  siteUrl: string = DEFAULT_SEO.siteUrl
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    'name': '대한민국 배달 앱 실시간 할인 쿠폰 카탈로그',
    'itemListElement': items.map((item) => generateSingleOfferJsonLd(item, siteUrl)),
  };
}

/**
 * 6. Single Schema.org Offer Structured Data
 */
export function generateSingleOfferJsonLd(
  item: DiscountItem,
  siteUrl: string = DEFAULT_SEO.siteUrl
) {
  const validFrom = item.createdAt || new Date().toISOString();
  const validThrough = item.endDate || item.expiresAt || new Date(Date.now() + 86400000 * 30).toISOString();

  return {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    '@id': `${siteUrl}/#offer-${item.id}`,
    'name': `[${item.deliveryApp}] ${item.title}`,
    'description': `${item.discountAmountText || '할인 혜택'} | ${item.minOrderAmount || item.noticeContent || '상세 조건 확인'} | 수집출처: ${item.source}`,
    'price': '0',
    'priceCurrency': 'KRW',
    'availability': 'https://schema.org/InStock',
    'validFrom': validFrom,
    'validThrough': validThrough,
    'url': item.officialUrl || item.affiliateUrl || siteUrl,
    'seller': {
      '@type': 'Organization',
      'name': item.deliveryApp,
    },
    'offeredBy': {
      '@type': 'Organization',
      'name': item.brandName || item.deliveryApp,
    },
    'itemOffered': {
      '@type': 'Service',
      'name': `${item.foodCategory} 배달 및 할인 서비스`,
      'serviceType': 'FoodDelivery',
      'provider': {
        '@type': 'Organization',
        'name': item.deliveryApp,
      },
    },
  };
}

/**
 * 7. XML Sitemap Generator (Valid Google Sitemap Specs)
 */
export function generateXmlSitemap(
  items: DiscountItem[],
  siteUrl: string = DEFAULT_SEO.siteUrl
): string {
  const now = new Date().toISOString();

  const categories: FoodCategory[] = ['치킨', '피자', '햄버거', '중식', '일식', '분식', '족발/보쌈', '디저트/카페', '밀키트/마트', '기타'];
  const apps = ['배달의민족', '요기요', '쿠팡이츠', '땡겨요', '먹깨비', '컬리', 'CJ더마켓'];

  const staticUrls = [
    { loc: `${siteUrl}/`, priority: '1.0', changefreq: 'hourly' },
    { loc: `${siteUrl}/#discounts`, priority: '0.9', changefreq: 'hourly' },
    { loc: `${siteUrl}/#favorites`, priority: '0.6', changefreq: 'daily' },
    { loc: `${siteUrl}/#alerts`, priority: '0.5', changefreq: 'weekly' },
  ];

  const categoryUrls = categories.map((cat) => ({
    loc: `${siteUrl}/#discounts?category=${encodeURIComponent(cat)}`,
    priority: '0.8',
    changefreq: 'daily',
  }));

  const appUrls = apps.map((app) => ({
    loc: `${siteUrl}/#discounts?app=${encodeURIComponent(app)}`,
    priority: '0.8',
    changefreq: 'daily',
  }));

  const itemUrls = items.map((item) => ({
    loc: `${siteUrl}/#deal-${item.id}`,
    priority: '0.7',
    changefreq: 'daily',
  }));

  const allUrls = [...staticUrls, ...categoryUrls, ...appUrls, ...itemUrls];

  const xmlUrls = allUrls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;
}

/**
 * 8. Robots.txt Generator
 */
export function generateRobotsTxt(siteUrl: string = DEFAULT_SEO.siteUrl): string {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

# Googlebot & Google Discover Optimization
User-agent: Googlebot
Allow: /
Max-Image-Preview: large

# Naver Yeti Crawler Optimization
User-agent: Yeti
Allow: /

Sitemap: ${siteUrl}/sitemap.xml`;
}
