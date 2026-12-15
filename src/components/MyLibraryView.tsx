import React, { useState } from 'react';
import { Star, Trash2, BookOpen, ArrowRight, Pencil, MessageSquare } from 'lucide-react';
import { StoryContent, UserLibraryItem, BookshelfStatus } from '../types/content';

interface MyLibraryViewProps {
  catalog: StoryContent[];
  savedItems: Record<string, UserLibraryItem>;
  onSelectWork: (work: StoryContent) => void;
  onSaveItem: (item: UserLibraryItem) => void;
  onRemoveItem: (contentId: string) => void;
  onEditWork: (work: StoryContent) => void;
  onNavigateToExplore: () => void;
}

export const MyLibraryView: React.FC<MyLibraryViewProps> = ({
  catalog,
  savedItems,
  onSelectWork,
  onSaveItem,
  onRemoveItem,
  onEditWork,
  onNavigateToExplore,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | BookshelfStatus | 'userAdded'>('all');

  const savedList = Object.values(savedItems);
  const userAddedWorks = catalog.filter((w) => w.userAdded);

  const filteredList =
    activeFilter === 'all'
      ? savedList
      : activeFilter === 'userAdded'
      ? []
      : savedList.filter((item) => item.status === activeFilter);

  // Taste Analytics derived from user library
  const savedWorks = savedList
    .map((item) => catalog.find((w) => w.id === item.contentId))
    .filter((w): w is StoryContent => !!w);

  const traitFrequency: Record<string, number> = {};
  let totalCider = 0;
  let totalAngst = 0;

  savedWorks.forEach((work) => {
    totalCider += work.atmosphere.ciderLevel;
    totalAngst += work.atmosphere.angstLevel;
    work.protagonist.traits.forEach((t) => {
      traitFrequency[t] = (traitFrequency[t] || 0) + 1;
    });
  });

  const topTraits = Object.entries(traitFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const avgCider = savedWorks.length > 0 ? Math.round(totalCider / savedWorks.length) : 0;
  const avgAngst = savedWorks.length > 0 ? Math.round(totalAngst / savedWorks.length) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
            내 서재 & 취향 리포트
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            보관한 작품의 읽기 상태·평점·메모를 관리하고, 직접 등록한 작품도 모아볼 수 있습니다.
          </p>
        </div>

        {/* Status Tab buttons */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeFilter === 'all'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            전체 ({savedList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('life')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeFilter === 'life'
                ? 'bg-white dark:bg-stone-700 text-amber-600 dark:text-amber-400 font-bold shadow-sm'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            인생작
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('reading')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeFilter === 'reading'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            읽는 중
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('wishlist')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeFilter === 'wishlist'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            읽고 싶음
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('userAdded')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeFilter === 'userAdded'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            내가 등록한 작품 ({userAddedWorks.length})
          </button>
        </div>
      </div>

      {/* Taste Analytics Card */}
      {savedWorks.length > 0 && activeFilter !== 'userAdded' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800">
          <div>
            <div className="text-xs text-stone-400 font-medium">선호하는 주인공 성향 Top 3</div>
            <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-1">
              {topTraits.length > 0
                ? topTraits.map(([t]) => t).join(' · ')
                : '데이터 분석 중'}
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              보관함 작품 기반 자동 분석
            </div>
          </div>

          <div>
            <div className="text-xs text-stone-400 font-medium">평균 사이다 지수</div>
            <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
              {avgCider}%
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {avgCider >= 90 ? '고구마 없는 직진 전개 선호' : '차분한 전개 선호'}
            </div>
          </div>

          <div>
            <div className="text-xs text-stone-400 font-medium">평균 피폐도 허용치</div>
            <div className="text-xl font-bold font-mono text-stone-800 dark:text-stone-200 mt-1">
              {avgAngst}%
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {avgAngst <= 25 ? '안심 힐링 / 순한맛 지향' : '긴장감 있는 스토리 선호'}
            </div>
          </div>
        </div>
      )}

      {/* User Added Works View */}
      {activeFilter === 'userAdded' ? (
        userAddedWorks.length === 0 ? (
          <div className="text-center py-16 space-y-4 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-8">
            <BookOpen className="w-12 h-12 text-stone-300 dark:text-stone-700 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
                아직 직접 등록하거나 수집한 작품이 없습니다.
              </h3>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                상단의 '작품 등록' 버튼을 눌러 웹 검색으로 새 작품을 수집하거나 직접 등록해보세요.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userAddedWorks.map((work) => (
              <div
                key={work.id}
                onClick={() => onSelectWork(work)}
                className="group flex gap-4 p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer shadow-xs"
              >
                <div className="w-20 aspect-[3/4] shrink-0 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                  {work.coverImage ? (
                    <img
                      src={work.coverImage}
                      alt={work.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-6 h-6 text-stone-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        직접 수집 · 등록
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditWork(work);
                        }}
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 p-1"
                        title="정보 수정"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-600 transition-colors">
                      {work.title}
                    </h4>
                    <div className="text-xs font-medium text-stone-700 dark:text-stone-300 truncate">
                      {work.platforms.map((p) => p.name).join(' · ')}
                    </div>
                    <div className="text-xs text-stone-500 truncate">
                      {work.author} · {work.genres.join(', ')}
                    </div>
                  </div>
                  <div className="text-[11px] text-stone-400 flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 font-mono">
                    <span>사이다 {work.atmosphere.ciderLevel}%</span>
                    <span>피폐 {work.atmosphere.angstLevel}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredList.length === 0 ? (
        <div className="text-center py-16 space-y-4 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-8">
          <BookOpen className="w-12 h-12 text-stone-300 dark:text-stone-700 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
              해당 보관함이 비어 있습니다.
            </h3>
            <p className="text-xs text-stone-400 max-w-sm mx-auto">
              작품 탐색에서 마음에 드는 웹소설이나 웹툰의 책갈피 아이콘을 눌러 서재에 저장해보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToExplore}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 transition-colors"
          >
            <span>작품 둘러보기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((item) => {
            const work = catalog.find((w) => w.id === item.contentId);
            if (!work) return null;

            return (
              <div
                key={item.contentId}
                onClick={() => onSelectWork(work)}
                className="group relative flex gap-4 p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 transition-colors cursor-pointer shadow-xs"
              >
                <div className="w-20 aspect-[3/4] shrink-0 rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                  {work.coverImage ? (
                    <img
                      src={work.coverImage}
                      alt={work.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <BookOpen className="w-6 h-6 text-stone-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                      <select
                        value={item.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          onSaveItem({
                            ...item,
                            status: e.target.value as BookshelfStatus,
                          });
                        }}
                        aria-label="읽기 상태 변경"
                        className="px-2 py-0.5 text-[11px] font-semibold rounded border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-amber-700 dark:text-amber-400 focus:outline-none"
                      >
                        <option value="wishlist">읽고 싶음</option>
                        <option value="reading">읽는 중</option>
                        <option value="life">인생작 ★</option>
                      </select>

                      <div className="flex items-center gap-2">
                        {item.userRating && item.userRating > 0 && (
                          <span className="inline-flex items-center gap-0.5 font-mono text-amber-500 font-semibold">
                            <Star className="w-3 h-3 fill-current" />
                            {item.userRating}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveItem(work.id);
                          }}
                          className="text-stone-400 hover:text-rose-500 p-1"
                          title="서재에서 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-600 transition-colors">
                      {work.title}
                    </h4>

                    <div className="text-xs font-medium text-stone-700 dark:text-stone-300 truncate">
                      {work.platforms.map((p) => p.name).join(' · ')}
                    </div>

                    <div className="text-xs text-stone-500 truncate">
                      주인공: {work.protagonist.name} ({work.protagonist.traits.slice(0, 2).join(', ')})
                    </div>

                    {item.userMemo && (
                      <div className="flex items-start gap-1 text-[11px] text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-850 px-2 py-1 rounded border border-stone-100 dark:border-stone-800 line-clamp-2">
                        <MessageSquare className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{item.userMemo}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-stone-400 flex items-center justify-between pt-1.5 border-t border-stone-100 dark:border-stone-800 font-mono">
                    <span>사이다 {work.atmosphere.ciderLevel}%</span>
                    <span>피폐 {work.atmosphere.angstLevel}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
