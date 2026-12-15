import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection, HeroPreset } from './components/HeroSection';
import { FilterToolbar, FilterState } from './components/FilterToolbar';
import { ContentCard } from './components/ContentCard';
import { WorkDetailModal } from './components/WorkDetailModal';
import { AICuratorSection, CuratorResponse } from './components/AICuratorSection';
import { AddWorkModal } from './components/AddWorkModal';
import { PersonalityLabModal } from './components/PersonalityLabModal';
import { MyLibraryView } from './components/MyLibraryView';
import { INITIAL_WORKS } from './data/mockWorks';
import {
  StoryContent,
  UserLibraryItem,
  GenreType,
  PlatformName,
  GENRE_OPTIONS,
  TRAIT_OPTIONS,
  PLATFORM_OPTIONS,
} from './types/content';
import { Filter } from 'lucide-react';

const LOCAL_STORAGE_USER_WORKS = 'story_archive_user_works_v1';
const LOCAL_STORAGE_SAVED_ITEMS = 'story_archive_saved_items_v1';
const LOCAL_STORAGE_THEME = 'story_archive_theme_v1';

const INITIAL_FILTER_STATE: FilterState = {
  format: 'all',
  selectedGenres: [],
  selectedTraits: [],
  traitMatchMode: 'all',
  protagonistGender: 'all',
  status: 'all',
  minCiderLevel: 0,
  maxAngstLevel: 100,
  maxSweetness: 100,
  platform: 'all',
  sortBy: 'rating',
};

function scrollToCatalog() {
  setTimeout(() => {
    const el = document.getElementById('catalog-controls');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 50);
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_THEME);
    if (saved !== null) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(LOCAL_STORAGE_THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(LOCAL_STORAGE_THEME, 'light');
    }
  }, [isDark]);

  const toggleDark = () => setIsDark((prev) => !prev);

  // Catalog State (User Added Works + Initial Works)
  const [catalog, setCatalog] = useState<StoryContent[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_WORKS);
      if (stored) {
        const userWorks: StoryContent[] = JSON.parse(stored);
        return [...userWorks, ...INITIAL_WORKS];
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_WORKS;
  });

  // Persist user-added works whenever catalog changes
  const persistUserWorks = (nextCatalog: StoryContent[]) => {
    try {
      const userWorks = nextCatalog.filter((w) => w.userAdded);
      localStorage.setItem(LOCAL_STORAGE_USER_WORKS, JSON.stringify(userWorks));
    } catch (e) {
      console.error(e);
    }
  };

  // User Bookshelf
  const [savedItems, setSavedItems] = useState<Record<string, UserLibraryItem>>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_SAVED_ITEMS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return {
      'work-1': {
        contentId: 'work-1',
        status: 'life',
        addedAt: new Date().toISOString(),
      },
      'work-2': {
        contentId: 'work-2',
        status: 'reading',
        addedAt: new Date().toISOString(),
      },
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SAVED_ITEMS, JSON.stringify(savedItems));
    } catch (e) {
      console.error(e);
    }
  }, [savedItems]);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'explore' | 'curator' | 'personality-lab' | 'library'>('explore');

  // Lifted AI Curator State (survives tab switches)
  const [curatorPrompt, setCuratorPrompt] = useState('');
  const [curatorResult, setCuratorResult] = useState<CuratorResponse | null>(null);

  // Search query & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);

  // Modals
  const [selectedWorkForModal, setSelectedWorkForModal] = useState<StoryContent | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingWork, setEditingWork] = useState<StoryContent | null>(null);

  // Add Work
  const handleAddWork = (newWork: StoryContent) => {
    setCatalog((prev) => {
      const next = [newWork, ...prev];
      persistUserWorks(next);
      return next;
    });
    setSelectedWorkForModal(newWork);
  };

  // Update User-Added Work
  const handleUpdateWork = (updatedWork: StoryContent) => {
    setCatalog((prev) => {
      const next = prev.map((w) => (w.id === updatedWork.id ? updatedWork : w));
      persistUserWorks(next);
      return next;
    });
    setEditingWork(null);
    setSelectedWorkForModal(updatedWork);
  };

  // Delete User-Added Work
  const handleDeleteWork = (workId: string) => {
    setCatalog((prev) => {
      const next = prev.filter((w) => w.id !== workId);
      persistUserWorks(next);
      return next;
    });
    setSavedItems((prev) => {
      if (!prev[workId]) return prev;
      const next = { ...prev };
      delete next[workId];
      return next;
    });
    setSelectedWorkForModal((prev) => (prev?.id === workId ? null : prev));
  };

  // Toggle Bookmark
  const handleToggleBookmark = (workId: string) => {
    setSavedItems((prev) => {
      const next = { ...prev };
      if (next[workId]) {
        delete next[workId];
      } else {
        next[workId] = {
          contentId: workId,
          status: 'wishlist',
          addedAt: new Date().toISOString(),
        };
      }
      return next;
    });
  };

  // Save or update shelf item
  const handleSaveShelfItem = (item: UserLibraryItem) => {
    setSavedItems((prev) => ({
      ...prev,
      [item.contentId]: item,
    }));
  };

  const handleRemoveShelfItem = (contentId: string) => {
    setSavedItems((prev) => {
      const next = { ...prev };
      delete next[contentId];
      return next;
    });
  };

  // Hero preset selection
  const handleSelectPreset = (preset: HeroPreset) => {
    setSearchQuery(preset.searchQuery || '');
    setFilters({
      ...INITIAL_FILTER_STATE,
      selectedGenres: preset.genres || [],
      selectedTraits: preset.traits || [],
      platform: preset.platform || 'all',
      minCiderLevel: preset.minCiderLevel ?? 0,
      maxAngstLevel: preset.maxAngstLevel ?? 100,
    });
    setActiveTab('explore');
    scrollToCatalog();
  };

  // Archetype apply from Personality Lab
  const handleApplyArchetype = (traits: string[], minCider: number, maxAngst: number) => {
    setSearchQuery('');
    setFilters({
      ...INITIAL_FILTER_STATE,
      selectedTraits: traits,
      traitMatchMode: 'any',
      minCiderLevel: minCider,
      maxAngstLevel: maxAngst,
    });
    setActiveTab('explore');
    scrollToCatalog();
  };

  // Keyword / Tag filter shortcuts from Modal or AI Curator
  const handleFilterByTrait = (trait: string) => {
    setSearchQuery('');
    setFilters({
      ...INITIAL_FILTER_STATE,
      selectedTraits: [trait],
    });
    setActiveTab('explore');
    scrollToCatalog();
  };

  const handleFilterByGenre = (genre: GenreType) => {
    setSearchQuery('');
    setFilters({
      ...INITIAL_FILTER_STATE,
      selectedGenres: [genre],
    });
    setActiveTab('explore');
    scrollToCatalog();
  };

  const handleApplyKeywordFilter = (keyword: string) => {
    const clean = keyword.replace(/^#/, '').trim();
    if (TRAIT_OPTIONS.includes(clean)) {
      handleFilterByTrait(clean);
      return;
    }
    if (GENRE_OPTIONS.includes(clean as GenreType)) {
      handleFilterByGenre(clean as GenreType);
      return;
    }
    if (PLATFORM_OPTIONS.includes(clean as PlatformName)) {
      setSearchQuery('');
      setFilters({
        ...INITIAL_FILTER_STATE,
        platform: clean as PlatformName,
      });
      setActiveTab('explore');
      scrollToCatalog();
      return;
    }
    setFilters(INITIAL_FILTER_STATE);
    setSearchQuery(clean);
    setActiveTab('explore');
    scrollToCatalog();
  };

  // Filtered and Sorted Catalog (Multi-token search + all active filters)
  const filteredCatalog = useMemo(() => {
    const tokens = searchQuery
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return catalog
      .filter((work) => {
        // 1. Multi-token Search Query
        if (tokens.length > 0) {
          const searchableBlob = [
            work.title,
            work.originalTitle || '',
            work.author,
            work.illustrator || '',
            work.protagonist.name,
            ...work.protagonist.traits,
            ...work.genres,
            ...work.tropes,
            ...work.platforms.map((p) => `${p.name} ${p.status}`),
            work.summary,
            work.curatorNotes,
          ]
            .join(' ')
            .toLowerCase();

          const allTokensMatch = tokens.every((tok) => searchableBlob.includes(tok));
          if (!allTokensMatch) return false;
        }

        // 2. Format
        if (filters.format !== 'all' && work.type !== filters.format) {
          return false;
        }

        // 3. Genres
        if (filters.selectedGenres.length > 0) {
          const matchesGenre = filters.selectedGenres.some((g) => work.genres.includes(g));
          if (!matchesGenre) return false;
        }

        // 4. Platform
        if (filters.platform !== 'all') {
          const matchesPlatform = work.platforms.some((p) => p.name === filters.platform);
          if (!matchesPlatform) return false;
        }

        // 5. Serial Status (respect selected platform if specified)
        if (filters.status !== 'all') {
          const relevantPlatforms =
            filters.platform !== 'all'
              ? work.platforms.filter((p) => p.name === filters.platform)
              : work.platforms;
          const matchesStatus = relevantPlatforms.some((p) => p.status === filters.status);
          if (!matchesStatus) return false;
        }

        // 6. Protagonist Gender
        if (
          filters.protagonistGender !== 'all' &&
          work.protagonist.gender !== filters.protagonistGender
        ) {
          return false;
        }

        // 7. Protagonist Traits (AND / OR toggle)
        if (filters.selectedTraits.length > 0) {
          const matchesTrait =
            filters.traitMatchMode === 'all'
              ? filters.selectedTraits.every((t) => work.protagonist.traits.includes(t))
              : filters.selectedTraits.some((t) => work.protagonist.traits.includes(t));
          if (!matchesTrait) return false;
        }

        // 8. Atmosphere bounds
        if (work.atmosphere.ciderLevel < filters.minCiderLevel) return false;
        if (work.atmosphere.angstLevel > filters.maxAngstLevel) return false;
        if (work.atmosphere.sweetness > filters.maxSweetness) return false;

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'rating') return b.rating - a.rating;
        if (filters.sortBy === 'reviews') return b.reviewCount - a.reviewCount;
        if (filters.sortBy === 'cider') return b.atmosphere.ciderLevel - a.atmosphere.ciderLevel;
        if (filters.sortBy === 'healing') return a.atmosphere.angstLevel - b.atmosphere.angstLevel;
        return 0;
      });
  }, [catalog, searchQuery, filters]);

  return (
    <div className="min-h-screen flex flex-col bg-stone-100/60 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors">
      {/* 3-Zone Navigation Top Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={() => {
          setEditingWork(null);
          setIsAddModalOpen(true);
        }}
        savedCount={Object.keys(savedItems).length}
        isDark={isDark}
        toggleDark={toggleDark}
      />

      <main className="flex-1">
        {activeTab === 'explore' && (
          <div>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSubmitSearch={(q) => {
                setSearchQuery(q);
                scrollToCatalog();
              }}
              onSelectPreset={handleSelectPreset}
              totalWorksCount={catalog.length}
            />

            <FilterToolbar
              filters={filters}
              setFilters={setFilters}
              hasActiveSearch={searchQuery.trim().length > 0}
              onReset={() => {
                setFilters(INITIAL_FILTER_STATE);
                setSearchQuery('');
              }}
              resultsCount={filteredCatalog.length}
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              {filteredCatalog.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-8 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-400 flex items-center justify-center mx-auto">
                    <Filter className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
                      일치하는 작품이 없습니다.
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                      선택하신 성향 조합(AND/OR)이나 수치 필터 범위를 조금 넓히거나 새 작품을 수집해보세요.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFilters(INITIAL_FILTER_STATE);
                        setSearchQuery('');
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 transition-colors"
                    >
                      모든 필터 초기화
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWork(null);
                        setIsAddModalOpen(true);
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 transition-colors"
                    >
                      새 작품 수집 · 등록하기
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                  {filteredCatalog.map((work) => (
                    <ContentCard
                      key={work.id}
                      work={work}
                      onSelect={(w) => setSelectedWorkForModal(w)}
                      isBookmarked={!!savedItems[work.id]}
                      savedStatus={savedItems[work.id]?.status}
                      activePlatform={filters.platform}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'curator' && (
          <AICuratorSection
            catalog={catalog}
            prompt={curatorPrompt}
            setPrompt={setCuratorPrompt}
            result={curatorResult}
            setResult={setCuratorResult}
            onSelectWork={(w) => setSelectedWorkForModal(w)}
            onWorkCollected={handleAddWork}
            onApplyKeywordFilter={handleApplyKeywordFilter}
          />
        )}

        {activeTab === 'personality-lab' && (
          <PersonalityLabModal onApplyArchetypeFilters={handleApplyArchetype} />
        )}

        {activeTab === 'library' && (
          <MyLibraryView
            catalog={catalog}
            savedItems={savedItems}
            onSelectWork={(w) => setSelectedWorkForModal(w)}
            onSaveItem={handleSaveShelfItem}
            onRemoveItem={handleRemoveShelfItem}
            onEditWork={(w) => {
              setEditingWork(w);
              setIsAddModalOpen(true);
            }}
            onNavigateToExplore={() => setActiveTab('explore')}
          />
        )}
      </main>

      {/* Detail Modal */}
      {selectedWorkForModal && (
        <WorkDetailModal
          work={selectedWorkForModal}
          onClose={() => setSelectedWorkForModal(null)}
          savedItem={savedItems[selectedWorkForModal.id]}
          onSaveItem={handleSaveShelfItem}
          onRemoveItem={handleRemoveShelfItem}
          onFilterByTrait={handleFilterByTrait}
          onFilterByGenre={handleFilterByGenre}
          onEditWork={(w) => {
            setEditingWork(w);
            setIsAddModalOpen(true);
          }}
          onDeleteWork={handleDeleteWork}
        />
      )}

      {/* Add / Edit / Collect Work Modal */}
      <AddWorkModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingWork(null);
        }}
        onAddWork={handleAddWork}
        editingWork={editingWork}
        onUpdateWork={handleUpdateWork}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-400 py-10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded bg-stone-900 dark:bg-stone-100 flex items-center justify-center text-white dark:text-stone-900 font-bold text-xs">
              서
            </div>
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              서사서재 (StoryArchive)
            </span>
            <span aria-hidden="true">·</span>
            <span>웹소설 & 웹툰 캐릭터 성향 큐레이션 플랫폼</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-stone-500">
            <button onClick={() => setActiveTab('explore')} className="hover:text-stone-900 dark:hover:text-stone-100">
              작품 탐색
            </button>
            <button onClick={() => setActiveTab('curator')} className="hover:text-stone-900 dark:hover:text-stone-100">
              AI 취향 큐레이터
            </button>
            <button onClick={() => setActiveTab('personality-lab')} className="hover:text-stone-900 dark:hover:text-stone-100">
              성향 분석실
            </button>
            <button
              onClick={() => {
                setEditingWork(null);
                setIsAddModalOpen(true);
              }}
              className="hover:text-stone-900 dark:hover:text-stone-100"
            >
              작품 정보 수집·제보
            </button>
          </div>

          <div className="text-stone-400">
            © {new Date().getFullYear()} 서사서재. All narrative rights belong to original creators.
          </div>
        </div>
      </footer>
    </div>
  );
}
