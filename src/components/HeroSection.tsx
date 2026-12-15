import React from 'react';
import { Search, Compass, ShieldCheck, Zap, X } from 'lucide-react';
import { GenreType, PlatformName } from '../types/content';

export interface HeroPreset {
  label: string;
  searchQuery?: string;
  genres?: GenreType[];
  traits?: string[];
  platform?: 'all' | PlatformName;
  minCiderLevel?: number;
  maxAngstLevel?: number;
}

export const HERO_PRESETS: HeroPreset[] = [
  {
    label: '고구마 0% 사이다 무협',
    genres: ['무협'],
    minCiderLevel: 85,
    maxAngstLevel: 30,
  },
  {
    label: '먼치킨 헌터 성장물',
    genres: ['현대판타지'],
    traits: ['먼치킨'],
  },
  {
    label: '아카데미 착각계 흑막',
    genres: ['학원/아카데미'],
    traits: ['착각계'],
  },
  {
    label: '괴담·미스터리 생존물',
    genres: ['스릴러/미스터리'],
    traits: ['생존주의'],
  },
  {
    label: '노벨피아 인기·완결작',
    platform: '노벨피아',
  },
];

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSubmitSearch: (query: string) => void;
  onSelectPreset: (preset: HeroPreset) => void;
  totalWorksCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  onSelectPreset,
  totalWorksCount,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch(searchQuery.trim());
  };

  return (
    <section className="relative overflow-hidden border-b border-stone-200 dark:border-stone-800 bg-stone-900 text-white">
      {/* Background Image with Measured Contrast Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}src/assets/images/hero_curation_banner_1794211160385.jpg`}
          alt="도서관 서사 아카이브"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-35 filter brightness-75 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">
            Webnovel & Webtoon Narrative Intelligence
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 leading-tight text-balance">
            내가 원하던 성격의 주인공과<br />
            취향에 꼭 맞는 서사를 만나보세요
          </h1>
          <p className="text-base sm:text-lg text-stone-300 mb-8 leading-relaxed text-balance">
            수천 편의 웹소설과 만화 속 주인공의 성향(먼치킨, 냉철한 지략가, 사이다, 착각계),
            전개 텐션과 피폐·사이다 지수를 분석하여 원하는 취향의 작품을 정확하게 찾아드립니다.
          </p>

          {/* Natural Language & Keyword Search Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 p-1.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-2xl mb-5 focus-within:border-white/50 transition-colors"
          >
            <div className="pl-3 text-stone-300">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="제목, 작가, 주인공, 성향, 또는 플랫폼 입력 (예: 화산귀환, 노벨피아, 사이다 무협...)"
              className="w-full py-2.5 px-3 bg-transparent text-sm sm:text-base text-white placeholder-stone-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="p-2 text-stone-300 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              작품 탐색
            </button>
          </form>

          {/* Quick preset filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-300">
            <span className="text-stone-400 font-medium">추천 탐색 프리셋:</span>
            {HERO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="px-2.5 py-1 rounded bg-stone-800/80 hover:bg-amber-500 hover:text-stone-950 text-stone-200 border border-stone-700/60 hover:border-amber-400 transition-colors whitespace-nowrap font-medium"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-column metric bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 mt-12 border-t border-white/10 text-stone-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white font-mono tabular-nums">{totalWorksCount}편+</div>
              <div className="text-xs text-stone-400">정밀 분석된 웹소설 & 만화 데이터</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white font-mono tabular-nums">5대 성향 레이더</div>
              <div className="text-xs text-stone-400">지능 · 무력 · 결단력 · 공감 · 계략</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white font-mono tabular-nums">안심 필터링</div>
              <div className="text-xs text-stone-400">피폐도 & 사이다 지수 사전 확인</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
