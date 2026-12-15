export type ContentType = 'novel' | 'webtoon' | 'cross';

export type GenreType =
  | '현대판타지'
  | '정통판타지'
  | '무협'
  | '아포칼립스'
  | '스릴러/미스터리'
  | '학원/아카데미'
  | '로맨스판타지'
  | '로맨스'
  | 'SF/사이버펑크';

export const GENRE_OPTIONS: GenreType[] = [
  '현대판타지',
  '정통판타지',
  '무협',
  '아포칼립스',
  '스릴러/미스터리',
  '학원/아카데미',
  '로맨스판타지',
  '로맨스',
  'SF/사이버펑크',
];

export const TRAIT_OPTIONS: string[] = [
  '먼치킨',
  '냉철한 지략가',
  '사이다/단호함',
  '능동적/주체적',
  '흑막/계략',
  '착각계',
  '광기/마이웨이',
  '생존주의',
  '온화/다정함',
  '성장형/동료애',
];

export type PlatformName =
  | '카카오페이지'
  | '네이버시리즈'
  | '노벨피아'
  | '네이버웹툰'
  | '리디'
  | '문피아';

export const PLATFORM_OPTIONS: PlatformName[] = [
  '카카오페이지',
  '네이버시리즈',
  '노벨피아',
  '네이버웹툰',
  '문피아',
  '리디',
];

export interface ProtagonistProfile {
  name: string;
  gender: '남' | '여' | '기타';
  traits: string[];
  radar: {
    intelligence: number; // 0-100 (지능/지략)
    combatPower: number; // 0-100 (무력/전투력)
    decisiveness: number; // 0-100 (결단력/단호함)
    empathy: number; // 0-100 (공감/다정함)
    scheming: number; // 0-100 (계략/처세술)
  };
}

export interface AtmosphereIndex {
  sweetness: number; // 0-100 (로맨스 농도)
  ciderLevel: number; // 0-100 (사이다/통쾌함)
  angstLevel: number; // 0-100 (피폐/위기감 - 낮을수록 편안)
  comedyLevel: number; // 0-100 (개그/위트)
  worldBuilding: number; // 0-100 (세계관 완성도)
}

export interface PlatformInfo {
  name: PlatformName;
  status: '연재중' | '완결';
  totalEpisodes?: number;
  url?: string;
}

export interface WorkSourceLink {
  title: string;
  uri: string;
}

export interface StoryContent {
  id: string;
  title: string;
  originalTitle?: string;
  type: ContentType;
  author: string;
  illustrator?: string;
  coverImage: string;
  genres: GenreType[];
  protagonist: ProtagonistProfile;
  tropes: string[];
  atmosphere: AtmosphereIndex;
  platforms: PlatformInfo[];
  rating: number; // 0.0 - 10.0
  reviewCount: number;
  summary: string;
  highlights: string[];
  curatorNotes: string;
  sources?: WorkSourceLink[];
  userAdded?: boolean;
  createdAt?: string;
}

export type BookshelfStatus = 'life' | 'reading' | 'wishlist';

export interface UserLibraryItem {
  contentId: string;
  status: BookshelfStatus;
  userRating?: number;
  userMemo?: string;
  addedAt: string;
}
