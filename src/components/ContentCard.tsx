import React, { useState, useEffect } from 'react';
import { Star, Bookmark, ExternalLink, Zap, BookOpen } from 'lucide-react';
import { BookshelfStatus, PlatformName, StoryContent } from '../types/content';

interface ContentCardProps {
  work: StoryContent;
  onSelect: (work: StoryContent) => void;
  isBookmarked: boolean;
  savedStatus?: BookshelfStatus;
  activePlatform?: string;
  onToggleBookmark: (workId: string) => void;
}

const PLATFORM_TEXT_COLORS: Record<PlatformName, string> = {
  카카오페이지: 'text-amber-700 dark:text-amber-400',
  네이버시리즈: 'text-emerald-700 dark:text-emerald-400',
  네이버웹툰: 'text-emerald-700 dark:text-emerald-400',
  노벨피아: 'text-violet-700 dark:text-violet-400',
  문피아: 'text-blue-700 dark:text-blue-400',
  리디: 'text-sky-700 dark:text-sky-400',
};

const SHELF_LABEL: Record<BookshelfStatus, string> = {
  life: '인생작 ★',
  reading: '읽는 중',
  wishlist: '읽고 싶음',
};

export const ContentCard: React.FC<ContentCardProps> = ({
  work,
  onSelect,
  isBookmarked,
  savedStatus,
  activePlatform,
  onToggleBookmark,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [work.coverImage]);

  const typeLabels = {
    novel: '웹소설',
    webtoon: '웹툰',
    cross: '소설·웹툰',
  };

  const matchedPlatform =
    activePlatform && activePlatform !== 'all'
      ? work.platforms.find((p) => p.name === activePlatform) || work.platforms[0]
      : work.platforms[0];

  const primaryStatus = matchedPlatform?.status;
  const primaryEpisodes = matchedPlatform?.totalEpisodes;

  return (
    <article
      onClick={() => onSelect(work)}
      className="group relative flex flex-col bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden hover:border-stone-400 dark:hover:border-stone-600 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md"
    >
      {/* Cover Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 dark:bg-stone-800">
        {work.coverImage && !imgError ? (
          <img
            src={work.coverImage}
            alt={work.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-103"
          />
        ) : (
          /* High-fidelity CSS Fallback Container */
          <div className="w-full h-full flex flex-col items-center justify-between p-6 bg-gradient-to-br from-stone-800 via-stone-900 to-stone-950 text-white text-center">
            <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
              {work.platforms[0]?.name || work.genres[0] || '서사 아카이브'}
            </span>
            <div className="my-auto">
              <BookOpen className="w-10 h-10 mx-auto text-stone-600 mb-3" />
              <div className="font-bold text-lg leading-snug line-clamp-2 px-2">
                {work.title}
              </div>
            </div>
            <div className="text-xs text-stone-400">
              {work.author}
            </div>
          </div>
        )}

        {/* Floating Quick Action: Bookmark */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(work.id);
          }}
          aria-label={isBookmarked ? '서재에서 제거' : '서재에 보관'}
          title={savedStatus ? `내 서재: ${SHELF_LABEL[savedStatus]}` : '서재에 보관'}
          className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-md transition-colors ${
            isBookmarked
              ? 'bg-amber-500 text-stone-950 shadow-sm'
              : 'bg-stone-900/60 text-white hover:bg-stone-900/90'
          }`}
        >
          <Bookmark className="w-4 h-4 fill-current" />
        </button>

        {/* Measured bottom gradient for image contrast */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-stone-950/80 to-transparent pointer-events-none" />

        {/* Overlay bottom info: Protagonist & rating */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white pointer-events-none">
          <span className="font-medium drop-shadow-sm truncate max-w-[65%]">
            주인공: {work.protagonist.name}
          </span>
          <div className="flex items-center gap-1 drop-shadow-sm font-semibold font-mono tabular-nums text-amber-300">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{work.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 space-y-2.5">
        {/* Zero-Pill Metadata Line with typographic separators */}
        <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 truncate">
          <span className="font-medium text-stone-700 dark:text-stone-300 shrink-0">
            {typeLabels[work.type]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{work.genres.slice(0, 2).join(', ')}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{work.author}</span>
        </div>

        {/* Work Title */}
        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1 leading-snug">
          {work.title}
        </h3>

        {/* Clear Serialization Platform Line */}
        <div className="flex items-center gap-1.5 text-xs leading-snug truncate">
          <span className="text-stone-400 dark:text-stone-500 shrink-0">연재처:</span>
          <div className="flex items-center gap-1.5 font-semibold truncate">
            {work.platforms.map((platform, idx) => (
              <React.Fragment key={platform.name}>
                {idx > 0 && (
                  <span className="text-stone-300 dark:text-stone-600 font-normal" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className={PLATFORM_TEXT_COLORS[platform.name] || 'text-stone-700 dark:text-stone-300'}>
                  {platform.name}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Protagonist Personality Tags */}
        <div className="text-xs text-stone-600 dark:text-stone-300 line-clamp-1">
          <span className="text-stone-400 dark:text-stone-500">성향: </span>
          {work.protagonist.traits.slice(0, 3).join(' · ')}
        </div>

        {/* Work Summary */}
        <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">
          {work.summary}
        </p>

        {/* Cider & Angst Atmosphere Indicators */}
        <div className="mt-auto pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 font-mono">
          <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
            <Zap className="w-3 h-3" />
            <span>사이다 {work.atmosphere.ciderLevel}%</span>
          </div>
          <div className="flex items-center gap-1 text-stone-500 dark:text-stone-400">
            <span>피폐도 {work.atmosphere.angstLevel}%</span>
          </div>
        </div>

        {/* Status, Saved state & Detail Link */}
        <div className="pt-0.5 flex items-center justify-between text-[11px] text-stone-400">
          <span className="truncate">
            {primaryStatus || '연재 정보'}
            {primaryEpisodes ? ` · ${primaryEpisodes}화` : ''}
            {savedStatus ? ` · ${SHELF_LABEL[savedStatus]}` : ''}
          </span>
          <span className="text-stone-500 group-hover:text-stone-800 dark:group-hover:text-stone-200 flex items-center gap-0.5 shrink-0">
            상세 분석 <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </div>
    </article>
  );
};
