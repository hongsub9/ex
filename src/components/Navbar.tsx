import React from 'react';
import { Bookmark, Plus, Sparkles, Moon, Sun, BookOpen } from 'lucide-react';

interface NavbarProps {
  activeTab: 'explore' | 'curator' | 'personality-lab' | 'library';
  setActiveTab: (tab: 'explore' | 'curator' | 'personality-lab' | 'library') => void;
  onOpenAddModal: () => void;
  savedCount: number;
  isDark: boolean;
  toggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  savedCount,
  isDark,
  toggleDark,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-950/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-stone-900 dark:bg-stone-100 flex items-center justify-center text-white dark:text-stone-900 shadow-sm transition-transform group-hover:scale-105">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap">
              서사서재
            </span>
          </button>
        </div>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-400">
          <button
            onClick={() => setActiveTab('explore')}
            className={`whitespace-nowrap transition-colors hover:text-stone-900 dark:hover:text-stone-100 ${
              activeTab === 'explore'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100 py-1'
                : 'py-1'
            }`}
          >
            작품 탐색
          </button>
          <button
            onClick={() => setActiveTab('curator')}
            className={`flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-stone-900 dark:hover:text-stone-100 ${
              activeTab === 'curator'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100 py-1'
                : 'py-1'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>AI 맞춤 큐레이터</span>
          </button>
          <button
            onClick={() => setActiveTab('personality-lab')}
            className={`whitespace-nowrap transition-colors hover:text-stone-900 dark:hover:text-stone-100 ${
              activeTab === 'personality-lab'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100 py-1'
                : 'py-1'
            }`}
          >
            주인공 성향 분석실
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-stone-900 dark:hover:text-stone-100 ${
              activeTab === 'library'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100 py-1'
                : 'py-1'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>내 서재</span>
            {savedCount > 0 && (
              <span className="text-xs px-1.5 py-0.2 bg-stone-100 dark:bg-stone-800 rounded text-stone-700 dark:text-stone-300 font-mono">
                {savedCount}
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: 1 Primary action + Theme toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={toggleDark}
            aria-label="테마 전환"
            className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors whitespace-nowrap shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>작품 등록</span>
          </button>
        </div>
      </div>

      {/* Mobile nav subbar */}
      <div className="md:hidden flex items-center justify-around border-t border-stone-200 dark:border-stone-800 px-3 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-900">
        <button
          onClick={() => setActiveTab('explore')}
          className={`py-1 ${activeTab === 'explore' ? 'text-stone-900 dark:text-stone-100 font-bold' : ''}`}
        >
          작품 탐색
        </button>
        <button
          onClick={() => setActiveTab('curator')}
          className={`flex items-center gap-1 py-1 ${activeTab === 'curator' ? 'text-stone-900 dark:text-stone-100 font-bold' : ''}`}
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          AI 큐레이터
        </button>
        <button
          onClick={() => setActiveTab('personality-lab')}
          className={`py-1 ${activeTab === 'personality-lab' ? 'text-stone-900 dark:text-stone-100 font-bold' : ''}`}
        >
          성향 분석실
        </button>
        <button
          onClick={() => setActiveTab('library')}
          className={`flex items-center gap-1 py-1 ${activeTab === 'library' ? 'text-stone-900 dark:text-stone-100 font-bold' : ''}`}
        >
          <Bookmark className="w-3 h-3" />
          내 서재 {savedCount > 0 ? `(${savedCount})` : ''}
        </button>
      </div>
    </header>
  );
};
