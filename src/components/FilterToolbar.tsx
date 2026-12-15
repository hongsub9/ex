import React, { useState } from 'react';
import {
  RotateCcw,
  Flame,
  HeartHandshake,
  Sparkles,
  SlidersHorizontal,
  HeartOff,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ContentType,
  GenreType,
  PlatformName,
  GENRE_OPTIONS,
  TRAIT_OPTIONS,
  PLATFORM_OPTIONS,
} from '../types/content';

export interface FilterState {
  format: 'all' | ContentType;
  selectedGenres: GenreType[];
  selectedTraits: string[];
  traitMatchMode: 'all' | 'any';
  protagonistGender: 'all' | '남' | '여';
  status: 'all' | '연재중' | '완결';
  minCiderLevel: number;
  maxAngstLevel: number;
  maxSweetness: number;
  platform: 'all' | PlatformName;
  sortBy: 'rating' | 'reviews' | 'cider' | 'healing';
}

interface FilterToolbarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  hasActiveSearch: boolean;
  onReset: () => void;
  resultsCount: number;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  filters,
  setFilters,
  hasActiveSearch,
  onReset,
  resultsCount,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggleTrait = (trait: string) => {
    setFilters((prev) => ({
      ...prev,
      selectedTraits: prev.selectedTraits.includes(trait)
        ? prev.selectedTraits.filter((t) => t !== trait)
        : [...prev.selectedTraits, trait],
    }));
  };

  const toggleGenre = (genre: GenreType) => {
    setFilters((prev) => ({
      ...prev,
      selectedGenres: prev.selectedGenres.includes(genre)
        ? prev.selectedGenres.filter((g) => g !== genre)
        : [...prev.selectedGenres, genre],
    }));
  };

  const isAdvancedActive =
    filters.protagonistGender !== 'all' ||
    filters.status !== 'all' ||
    filters.maxSweetness < 100 ||
    (filters.minCiderLevel > 0 && filters.minCiderLevel !== 85) ||
    (filters.maxAngstLevel < 100 && filters.maxAngstLevel !== 25);

  const isFiltered =
    hasActiveSearch ||
    filters.format !== 'all' ||
    filters.selectedGenres.length > 0 ||
    filters.selectedTraits.length > 0 ||
    filters.protagonistGender !== 'all' ||
    filters.status !== 'all' ||
    filters.minCiderLevel > 0 ||
    filters.maxAngstLevel < 100 ||
    filters.maxSweetness < 100 ||
    filters.platform !== 'all';

  return (
    <div
      id="catalog-controls"
      className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Row 1: Format Segmented Control & Sorting */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-lg overflow-x-auto">
            {(
              [
                { value: 'all', label: '전체 포맷' },
                { value: 'novel', label: '웹소설' },
                { value: 'webtoon', label: '웹툰/만화' },
                { value: 'cross', label: '노블코믹스' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, format: opt.value }))}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filters.format === opt.value
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Quick atmosphere presets & sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  minCiderLevel: prev.minCiderLevel >= 85 ? 0 : 85,
                }))
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                filters.minCiderLevel >= 85
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-300'
                  : 'bg-white dark:bg-stone-850 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>사이다 85%+</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  maxAngstLevel: prev.maxAngstLevel <= 25 ? 100 : 25,
                }))
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                filters.maxAngstLevel <= 25
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-300'
                  : 'bg-white dark:bg-stone-850 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
              <span>피폐 지양</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  maxSweetness: prev.maxSweetness <= 30 ? 100 : 30,
                }))
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                filters.maxSweetness <= 30
                  ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-300'
                  : 'bg-white dark:bg-stone-850 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300'
              }`}
            >
              <HeartOff className="w-3.5 h-3.5 text-sky-600" />
              <span>로맨스 적음</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                showAdvanced || isAdvancedActive
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                  : 'bg-white dark:bg-stone-850 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>세부 조건</span>
              {showAdvanced ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as FilterState['sortBy'],
                }))
              }
              aria-label="정렬 기준"
              className="px-3 py-1.5 text-xs font-medium bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none"
            >
              <option value="rating">평점 높은 순</option>
              <option value="reviews">리뷰 많은 순</option>
              <option value="cider">사이다 지수 순</option>
              <option value="healing">피폐도 낮은 순</option>
            </select>

            {isFiltered && (
              <button
                type="button"
                onClick={onReset}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
                title="필터 초기화"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>초기화</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Advanced Sliders & Character/Status Filters */}
        {showAdvanced && (
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-850/70 border border-stone-200 dark:border-stone-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
            <div>
              <div className="font-semibold text-stone-700 dark:text-stone-300 mb-2">
                주인공 성별
              </div>
              <div className="flex gap-1">
                {(['all', '남', '여'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, protagonistGender: g }))}
                    className={`flex-1 py-1.5 rounded-md border font-medium transition-colors ${
                      filters.protagonistGender === g
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                        : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {g === 'all' ? '전체' : `${g}주`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-semibold text-stone-700 dark:text-stone-300 mb-2">
                연재 상태
              </div>
              <div className="flex gap-1">
                {(['all', '연재중', '완결'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, status: st }))}
                    className={`flex-1 py-1.5 rounded-md border font-medium transition-colors ${
                      filters.status === st
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                        : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {st === 'all' ? '전체' : st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300 mb-2">
                <span>최소 사이다 지수</span>
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {filters.minCiderLevel}%+
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={filters.minCiderLevel}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, minCiderLevel: Number(e.target.value) }))
                }
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300 mb-2">
                <span>최대 피폐도 상한</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {filters.maxAngstLevel}%↓
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={filters.maxAngstLevel}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, maxAngstLevel: Number(e.target.value) }))
                }
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300 mb-2">
                <span>최대 로맨스 농도</span>
                <span className="font-mono text-sky-600 dark:text-sky-400">
                  {filters.maxSweetness}%↓
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={filters.maxSweetness}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, maxSweetness: Number(e.target.value) }))
                }
                className="w-full accent-sky-600"
              />
            </div>
          </div>
        )}

        {/* Row 2: Protagonist Traits Filter Bar */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              주인공 성향 / 캐릭터 특성:
            </span>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-0.5 rounded-md">
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, traitMatchMode: 'all' }))}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    filters.traitMatchMode === 'all'
                      ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                  }`}
                >
                  모두 포함 (AND)
                </button>
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, traitMatchMode: 'any' }))}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    filters.traitMatchMode === 'any'
                      ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                  }`}
                >
                  하나라도 포함 (OR)
                </button>
              </div>
              <span className="text-stone-400">
                {filters.selectedTraits.length > 0
                  ? `${filters.selectedTraits.length}개 선택됨`
                  : '다중 선택 가능'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {TRAIT_OPTIONS.map((trait) => {
              const active = filters.selectedTraits.includes(trait);
              return (
                <button
                  key={trait}
                  type="button"
                  onClick={() => toggleTrait(trait)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap border ${
                    active
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100 shadow-sm'
                      : 'bg-stone-50 dark:bg-stone-850 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {trait}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Genre Filter Bar */}
        <div>
          <div className="text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">
            장르 분류:
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {GENRE_OPTIONS.map((genre) => {
              const active = filters.selectedGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap border ${
                    active
                      ? 'bg-amber-500 text-stone-950 font-semibold border-amber-500'
                      : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: Platform Filter Bar */}
        <div>
          <div className="text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">
            연재 플랫폼:
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, platform: 'all' }))}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap border ${
                filters.platform === 'all'
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100 shadow-sm'
                  : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
              }`}
            >
              전체 플랫폼
            </button>
            {PLATFORM_OPTIONS.map((plat) => {
              const active = filters.platform === plat;
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      platform: plat,
                    }))
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap border ${
                    active
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100 shadow-sm'
                      : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                  }`}
                >
                  {plat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result summary */}
        <div className="pt-2 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-stone-850">
          <div>
            조건에 맞는 작품{' '}
            <span className="font-semibold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
              {resultsCount}
            </span>
            편
          </div>
          {isFiltered && (
            <div className="text-stone-400 text-xs">
              선택된 필터가 적용 중입니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
