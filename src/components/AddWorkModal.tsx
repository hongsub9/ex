import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Loader2,
  CheckCircle2,
  Search,
  Globe,
  ExternalLink,
} from 'lucide-react';
import {
  StoryContent,
  ContentType,
  GenreType,
  PlatformName,
  WorkSourceLink,
  GENRE_OPTIONS,
  TRAIT_OPTIONS,
  PLATFORM_OPTIONS,
} from '../types/content';

interface AddWorkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWork: (work: StoryContent) => void;
  editingWork?: StoryContent | null;
  onUpdateWork?: (work: StoryContent) => void;
}

export const AddWorkModal: React.FC<AddWorkModalProps> = ({
  isOpen,
  onClose,
  onAddWork,
  editingWork,
  onUpdateWork,
}) => {
  const [collectQuery, setCollectQuery] = useState('');
  const [collecting, setCollecting] = useState(false);
  const [collectSuccess, setCollectSuccess] = useState(false);

  const [title, setTitle] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [type, setType] = useState<ContentType>('novel');
  const [author, setAuthor] = useState('');
  const [illustrator, setIllustrator] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<GenreType[]>(['현대판타지']);
  const [synopsis, setSynopsis] = useState('');

  // Protagonist
  const [protagonistName, setProtagonistName] = useState('');
  const [protagonistGender, setProtagonistGender] = useState<'남' | '여' | '기타'>('남');
  const [traits, setTraits] = useState<string[]>(['먼치킨', '사이다/단호함']);
  const [traitInput, setTraitInput] = useState('');
  const [tropes, setTropes] = useState<string[]>([]);
  const [tropeInput, setTropeInput] = useState('');
  const [radar, setRadar] = useState({
    intelligence: 85,
    combatPower: 90,
    decisiveness: 90,
    empathy: 50,
    scheming: 75,
  });

  // Atmosphere
  const [ciderLevel, setCiderLevel] = useState(90);
  const [angstLevel, setAngstLevel] = useState(20);
  const [sweetness, setSweetness] = useState(15);
  const [comedyLevel, setComedyLevel] = useState(50);

  // Platform & Notes
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformName[]>(['네이버시리즈']);
  const [platformStatus, setPlatformStatus] = useState<'연재중' | '완결'>('연재중');
  const [totalEpisodes, setTotalEpisodes] = useState<string>('');
  const [platformUrl, setPlatformUrl] = useState('');
  const [curatorNotes, setCuratorNotes] = useState('');
  const [highlights, setHighlights] = useState<string[]>([]);
  const [sources, setSources] = useState<WorkSourceLink[]>([]);

  // AI Analysis state
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setErrorMsg(null);
    setAiSuccess(false);
    setCollectSuccess(false);
    setCollectQuery('');

    if (editingWork) {
      setTitle(editingWork.title);
      setOriginalTitle(editingWork.originalTitle || '');
      setType(editingWork.type);
      setAuthor(editingWork.author);
      setIllustrator(editingWork.illustrator || '');
      setCoverImage(editingWork.coverImage || '');
      setSelectedGenres(editingWork.genres.length > 0 ? editingWork.genres : ['현대판타지']);
      setSynopsis(editingWork.summary || '');
      setProtagonistName(editingWork.protagonist.name);
      setProtagonistGender(editingWork.protagonist.gender);
      setTraits(editingWork.protagonist.traits);
      setTropes(editingWork.tropes || []);
      setRadar(editingWork.protagonist.radar);
      setCiderLevel(editingWork.atmosphere.ciderLevel);
      setAngstLevel(editingWork.atmosphere.angstLevel);
      setSweetness(editingWork.atmosphere.sweetness);
      setComedyLevel(editingWork.atmosphere.comedyLevel);
      setSelectedPlatforms(
        editingWork.platforms.length > 0
          ? editingWork.platforms.map((p) => p.name)
          : ['네이버시리즈']
      );
      setPlatformStatus(editingWork.platforms[0]?.status || '연재중');
      setTotalEpisodes(
        editingWork.platforms[0]?.totalEpisodes
          ? String(editingWork.platforms[0].totalEpisodes)
          : ''
      );
      setPlatformUrl(editingWork.platforms[0]?.url || '');
      setCuratorNotes(editingWork.curatorNotes || '');
      setHighlights(editingWork.highlights || []);
      setSources(editingWork.sources || []);
    } else {
      setTitle('');
      setOriginalTitle('');
      setType('novel');
      setAuthor('');
      setIllustrator('');
      setCoverImage('');
      setSelectedGenres(['현대판타지']);
      setSynopsis('');
      setProtagonistName('');
      setProtagonistGender('남');
      setTraits(['먼치킨', '사이다/단호함']);
      setTraitInput('');
      setTropes([]);
      setTropeInput('');
      setRadar({
        intelligence: 85,
        combatPower: 90,
        decisiveness: 90,
        empathy: 50,
        scheming: 75,
      });
      setCiderLevel(90);
      setAngstLevel(20);
      setSweetness(15);
      setComedyLevel(50);
      setSelectedPlatforms(['네이버시리즈']);
      setPlatformStatus('연재중');
      setTotalEpisodes('');
      setPlatformUrl('');
      setCuratorNotes('');
      setHighlights([]);
      setSources([]);
    }
  }, [isOpen, editingWork]);

  if (!isOpen) return null;

  const toggleGenre = (genre: GenreType) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const togglePlatform = (platform: PlatformName) => {
    setSelectedPlatforms((prev) => {
      if (prev.includes(platform)) {
        return prev.length > 1 ? prev.filter((p) => p !== platform) : prev;
      }
      return [...prev, platform];
    });
  };

  const handleAddTrait = (t?: string) => {
    const val = (t ?? traitInput).trim();
    if (val && !traits.includes(val)) {
      setTraits([...traits, val]);
      if (!t) setTraitInput('');
    }
  };

  const handleRemoveTrait = (t: string) => {
    setTraits(traits.filter((item) => item !== t));
  };

  const handleAddTrope = () => {
    const val = tropeInput.trim();
    if (val && !tropes.includes(val)) {
      setTropes([...tropes, val]);
      setTropeInput('');
    }
  };

  const handleRemoveTrope = (t: string) => {
    setTropes(tropes.filter((item) => item !== t));
  };

  const handleWebCollect = async () => {
    const q = collectQuery.trim() || title.trim();
    if (!q) {
      setErrorMsg('정보를 수집할 작품 제목이나 플랫폼 URL을 입력해주세요.');
      return;
    }

    setCollecting(true);
    setErrorMsg(null);
    setCollectSuccess(false);

    try {
      const res = await fetch('/api/collect-work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '작품 정보 수집 중 오류가 발생했습니다.');
      }

      if (data.title) setTitle(data.title);
      if (data.originalTitle) setOriginalTitle(data.originalTitle);
      if (data.type && ['novel', 'webtoon', 'cross'].includes(data.type)) {
        setType(data.type);
      }
      if (data.author) setAuthor(data.author);
      if (data.illustrator) setIllustrator(data.illustrator);
      if (data.coverImage && typeof data.coverImage === 'string') {
        setCoverImage(data.coverImage);
      }
      if (data.summary) setSynopsis(data.summary);

      if (Array.isArray(data.genres)) {
        const validGenres = data.genres.filter((g: string) =>
          GENRE_OPTIONS.includes(g as GenreType)
        ) as GenreType[];
        if (validGenres.length > 0) setSelectedGenres(validGenres);
      }

      if (data.protagonistName) setProtagonistName(data.protagonistName);
      if (data.protagonistGender && ['남', '여', '기타'].includes(data.protagonistGender)) {
        setProtagonistGender(data.protagonistGender);
      }
      if (Array.isArray(data.protagonistTraits) && data.protagonistTraits.length > 0) {
        setTraits(data.protagonistTraits);
      }
      if (Array.isArray(data.tropes)) {
        setTropes(data.tropes);
      }
      if (data.radar) {
        setRadar({
          intelligence: Number(data.radar.intelligence ?? 80),
          combatPower: Number(data.radar.combatPower ?? 80),
          decisiveness: Number(data.radar.decisiveness ?? 80),
          empathy: Number(data.radar.empathy ?? 50),
          scheming: Number(data.radar.scheming ?? 75),
        });
      }
      if (data.atmosphere) {
        setCiderLevel(Number(data.atmosphere.ciderLevel ?? 80));
        setAngstLevel(Number(data.atmosphere.angstLevel ?? 20));
        setSweetness(Number(data.atmosphere.sweetness ?? 20));
        setComedyLevel(Number(data.atmosphere.comedyLevel ?? 50));
      }
      if (Array.isArray(data.platforms) && data.platforms.length > 0) {
        const platNames = data.platforms
          .map((p: { name?: string }) => p.name)
          .filter((name: string | undefined): name is PlatformName =>
            Boolean(name && PLATFORM_OPTIONS.includes(name as PlatformName))
          );
        if (platNames.length > 0) setSelectedPlatforms(platNames);
        if (data.platforms[0]?.status === '완결' || data.platforms[0]?.status === '연재중') {
          setPlatformStatus(data.platforms[0].status);
        }
        if (data.platforms[0]?.totalEpisodes) {
          setTotalEpisodes(String(data.platforms[0].totalEpisodes));
        }
        if (data.platforms[0]?.url) {
          setPlatformUrl(data.platforms[0].url);
        }
      }
      if (Array.isArray(data.highlights)) {
        setHighlights(data.highlights);
      }
      if (data.curatorNotes) {
        setCuratorNotes(data.curatorNotes);
      }
      if (Array.isArray(data.sources)) {
        setSources(data.sources);
      }

      setCollectSuccess(true);
      setTimeout(() => setCollectSuccess(false), 3500);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '정보 수집에 실패했습니다.';
      setErrorMsg(message);
    } finally {
      setCollecting(false);
    }
  };

  const handleAiAutoAnalyze = async () => {
    if (!title.trim() || !synopsis.trim()) {
      setErrorMsg('AI 자동 분석을 위해 제목과 줄거리(또는 간단한 설명)를 먼저 입력해주세요.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg(null);
    setAiSuccess(false);

    try {
      const res = await fetch('/api/analyze-work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, synopsis }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '분석 중 오류가 발생했습니다.');
      }

      if (data.genres && Array.isArray(data.genres)) {
        const validGenres = data.genres.filter((g: string) =>
          GENRE_OPTIONS.includes(g as GenreType)
        ) as GenreType[];
        if (validGenres.length > 0) setSelectedGenres(validGenres);
      }
      if (data.protagonistName) setProtagonistName(data.protagonistName);
      if (data.protagonistGender && ['남', '여', '기타'].includes(data.protagonistGender)) {
        setProtagonistGender(data.protagonistGender);
      }
      if (data.protagonistTraits && Array.isArray(data.protagonistTraits)) {
        setTraits(data.protagonistTraits);
      }
      if (data.tropes && Array.isArray(data.tropes)) {
        setTropes(data.tropes);
      }
      if (data.radar) {
        setRadar({
          intelligence: data.radar.intelligence ?? 80,
          combatPower: data.radar.combatPower ?? 80,
          decisiveness: data.radar.decisiveness ?? 80,
          empathy: data.radar.empathy ?? 50,
          scheming: data.radar.scheming ?? 70,
        });
      }
      if (data.atmosphere) {
        setCiderLevel(data.atmosphere.ciderLevel ?? 80);
        setAngstLevel(data.atmosphere.angstLevel ?? 20);
        setSweetness(data.atmosphere.sweetness ?? 20);
        setComedyLevel(data.atmosphere.comedyLevel ?? 50);
      }
      if (Array.isArray(data.highlights)) {
        setHighlights(data.highlights);
      }
      if (data.curatorNotes) {
        setCuratorNotes(data.curatorNotes);
      }

      setAiSuccess(true);
      setTimeout(() => setAiSuccess(false), 3000);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : 'AI 분석에 실패했습니다.';
      setErrorMsg(message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      setErrorMsg('제목과 작가명은 필수 항목입니다.');
      return;
    }

    const defaultCoverByGenre = (() => {
      const base = import.meta.env.BASE_URL;
      if (selectedGenres.includes('로맨스판타지') || selectedGenres.includes('로맨스')) {
        return `${base}src/assets/images/cover_matriarch_rofan_1794815233309.jpg`;
      }
      if (selectedGenres.includes('무협')) {
        return `${base}src/assets/images/cover_mount_hua_1794815231374.jpg`;
      }
      if (selectedGenres.includes('스릴러/미스터리')) {
        return `${base}src/assets/images/cover_urban_horror_1794815234414.jpg`;
      }
      if (selectedGenres.includes('학원/아카데미')) {
        return `${base}src/assets/images/cover_academy_mastermind_1794815236962.jpg`;
      }
      if (selectedGenres.includes('현대판타지')) {
        return `${base}src/assets/images/cover_shadow_hunter_1794815234734.jpg`;
      }
      return `${base}src/assets/images/cover_game_regressor_1794815236378.jpg`;
    })();

    const parsedEpisodes = totalEpisodes.trim() ? Number(totalEpisodes) : undefined;
    const finalTropes = tropes.length > 0 ? tropes : traits.slice(0, 4);

    const workPayload: StoryContent = {
      id: editingWork ? editingWork.id : `user-${Date.now()}`,
      title: title.trim(),
      originalTitle: originalTitle.trim() || undefined,
      type,
      author: author.trim(),
      illustrator: illustrator.trim() || undefined,
      coverImage: coverImage.trim() || editingWork?.coverImage || defaultCoverByGenre,
      genres: selectedGenres.length > 0 ? selectedGenres : ['현대판타지'],
      protagonist: {
        name: protagonistName.trim() || '주인공',
        gender: protagonistGender,
        traits: traits.length > 0 ? traits : ['먼치킨'],
        radar,
      },
      tropes: finalTropes,
      atmosphere: {
        ciderLevel,
        angstLevel,
        sweetness,
        comedyLevel,
        worldBuilding: editingWork?.atmosphere.worldBuilding ?? 85,
      },
      platforms: (selectedPlatforms.length > 0 ? selectedPlatforms : (['네이버시리즈'] as PlatformName[])).map(
        (name, idx) => ({
          name,
          status: platformStatus,
          totalEpisodes: parsedEpisodes && !Number.isNaN(parsedEpisodes) ? parsedEpisodes : undefined,
          url: idx === 0 ? platformUrl.trim() || undefined : undefined,
        })
      ),
      rating: editingWork?.rating ?? 9.8,
      reviewCount: editingWork?.reviewCount ?? 1,
      summary: synopsis.trim() || '등록된 줄거리가 없습니다.',
      highlights:
        highlights.length > 0
          ? highlights
          : [
              `${protagonistName || '주인공'}의 매력적인 성격 서사`,
              `사이다 지수 ${ciderLevel}%와 피폐도 ${angstLevel}%의 조화`,
            ],
      curatorNotes:
        curatorNotes.trim() ||
        `독자가 직접 수집·분석한 ${type === 'novel' ? '웹소설' : type === 'webtoon' ? '웹툰' : '미디어믹스'} 작품입니다.`,
      sources: sources.length > 0 ? sources : undefined,
      userAdded: true,
      createdAt: editingWork?.createdAt || new Date().toISOString(),
    };

    if (editingWork && onUpdateWork) {
      onUpdateWork(workPayload);
    } else {
      onAddWork(workPayload);
    }
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl my-8 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden transition-colors"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {editingWork ? '작품 정보 수정' : '작품 정보 수집 및 등록'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              웹 검색으로 실제 연재처·작가·회차·성향 정보를 자동 수집하거나 직접 편집해 등록하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Real Web Grounded Collection Box */}
          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-amber-500" />
                웹 검색으로 작품 정보 자동 수집
              </div>
              {collectSuccess && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 수집 완료! 아래 내용을 확인하세요
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={collectQuery}
                  onChange={(e) => setCollectQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleWebCollect();
                    }
                  }}
                  placeholder="작품명, 작가명, 또는 플랫폼 링크 입력 (예: 아카데미의 천재 칼잡이, 노벨피아 ...)"
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="button"
                onClick={handleWebCollect}
                disabled={collecting}
                className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors shrink-0 flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {collecting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    수집 중...
                  </>
                ) : (
                  <>
                    <Globe className="w-3.5 h-3.5" />
                    정보 자동 수집
                  </>
                )}
              </button>
            </div>
            {sources.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-stone-500">
                <span>참고 출처:</span>
                {sources.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400 hover:underline truncate max-w-[180px]"
                  >
                    <span className="truncate">{s.title}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* AI Auto-tagging prompt assist box */}
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                줄거리 기반 성향·지수 자동 분석
              </div>
              <div className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                직접 입력한 제목과 줄거리를 바탕으로 주인공 5대 지표와 피폐·사이다 수치를 채워줍니다.
              </div>
            </div>
            <button
              type="button"
              onClick={handleAiAutoAnalyze}
              disabled={analyzing}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs transition-colors shrink-0 flex items-center gap-1.5 disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  분석 중...
                </>
              ) : aiSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-900" />
                  자동 입력 완료!
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  AI로 지표 분석
                </>
              )}
            </button>
          </div>

          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              01. 기본 정보
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  작품 제목 *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 전지적 독자 시점"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-stone-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  포맷 형식
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ContentType)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none"
                >
                  <option value="novel">웹소설</option>
                  <option value="webtoon">웹툰/만화</option>
                  <option value="cross">노블코믹스 (소설+웹툰)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  작가명 *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="예: 싱숑"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  그림/작화 (웹툰인 경우)
                </label>
                <input
                  type="text"
                  value={illustrator}
                  onChange={(e) => setIllustrator(e.target.value)}
                  placeholder="예: 슬리피-C"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  표지 이미지 URL (선택)
                </label>
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="수집 시 공식 표지 자동 적용 (미입력 시 장르 일러스트)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  영문명 / 부제 (선택)
                </label>
                <input
                  type="text"
                  value={originalTitle}
                  onChange={(e) => setOriginalTitle(e.target.value)}
                  placeholder="예: Omniscient Reader"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>
            </div>

            {/* Genre Select */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                장르 선택 (다중 선택 가능)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {GENRE_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                      selectedGenres.includes(g)
                        ? 'bg-amber-500 text-stone-950 font-semibold border-amber-500'
                        : 'bg-stone-50 dark:bg-stone-850 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Synopsis */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                줄거리 / 설명 *
              </label>
              <textarea
                rows={3}
                required
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="작품의 핵심 시놉시스나 주인공의 행동 방식을 입력해주세요."
                className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Protagonist & Character Analysis */}
          <div className="space-y-4 pt-3 border-t border-stone-200 dark:border-stone-800">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              02. 주인공 성향 및 성격 분석
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  주인공 이름
                </label>
                <input
                  type="text"
                  value={protagonistName}
                  onChange={(e) => setProtagonistName(e.target.value)}
                  placeholder="예: 김독자"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-sm text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  주인공 성별
                </label>
                <div className="flex gap-2">
                  {(['남', '여', '기타'] as const).map((gender) => (
                    <button
                      key={gender}
                      type="button"
                      onClick={() => setProtagonistGender(gender)}
                      className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        protagonistGender === gender
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                          : 'bg-stone-50 dark:bg-stone-850 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {gender}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Protagonist Traits Chips */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                주인공 성향 태그 (클릭하여 추가 또는 직접 입력)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {TRAIT_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleAddTrait(t)}
                    className="px-2 py-0.5 text-xs rounded bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700"
                  >
                    + {t}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={traitInput}
                  onChange={(e) => setTraitInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTrait();
                    }
                  }}
                  placeholder="성향 직접 입력 후 엔터 (예: 냉철한, 쾌남)"
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-stone-900 dark:text-stone-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddTrait()}
                  className="px-3 py-1.5 text-xs font-medium bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 rounded-lg hover:bg-stone-300"
                >
                  추가
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-2">
                {traits.map((trait) => (
                  <span
                    key={trait}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-md"
                  >
                    {trait}
                    <button
                      type="button"
                      onClick={() => handleRemoveTrait(trait)}
                      className="hover:text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Tropes Input */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                주요 클리셰 · 키워드 (예: 회귀, 시스템, 아카데미, 성좌물)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tropeInput}
                  onChange={(e) => setTropeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTrope();
                    }
                  }}
                  placeholder="클리셰 입력 후 엔터"
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-stone-900 dark:text-stone-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTrope}
                  className="px-3 py-1.5 text-xs font-medium bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 rounded-lg hover:bg-stone-300"
                >
                  추가
                </button>
              </div>
              {tropes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {tropes.map((tr) => (
                    <span
                      key={tr}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded border border-stone-200 dark:border-stone-700"
                    >
                      #{tr}
                      <button
                        type="button"
                        onClick={() => handleRemoveTrope(tr)}
                        className="hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 5-axis Radar Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              {(
                [
                  { key: 'intelligence', label: '지능/지략' },
                  { key: 'combatPower', label: '무력/전투력' },
                  { key: 'decisiveness', label: '결단력/단호함' },
                  { key: 'empathy', label: '공감/다정함' },
                  { key: 'scheming', label: '계략/처세술' },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <div className="flex justify-between mb-1 text-stone-700 dark:text-stone-300">
                    <span>
                      {item.label} ({radar[item.key]}%)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={radar[item.key]}
                    onChange={(e) =>
                      setRadar({ ...radar, [item.key]: Number(e.target.value) })
                    }
                    className="w-full accent-amber-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Atmosphere Indices */}
          <div className="space-y-4 pt-3 border-t border-stone-200 dark:border-stone-800">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              03. 서사 분위기 · 사이다 · 피폐도 지수
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between mb-1 text-stone-700 dark:text-stone-300 font-medium">
                  <span>사이다 지수 (시원하고 빠른 해결)</span>
                  <span className="font-mono text-amber-600 font-bold">{ciderLevel}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={ciderLevel}
                  onChange={(e) => setCiderLevel(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-stone-700 dark:text-stone-300 font-medium">
                  <span>피폐도 / 고구마 지수 (낮을수록 편안)</span>
                  <span className="font-mono text-stone-800 dark:text-stone-200 font-bold">{angstLevel}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={angstLevel}
                  onChange={(e) => setAngstLevel(Number(e.target.value))}
                  className="w-full accent-stone-700"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-stone-700 dark:text-stone-300 font-medium">
                  <span>로맨스 농도</span>
                  <span className="font-mono text-rose-600 font-bold">{sweetness}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sweetness}
                  onChange={(e) => setSweetness(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-stone-700 dark:text-stone-300 font-medium">
                  <span>개그 / 유쾌함</span>
                  <span className="font-mono text-emerald-600 font-bold">{comedyLevel}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={comedyLevel}
                  onChange={(e) => setComedyLevel(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Platform & Link */}
          <div className="space-y-4 pt-3 border-t border-stone-200 dark:border-stone-800">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              04. 서비스 플랫폼 정보
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  연재 플랫폼 선택 (다중 선택 가능)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORM_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                        selectedPlatforms.includes(p)
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold border-stone-900 dark:border-stone-100'
                          : 'bg-stone-50 dark:bg-stone-850 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    연재 상태
                  </label>
                  <select
                    value={platformStatus}
                    onChange={(e) => setPlatformStatus(e.target.value as '연재중' | '완결')}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                  >
                    <option value="연재중">연재중</option>
                    <option value="완결">완결</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    총 회차 (선택)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={totalEpisodes}
                    onChange={(e) => setTotalEpisodes(e.target.value)}
                    placeholder="예: 250"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    작품 링크 (선택)
                  </label>
                  <input
                    type="url"
                    value={platformUrl}
                    onChange={(e) => setPlatformUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  큐레이터 한줄평 (선택)
                </label>
                <input
                  type="text"
                  value={curatorNotes}
                  onChange={(e) => setCuratorNotes(e.target.value)}
                  placeholder="이 작품의 매력을 한 줄로 요약해보세요."
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 text-xs text-stone-900 dark:text-stone-100 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors shadow-sm"
            >
              {editingWork ? '수정 내용 저장하기' : '서사 아카이브에 등록하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
