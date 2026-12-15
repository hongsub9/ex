import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  ArrowRight,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import {
  StoryContent,
  GenreType,
  PlatformName,
  GENRE_OPTIONS,
  PLATFORM_OPTIONS,
} from '../types/content';

export interface RecommendationResult {
  id?: string | null;
  title: string;
  type: string;
  platforms?: string[];
  matchScore: number;
  whyFit: string;
  protagonistFit: string;
  angstWarning: string;
}

export interface CuratorResponse {
  summary: string;
  tasteKeywords: string[];
  recommendations: RecommendationResult[];
  curatorTip: string;
}

interface AICuratorSectionProps {
  catalog: StoryContent[];
  prompt: string;
  setPrompt: React.Dispatch<React.SetStateAction<string>>;
  result: CuratorResponse | null;
  setResult: React.Dispatch<React.SetStateAction<CuratorResponse | null>>;
  onSelectWork: (work: StoryContent) => void;
  onWorkCollected: (work: StoryContent) => void;
  onApplyKeywordFilter: (keyword: string) => void;
}

function getDefaultCoverForGenres(genres: GenreType[]): string {
  const base = import.meta.env.BASE_URL;
  if (genres.includes('로맨스판타지') || genres.includes('로맨스')) {
    return `${base}src/assets/images/cover_matriarch_rofan_1794815233309.jpg`;
  }
  if (genres.includes('무협')) {
    return `${base}src/assets/images/cover_mount_hua_1794815231374.jpg`;
  }
  if (genres.includes('스릴러/미스터리')) {
    return `${base}src/assets/images/cover_urban_horror_1794815234414.jpg`;
  }
  if (genres.includes('학원/아카데미')) {
    return `${base}src/assets/images/cover_academy_mastermind_1794815236962.jpg`;
  }
  if (genres.includes('현대판타지')) {
    return `${base}src/assets/images/cover_shadow_hunter_1794815234734.jpg`;
  }
  return `${base}src/assets/images/cover_game_regressor_1794815236378.jpg`;
}

export const AICuratorSection: React.FC<AICuratorSectionProps> = ({
  catalog,
  prompt,
  setPrompt,
  result,
  setResult,
  onSelectWork,
  onWorkCollected,
  onApplyKeywordFilter,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collectingIndex, setCollectingIndex] = useState<number | null>(null);

  const samplePrompts = [
    '압도적 먼치킨과 빠른 전개의 사이다 무협·헌터물',
    '아카데미에서 정체를 숨기고 판을 굴리는 착각계 흑막',
    '공포 괴담 룰 속에서 침착하게 두뇌 싸움하는 생존물',
    '고구마 없이 시원하게 성장하고 동료와 연대하는 판타지',
  ];

  const handleCurate = async (customPrompt?: string) => {
    const textToSubmit = customPrompt || prompt;
    if (!textToSubmit.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const catalogSummary = catalog.map((w) => ({
        id: w.id,
        title: w.title,
        type: w.type,
        genres: w.genres,
        platforms: w.platforms.map((p) => p.name),
        protagonist: {
          name: w.protagonist.name,
          traits: w.protagonist.traits,
          radar: w.protagonist.radar,
        },
        atmosphere: w.atmosphere,
        summary: w.summary,
      }));

      const res = await fetch('/api/ai-curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: textToSubmit,
          currentCatalog: catalogSummary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '큐레이션 분석 중 오류가 발생했습니다.');
      }

      setResult(data);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '큐레이션을 가져오지 못했습니다.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const findMatchedWork = (rec: RecommendationResult): StoryContent | undefined => {
    if (rec.id) {
      const byId = catalog.find((w) => w.id === rec.id);
      if (byId) return byId;
    }
    const normalizedRec = rec.title.replace(/\s+/g, '').toLowerCase();
    return catalog.find((w) => {
      const normalizedTitle = w.title.replace(/\s+/g, '').toLowerCase();
      return (
        normalizedTitle === normalizedRec ||
        normalizedTitle.includes(normalizedRec) ||
        normalizedRec.includes(normalizedTitle)
      );
    });
  };

  const handleCollectExternalWork = async (rec: RecommendationResult, idx: number) => {
    setCollectingIndex(idx);
    setError(null);
    try {
      const query = `${rec.title} ${rec.platforms?.[0] || ''} 웹소설 웹툰`.trim();
      const res = await fetch('/api/collect-work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '작품 정보 수집 중 오류가 발생했습니다.');
      }

      const validGenres = Array.isArray(data.genres)
        ? (data.genres.filter((g: string) =>
            GENRE_OPTIONS.includes(g as GenreType)
          ) as GenreType[])
        : [];
      const finalGenres: GenreType[] =
        validGenres.length > 0 ? validGenres : ['현대판타지'];

      const rawPlatforms = Array.isArray(data.platforms) ? data.platforms : [];
      const validPlatforms = rawPlatforms
        .filter((p: { name?: string }) =>
          p?.name && PLATFORM_OPTIONS.includes(p.name as PlatformName)
        )
        .map((p: { name: PlatformName; status?: string; totalEpisodes?: number; url?: string }) => ({
          name: p.name,
          status: p.status === '완결' ? ('완결' as const) : ('연재중' as const),
          totalEpisodes: typeof p.totalEpisodes === 'number' ? p.totalEpisodes : undefined,
          url: p.url || undefined,
        }));

      const fallbackPlatformName =
        rec.platforms?.find((p) => PLATFORM_OPTIONS.includes(p as PlatformName)) as
          | PlatformName
          | undefined;

      const newWork: StoryContent = {
        id: `user-${Date.now()}`,
        title: data.title || rec.title,
        originalTitle: data.originalTitle || undefined,
        type:
          data.type && ['novel', 'webtoon', 'cross'].includes(data.type)
            ? data.type
            : rec.type?.includes('웹툰')
            ? 'webtoon'
            : 'novel',
        author: data.author || '작가 정보 수집중',
        illustrator: data.illustrator || undefined,
        coverImage:
          typeof data.coverImage === 'string' && data.coverImage.trim()
            ? data.coverImage.trim()
            : getDefaultCoverForGenres(finalGenres),
        genres: finalGenres,
        protagonist: {
          name: data.protagonistName || '주인공',
          gender:
            data.protagonistGender && ['남', '여', '기타'].includes(data.protagonistGender)
              ? data.protagonistGender
              : '남',
          traits:
            Array.isArray(data.protagonistTraits) && data.protagonistTraits.length > 0
              ? data.protagonistTraits
              : ['먼치킨'],
          radar: {
            intelligence: Number(data.radar?.intelligence ?? 85),
            combatPower: Number(data.radar?.combatPower ?? 85),
            decisiveness: Number(data.radar?.decisiveness ?? 85),
            empathy: Number(data.radar?.empathy ?? 50),
            scheming: Number(data.radar?.scheming ?? 75),
          },
        },
        tropes: Array.isArray(data.tropes) && data.tropes.length > 0 ? data.tropes : ['추천작'],
        atmosphere: {
          sweetness: Number(data.atmosphere?.sweetness ?? 20),
          ciderLevel: Number(data.atmosphere?.ciderLevel ?? 85),
          angstLevel: Number(data.atmosphere?.angstLevel ?? 25),
          comedyLevel: Number(data.atmosphere?.comedyLevel ?? 50),
          worldBuilding: Number(data.atmosphere?.worldBuilding ?? 85),
        },
        platforms:
          validPlatforms.length > 0
            ? validPlatforms
            : [{ name: fallbackPlatformName || '네이버시리즈', status: '연재중' }],
        rating: 9.7,
        reviewCount: 1,
        summary: data.summary || rec.whyFit,
        highlights:
          Array.isArray(data.highlights) && data.highlights.length > 0
            ? data.highlights
            : [rec.protagonistFit, rec.angstWarning],
        curatorNotes: data.curatorNotes || rec.whyFit,
        sources: Array.isArray(data.sources) ? data.sources : undefined,
        userAdded: true,
        createdAt: new Date().toISOString(),
      };

      onWorkCollected(newWork);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '작품 정보 수집에 실패했습니다.';
      setError(message);
    } finally {
      setCollectingIndex(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI 서사 성향 큐레이터</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
          AI 맞춤 취향 큐레이션
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xl mx-auto">
          "원하는 주인공의 성격, 전개 속도, 꺼리는 요소(피폐·고구마)를 자연어로 말씀해주세요."
        </p>
      </div>

      {/* Input Box */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && prompt.trim() && !loading) {
                e.preventDefault();
                handleCurate();
              }
            }}
            rows={3}
            placeholder="예: 주인공이 감정에 휘둘리지 않고 냉철하게 판을 짜는 현대판타지나 무협 추천해줘. 고구마 없이 전개가 시원하고 복선 회수가 깔끔한 작품이면 좋겠어."
            className="w-full p-4 pb-14 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors resize-none"
          />
          <button
            type="button"
            onClick={() => handleCurate()}
            disabled={loading || !prompt.trim()}
            className="absolute right-3 bottom-3 flex items-center gap-1.5 px-4 py-2 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold rounded-lg hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>분석 중...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>취향 분석하기</span>
              </>
            )}
          </button>
        </div>

        {/* Quick prompt suggestions */}
        <div className="space-y-1.5">
          <div className="text-xs text-stone-400 font-medium">예시 질문으로 바로 분석하기:</div>
          <div className="flex flex-wrap gap-2">
            {samplePrompts.map((sp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPrompt(sp);
                  handleCurate(sp);
                }}
                className="text-xs px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors text-left"
              >
                {sp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-start gap-3 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold mb-0.5">큐레이션 처리 안내</div>
            <div>{error}</div>
          </div>
        </div>
      )}

      {/* AI Analysis Result */}
      {result && (
        <div className="space-y-6 pt-2 animate-fadeIn">
          {/* Summary Box */}
          <div className="p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
            <div className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              독자 취향 프로파일 분석
            </div>
            <p className="text-sm font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
              {result.summary}
            </p>
            {result.tasteKeywords && result.tasteKeywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-stone-600 dark:text-stone-300">
                <span className="font-semibold text-stone-700 dark:text-stone-200">
                  추출된 취향 키워드 (클릭하여 탐색):
                </span>
                {result.tasteKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onApplyKeywordFilter(kw)}
                    className="px-2 py-0.5 rounded bg-white/80 dark:bg-stone-900/80 border border-amber-300/70 dark:border-amber-700/70 text-amber-900 dark:text-amber-300 hover:bg-amber-500 hover:text-stone-950 transition-colors font-medium"
                  >
                    #{kw}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Recommendations List */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              맞춤 추천 작품 ({result.recommendations.length}선)
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {result.recommendations.map((rec, i) => {
                const matchedWork = findMatchedWork(rec);
                const isCollectingThis = collectingIndex === i;

                return (
                  <div
                    key={i}
                    className="p-5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-600 transition-colors shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                          <span>{rec.type || '웹소설/웹툰'}</span>
                          {(rec.platforms && rec.platforms.length > 0) || matchedWork ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-stone-800 dark:text-stone-200">
                                {rec.platforms && rec.platforms.length > 0
                                  ? rec.platforms.join(' · ')
                                  : matchedWork?.platforms.map((p) => p.name).join(' · ')}
                              </span>
                            </>
                          ) : null}
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-600 dark:text-amber-400 font-bold font-mono">
                            취향 매칭도 {rec.matchScore}%
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                          {rec.title}
                        </h4>
                      </div>

                      {matchedWork ? (
                        <button
                          type="button"
                          onClick={() => onSelectWork(matchedWork)}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>상세 정보</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={collectingIndex !== null}
                          onClick={() => handleCollectExternalWork(rec, i)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          {isCollectingThis ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>정보 수집 중...</span>
                            </>
                          ) : (
                            <>
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>아카이브에 수집 & 등록</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Why this fits */}
                    <div className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed bg-stone-50 dark:bg-stone-850 p-3 rounded-lg border border-stone-100 dark:border-stone-800">
                      <div className="font-semibold text-stone-900 dark:text-stone-100 mb-1">
                        취향 적합도 분석:
                      </div>
                      <p>{rec.whyFit}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 dark:text-stone-400">
                      <div>
                        <span className="font-medium text-stone-700 dark:text-stone-300">주인공 성향 매력: </span>
                        {rec.protagonistFit}
                      </div>
                      <div>
                        <span className="font-medium text-stone-700 dark:text-stone-300">피폐/고구마 안심 가이드: </span>
                        {rec.angstWarning}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Curator Tip */}
          {result.curatorTip && (
            <div className="p-4 rounded-xl bg-stone-100 dark:bg-stone-850 text-xs text-stone-600 dark:text-stone-300 space-y-1">
              <span className="font-bold text-stone-800 dark:text-stone-200">
                수석 큐레이터의 다음 탐색 팁:
              </span>
              <p>{result.curatorTip}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
