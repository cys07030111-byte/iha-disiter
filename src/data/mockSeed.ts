import type {
  ChatAppointment,
  Listing,
  Profile,
  TradeReview,
} from '../lib/supabase';
import { DEFAULT_STUDENT_UUID } from '../lib/supabase';

export const GENERATED_IMAGES = {
  onboardingHero: '/src/assets/images/campus_onboarding_hero_1796112736876.jpg',
  cTextbook: '/src/assets/images/item_c_textbook_1796112736750.jpg',
  calculator: '/src/assets/images/item_calculator_1796112736893.jpg',
  varsityJacket: '/src/assets/images/item_varsity_jacket_1796112737341.jpg',
  maintenanceUniform: '/src/assets/images/item_maintenance_uniform_1796112738326.jpg',
  ipadAir: '/src/assets/images/item_ipad_air_1796112737939.jpg',
} as const;

export const CAMPUS_SAFE_ZONES = [
  {
    id: 'library',
    name: '도서관 1층 로비',
    shortTitle: '도서관 앞 정문',
    sublabel: 'CCTV 운영 구역',
    recommendation: 'CCTV 안심 스팟, 학우 80% 선호',
    x: 42,
    y: 38,
  },
  {
    id: 'student-hall',
    name: '학생회관 쉼터 앞',
    shortTitle: '학생회관 1층',
    sublabel: '식당 앞 벤치',
    recommendation: '점심·공강 시간대 최다 직거래 스팟',
    x: 68,
    y: 44,
  },
  {
    id: 'bldg-7',
    name: '7호관 종합관 출입구',
    shortTitle: '7호관 로비',
    sublabel: '엘리베이터 앞',
    recommendation: '공학계열 수업 직후 빠른 접선 가능',
    x: 56,
    y: 66,
  },
  {
    id: 'main-gate',
    name: '인하공전 정문 경비실',
    shortTitle: '후문 먹자골목',
    sublabel: '정류장 편의점 앞',
    recommendation: '24시간 상주 경비실 앞 안전 거래존',
    x: 26,
    y: 72,
  },
] as const;

export const HOME_CATEGORIES = [
  { id: '전체', label: '전체' },
  { id: '전공서적', label: '전공서적' },
  { id: '실습 기자재/노트북', label: '실습 기자재/노트북' },
  { id: '과잠/의류', label: '과잠/의류' },
  { id: '자취/생활용품', label: '자취/생활용품' },
  { id: '무료나눔', label: '무료나눔' },
] as const;

export const DEPARTMENT_TAGS = [
  { id: '컴퓨터정보', label: '컴퓨터정보 💻' },
  { id: '항공운항', label: '항공운항 ✈️' },
  { id: '기계설계', label: '기계설계 ⚙️' },
  { id: '실내건축', label: '실내건축 📐' },
  { id: '공통 교양', label: '공통 교양 📚' },
  { id: '항공기계', label: '항공기계 🔧' },
  { id: '전자공학', label: '전자공학 ⚡' },
] as const;

export const ISBN_BOOK_PRESETS = [
  {
    isbn: '9791156645122',
    title: '전자공학과 2학년 회로이론 개정판 (거의 새책)',
    original_price_krw: 35000,
    market_avg_price_krw: 18000,
    discount_rate_text: '정가 대비 48% 절약',
    department_tag: '전자공학',
    category: '전공서적',
    description:
      '1학기 수업에 사용한 교재입니다. 샤프로 챕터 1~3단원 중요 공식에 얇게 밑줄 그은 것 외에는 낙서나 찢김 없이 매우 깨끗합니다!\n\n화/목요일 12시~1시 점심 공강이나 수업 후 도서관 1층 로비에서 바로 직거래 가능합니다.',
  },
  {
    isbn: '9788970509280',
    title: 'C언어 콘서트 개정판 (컴퓨터시스템과 1학년)',
    original_price_krw: 30000,
    market_avg_price_krw: 15000,
    discount_rate_text: '정가 대비 50% 절약',
    department_tag: '컴퓨터정보',
    category: '전공서적',
    description:
      '1학년 1학기 C프로그래밍 필수 교재입니다. 모서리 구김 거의 없고 연습문제 풀이 메모는 포스트잇에만 적어서 떼면 새책 같아요.',
  },
  {
    isbn: '9791188731046',
    title: '항공역학 길라잡이 개정판 (항공기계/운항)',
    original_price_krw: 38000,
    market_avg_price_krw: 20000,
    discount_rate_text: '정가 대비 47% 절약',
    department_tag: '항공운항',
    category: '전공서적',
    description:
      '필기 깔끔하고 스프링 제본 없이 원형 그대로 보관했습니다. 시험 대비 핵심 요약 프린트도 같이 챙겨드릴게요.',
  },
];

const minutesAgoIso = (mins: number) =>
  new Date(Date.now() - mins * 60 * 1000).toISOString();

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'seed-101',
    seller_id: '22222222-2222-4333-8444-555555555501',
    title: 'C언어 콘서트 개정판 (컴퓨터시스템과 1학년)',
    price_krw: 15000,
    original_price_krw: 30000,
    discount_rate_text: '50% 절약',
    category: '전공서적',
    department_tag: '컴퓨터정보',
    seller_name: '김컴공',
    seller_major_year: '컴퓨터정보과 23학번',
    seller_rating_text: '4.5 / 4.5 (A+)',
    campus_zone: '7호관 앞 직거래',
    recommended_zones: [
      '7호관 종합관 출입구',
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '인하공전 정문 경비실',
    ],
    urgency_badge: '5명이 보는 중',
    trade_status: 'available',
    is_free_share: false,
    allow_price_offer: true,
    condition_checklist: [
      '오염/찢김 없음 (필기 최소)',
      '1학기 수업용 사용',
      '연습문제 정답지 포함',
    ],
    description:
      '컴퓨터시스템과 1학년 전공기초 교재입니다. 앞부분 2단원만 연필 밑줄 조금 있고 전체적으로 아주 깨끗합니다. 7호관 앞 공강 시간에 직거래 원합니다.',
    isbn_barcode: '9788970509280',
    market_avg_price_krw: 15000,
    image_url: GENERATED_IMAGES.cTextbook,
    gallery_urls: [GENERATED_IMAGES.cTextbook],
    view_count: 58,
    like_count: 9,
    created_at: minutesAgoIso(2),
  },
  {
    id: 'seed-102',
    seller_id: '22222222-2222-4333-8444-555555555502',
    title: '카시오 공학용 계산기 fx-570ES',
    price_krw: 12000,
    original_price_krw: 28000,
    discount_rate_text: '57% 절약',
    category: '실습 기자재/노트북',
    department_tag: '기계설계',
    seller_name: '박기계',
    seller_major_year: '기계설계과 22학번',
    seller_rating_text: '4.4 / 4.5 (A+)',
    campus_zone: '도서관 로비',
    recommended_zones: [
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '7호관 종합관 출입구',
      '인하공전 정문 경비실',
    ],
    urgency_badge: '급처 ⚡',
    trade_status: 'available',
    is_free_share: false,
    allow_price_offer: true,
    condition_checklist: [
      '액정/버튼 정상 작동 테스트 완료',
      '하드 케이스 포함',
      '기사 시험 반입 가능 기종',
    ],
    description:
      '전공 시험 때 몇 번 쓰고 보관만 했습니다. 배터리 빵빵하고 버튼 씹힘 전혀 없습니다. 도서관 1층 로비에서 바로 확인 후 가져가세요.',
    isbn_barcode: null,
    market_avg_price_krw: 14000,
    image_url: GENERATED_IMAGES.calculator,
    gallery_urls: [GENERATED_IMAGES.calculator],
    view_count: 34,
    like_count: 6,
    created_at: minutesAgoIso(8),
  },
  {
    id: 'seed-103',
    seller_id: '22222222-2222-4333-8444-555555555503',
    title: '인하공전 항공기계과 과잠 (L사이즈)',
    price_krw: 35000,
    original_price_krw: 72000,
    discount_rate_text: '51% 절약',
    category: '과잠/의류',
    department_tag: '항공기계',
    seller_name: '최항공',
    seller_major_year: '항공기계과 21학번',
    seller_rating_text: '4.5 / 4.5 (A+)',
    campus_zone: '학생회관 앞',
    recommended_zones: [
      '학생회관 쉼터 앞',
      '도서관 1층 로비',
      '7호관 종합관 출입구',
      '인하공전 정문 경비실',
    ],
    urgency_badge: '인기 ♥ 12',
    trade_status: 'available',
    is_free_share: false,
    allow_price_offer: false,
    condition_checklist: [
      '드라이클리닝 완료',
      '소매 보풀/오염 없음',
      '173~178cm 적정 핏',
    ],
    description:
      '실착 5회 미만이고 드라이클리닝까지 마쳐서 상태 아주 좋습니다. 학생회관 앞 직거래 선호합니다.',
    isbn_barcode: null,
    market_avg_price_krw: 38000,
    image_url: GENERATED_IMAGES.varsityJacket,
    gallery_urls: [GENERATED_IMAGES.varsityJacket],
    view_count: 89,
    like_count: 12,
    created_at: minutesAgoIso(14),
  },
  {
    id: 'seed-104',
    seller_id: '22222222-2222-4333-8444-555555555504',
    title: '항공정비 실습복 상·하의 세트 (L사이즈, 상태 최상)',
    price_krw: 38000,
    original_price_krw: 85000,
    discount_rate_text: '55% 절약',
    category: '과잠/의류',
    department_tag: '항공기계',
    seller_name: '항공기계과 21학번',
    seller_major_year: '항공기계과 21학번',
    seller_rating_text: '4.5 / 4.5 (A+)',
    campus_zone: '도서관 1층 로비',
    recommended_zones: [
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '7호관 종합관 출입구',
      '인하공전 정문 경비실',
    ],
    urgency_badge: null,
    trade_status: 'available',
    is_free_share: false,
    allow_price_offer: true,
    condition_checklist: [
      '오염/헤짐 없음 (세탁 및 보관 완료)',
      '실습 1학기 착용 (주 1회 실착)',
      '이름표 미부착 (새 학기 바로 착용 가능)',
    ],
    description:
      '항공정비 실습 수업 때 주 1회만 착용해서 원단 짱짱하고 상태 최상입니다. 이름표 자수 안 넣어서 바로 착용 가능합니다.',
    isbn_barcode: null,
    market_avg_price_krw: 42000,
    image_url: GENERATED_IMAGES.maintenanceUniform,
    gallery_urls: [
      GENERATED_IMAGES.maintenanceUniform,
      GENERATED_IMAGES.varsityJacket,
      GENERATED_IMAGES.calculator,
    ],
    view_count: 42,
    like_count: 8,
    created_at: minutesAgoIso(25),
  },
  {
    id: 'seed-105',
    seller_id: '22222222-2222-4333-8444-555555555505',
    title: '아이패드 에어 5세대 64GB + 애플펜슬',
    price_krw: 520000,
    original_price_krw: 890000,
    discount_rate_text: '42% 절약',
    category: '실습 기자재/노트북',
    department_tag: '컴퓨터정보',
    seller_name: '정디지털',
    seller_major_year: '컴퓨터정보과 22학번',
    seller_rating_text: '4.5 / 4.5 (A+)',
    campus_zone: '본관 앞 직거래',
    recommended_zones: [
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '7호관 종합관 출입구',
      '인하공전 정문 경비실',
    ],
    urgency_badge: '예약중',
    trade_status: 'reserved',
    is_free_share: false,
    allow_price_offer: false,
    condition_checklist: [
      '종이질감 필름 부착 + 찍힘 무',
      '배터리 성능 94% 정상',
      '애플펜슬 2세대 풀박스 포함',
    ],
    description:
      '필기용으로만 사용해서 외관 S급입니다. 7호관 또는 본관 앞 CCTV 구역에서 작동 테스트 후 직거래합니다.',
    isbn_barcode: null,
    market_avg_price_krw: 540000,
    image_url: GENERATED_IMAGES.ipadAir,
    gallery_urls: [GENERATED_IMAGES.ipadAir],
    view_count: 112,
    like_count: 19,
    created_at: minutesAgoIso(25),
  },
  {
    id: 'seed-106',
    seller_id: DEFAULT_STUDENT_UUID,
    title: '자취방 미니 가습기 + 무드등 세트',
    price_krw: 0,
    original_price_krw: 24000,
    discount_rate_text: '무료나눔',
    category: '무료나눔',
    department_tag: '공통 교양',
    seller_name: '이이나',
    seller_major_year: '항공운항과 22학번',
    seller_rating_text: '4.45 / 4.5 (A+)',
    campus_zone: '정문 원룸촌',
    recommended_zones: [
      '인하공전 정문 경비실',
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '7호관 종합관 출입구',
    ],
    urgency_badge: '나눔 🎁',
    trade_status: 'available',
    is_free_share: true,
    allow_price_offer: false,
    condition_checklist: [
      '세척 및 소독 완료',
      'USB-C 케이블 포함',
      '인하공전 학우 선착순 나눔',
    ],
    description:
      '자취방 정리하면서 필요하신 학우분께 무료로 나눔합니다! 정문 앞이나 도서관 로비에서 전해드릴게요.',
    isbn_barcode: null,
    market_avg_price_krw: 0,
    image_url: '',
    gallery_urls: [],
    view_count: 67,
    like_count: 15,
    created_at: minutesAgoIso(32),
  },
  {
    id: 'seed-107',
    seller_id: '22222222-2222-4333-8444-555555555507',
    title: '실습용 안전화 265mm (미착용 새상품)',
    price_krw: 22000,
    original_price_krw: 45000,
    discount_rate_text: '51% 절약',
    category: '실습 기자재/노트북',
    department_tag: '기계설계',
    seller_name: '한안전',
    seller_major_year: '기계공학과 24학번',
    seller_rating_text: '4.5 / 4.5 (A+)',
    campus_zone: '9호관 실습실 앞',
    recommended_zones: [
      '7호관 종합관 출입구',
      '도서관 1층 로비',
      '학생회관 쉼터 앞',
      '인하공전 정문 경비실',
    ],
    urgency_badge: '새상품 ✨',
    trade_status: 'available',
    is_free_share: false,
    allow_price_offer: true,
    condition_checklist: [
      '미착용 완전 새상품 (박스 포함)',
      'KCs 안전인증 강철 토캡',
      '265mm 정사이즈',
    ],
    description:
      '사이즈 미스로 한 번도 안 신은 새상품 판매합니다. 실습실 앞 직거래 가능해요.',
    isbn_barcode: null,
    market_avg_price_krw: 25000,
    image_url: '',
    gallery_urls: [],
    view_count: 29,
    like_count: 4,
    created_at: minutesAgoIso(41),
  },
];

export const SEED_PROFILE: Profile = {
  id: DEFAULT_STUDENT_UUID,
  name: '이이나',
  full_name: '이이나',
  portal_email: 'leena22@itc.ac.kr',
  department: '항공운항과',
  major_year: '항공운항과 22학번',
  is_verified: true,
  portal_verified: true,
  student_id_verified: true,
  manner_score: 4.45,
  manner_percent: 99,
  promise_rate: '100% (A+)',
  response_speed: '3분 이내 (A+)',
  condition_match: '4.5 / 4.5',
  praise_badges: [
    { icon: '⏱️', label: '시간 약속을 칼같이 지켜요', count: 24 },
    { icon: '💬', label: '답변이 친절하고 빨라요', count: 31 },
    { icon: '📚', label: '전공책 상태가 설명과 같아요', count: 18 },
  ],
};

export const SEED_APPOINTMENT: ChatAppointment = {
  id: 'seed-chat-1',
  listing_id: 'seed-104',
  listing_title: '건축제도 실습 도구 세트',
  listing_price_krw: 25000,
  listing_image_url: GENERATED_IMAGES.calculator,
  partner_name: '인하항공이',
  partner_major: '항공기계과',
  matched_day: '목',
  matched_time: '15:00',
  appointment_label: '목요일 15:10 (수업 직후 공강)',
  campus_zone: '7호관 1층 로비 벤치 앞',
  status: '약속 완료',
  messages: [
    {
      id: 'm1',
      sender: 'seller',
      sender_name: '인하항공이 (항공기계과)',
      text: '학우님 안녕하세요! 목요일 3시 수업 끝나고 7호관 로비에서 바로 직거래 가능할까요?',
      time_label: '오후 2:45',
    },
    {
      id: 'm2',
      sender: 'buyer',
      sender_name: '이이나',
      text: '네 좋습니다! 그때 7호관 1층 벤치에서 봬요 :)',
      time_label: '오후 2:46',
      read: true,
    },
  ],
};

export const SEED_REVIEWS: TradeReview[] = [
  {
    id: 'rev-1',
    reviewer_major_year: '기계설계과 24학번',
    reviewer_dept_badge: '기계',
    rating: 5,
    comment:
      '공강 시간에 3호관 도서관 앞에서 빠르게 쿨거래 해주셔서 너무 편했어요! 전공책에 필기도 깔끔하고 스프링철도 완전 깨끗합니다.',
    item_title: '항공역학 길라잡이 개정판',
    relative_time: '3일 전',
  },
  {
    id: 'rev-2',
    reviewer_major_year: '컴퓨터정보과 21학번',
    reviewer_dept_badge: '컴정',
    rating: 5,
    comment:
      '약속 장소인 7호관 로비에 시간 맞춰 바로 나와 주셨어요. 테스트도 친절히 도와주시고 간식까지 주셔서 감동했습니다!',
    item_title: '아이패드 에어 5세대 정품 케이스',
    relative_time: '1주일 전',
  },
];

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
}

export function formatKrw(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
