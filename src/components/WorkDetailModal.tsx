import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  ExternalLink,
  Zap,
  ShieldAlert,
  Heart,
  Smile,
  Sparkles,
  Check,
  Pencil,
  Trash2,
  Globe,
  MessageSquare,
} from 'lucide-react';
import {
  StoryContent,
  BookshelfStatus,
  UserLibraryItem,
  GenreType,
  PlatformInfo,
  PlatformName,
} from '../types/content';

interface WorkDetailModalProps {
  work: StoryContent | null;
  onClose: () => void;
  savedItem?: UserLibraryItem;
  onSaveItem: (item: UserLibraryItem) => void;
  onRemoveItem: (contentId: string) => void;
  onFilterByTrait?: (trait: string) => void;
  onFilterByGenre?: (genre: GenreType) => void;
  onEditWork?: (work: StoryContent) => void;
  onDeleteWork?: (workId: string) => void;
}

function buildPlatformSearchUrl(platform: PlatformInfo, title: string): string {
  if (platform.url && platform.url.trim()) {
    return platform.url.trim();
  }
  const encoded = encodeURIComponent(title);
  const urlMap: Record<PlatformName, string> = {
    카카오페이지: `https://page.kakao.com/search/result?keyword=${encoded}`,
    네이버시리즈: `https://series.naver.com/search/search.series?t=all&q=${encoded}`,
    노벨피아: `https://novelpia.com/search/all/${encoded}`,
    네이버웹툰: `https://comic.naver.com/search?keyword=${encoded}`,
    문피아: `https://novel.munpia.com/search/${encoded}`,
    리디: `https://ridibooks.com/search?q=${encoded}`,
  };
  return urlMap[platform.name] || `https://www.google.com/search?q=${encodeURIComponent(`${title} ${platform.name}`)}`;
}

export const WorkDetailModal: React.FC<WorkDetailModalProps> = ({
  work,
  onClose,
  savedItem,
  onSaveItem,
  onRemoveItem,
  onFilterByTrait,
  onFilterByGenre,
  onEditWork,
  onDeleteWork,
}) => {
  const [shelfStatus, setShelfStatus] = useState<BookshelfStatus>(
    savedItem?.status || 'wishlist'
  );
  const [userMemo, setUserMemo] = useState(savedItem?.userMemo || '');
  const [userRating, setUserRating] = useState<number>(savedItem?.userRating || 0);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setShelfStatus(savedItem?.status || 'wishlist');
    setUserMemo(savedItem?.userMemo || '');
    setUserRating(savedItem?.userRating || 0);
    setShowSavedFeedback(false);
    setConfirmDelete(false);
    setImgError(false);
  }, [work?.id, savedItem?.status, savedItem?.userMemo, savedItem?.userRating]);

  if (!work) return null;

  const triggerSavedFeedback = () => {
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2000);
  };

  const handleSaveShelf = (status: BookshelfStatus) => {
    setShelfStatus(status);
    onSaveItem({
      contentId: work.id,
      status,
      userRating: userRating > 0 ? userRating : undefined,
      userMemo: userMemo.trim() || undefined,
      addedAt: savedItem?.addedAt || new Date().toISOString(),
    });
    triggerSavedFeedback();
  };

  const handleSaveMemoAndRating = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveStatus = savedItem?.status || shelfStatus;
    setShelfStatus(effectiveStatus);
    onSaveItem({
      contentId: work.id,
      status: effectiveStatus,
      userRating: userRating > 0 ? userRating : undefined,
      userMemo: userMemo.trim() || undefined,
      addedAt: savedItem?.addedAt || new Date().toISOString(),
    });
    triggerSavedFeedback();
  };

  // SVG Radar Chart Math
  const radar = work.protagonist.radar;
  const metrics = [
    { label: '지능', val: radar.intelligence, angle: 0 },
    { label: '무력', val: radar.combatPower, angle: 72 },
    { label: '결단력', val: radar.decisiveness, angle: 144 },
    { label: '공감력', val: radar.empathy, angle: 216 },
    { label: '계략', val: radar.scheming, angle: 288 },
  ];

  const size = 200;
  const center = size / 2;
  const radius = 68;

  const getCoordinates = (value: number, angleDeg: number) => {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angleRad),
      y: center + r * Math.sin(angleRad),
    };
  };

  const radarPolygonPoints = metrics
    .map((m) => {
      const coord = getCoordinates(m.val, m.angle);
      return `${coord.x},${coord.y}`;
    })
    .join(' ');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl my-8 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden transition-colors"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="max-h-[90vh] overflow-y-auto">
          {/* Top Banner / Cover Split */}
          <div className="relative p-6 sm:p-8 bg-stone-50 dark:bg-stone-850 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row gap-6">
            <div className="w-32 sm:w-40 aspect-[3/4] shrink-0 rounded-xl overflow-hidden shadow-md bg-stone-200 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center">
              {work.coverImage && !imgError ? (
                <img
                  src={work.coverImage}
                  alt={work.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="p-4 text-center text-xs font-bold text-stone-600 dark:text-stone-300">
                  {work.title}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3 pr-8">
              {/* Unboxed Metadata with clickable genres */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                <span className="font-semibold text-stone-900 dark:text-stone-100">
                  {work.type === 'novel' ? '웹소설' : work.type === 'webtoon' ? '웹툰' : '소설·웹툰 미디어믹스'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex flex-wrap items-center gap-1">
                  {work.genres.map((g, idx) => (
                    <React.Fragment key={g}>
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      {onFilterByGenre ? (
                        <button
                          type="button"
                          onClick={() => {
                            onFilterByGenre(g);
                            onClose();
                          }}
                          className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2"
                        >
                          {g}
                        </button>
                      ) : (
                        <span>{g}</span>
                      )}
                    </React.Fragment>
                  ))}
                </span>
                <span aria-hidden="true">·</span>
                <span>작가: {work.author}</span>
                {work.illustrator && <span>(그림: {work.illustrator})</span>}
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                {work.title}
              </h2>

              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <span className="text-stone-400 dark:text-stone-500 font-normal">연재처:</span>
                <span>
                  {work.platforms
                    .map((p) => `${p.name} (${p.status}${p.totalEpisodes ? ` · ${p.totalEpisodes}화` : ''})`)
                    .join(' · ')}
                </span>
              </div>

              {work.originalTitle && (
                <div className="text-xs text-stone-400 font-mono">
                  {work.originalTitle}
                </div>
              )}

              {/* Rating & Reviews */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-center gap-1 text-amber-500 font-bold text-lg font-mono">
                  <Star className="w-5 h-5 fill-current" />
                  <span>{work.rating.toFixed(1)}</span>
                </div>
                <span className="text-xs text-stone-400">
                  누적 리뷰 {work.reviewCount.toLocaleString()}건
                </span>

                {work.userAdded && (onEditWork || onDeleteWork) && (
                  <div className="flex items-center gap-2 ml-auto">
                    {onEditWork && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditWork(work);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:border-stone-400 transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>정보 수정</span>
                      </button>
                    )}
                    {onDeleteWork && (
                      confirmDelete ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWork(work.id);
                              onClose();
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                          >
                            삭제 확인
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="px-2 py-1 text-xs text-stone-500 hover:text-stone-800"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>삭제</span>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              {/* Bookshelf status selector */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">내 서재:</span>
                <div className="flex items-center gap-1 p-1 bg-white dark:bg-stone-800 rounded-lg border border-stone-200 dark:border-stone-700">
                  <button
                    type="button"
                    onClick={() => handleSaveShelf('wishlist')}
                    className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                      savedItem?.status === 'wishlist'
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    읽고 싶음
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveShelf('reading')}
                    className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                      savedItem?.status === 'reading'
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    읽는 중
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveShelf('life')}
                    className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                      savedItem?.status === 'life'
                        ? 'bg-amber-500 text-stone-950 font-bold'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    인생작 ★
                  </button>
                </div>
                {savedItem && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(work.id)}
                    className="text-xs text-stone-400 hover:text-rose-500 transition-colors ml-1"
                  >
                    서재에서 삭제
                  </button>
                )}
                {showSavedFeedback && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> 저장됨
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Modal Content Sections */}
          <div className="p-6 sm:p-8 space-y-8">
            {/* Section 1: Protagonist Profile & Radar Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-5 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800">
              <div className="space-y-3">
                <div className="text-xs uppercase font-semibold text-amber-600 dark:text-amber-400 tracking-wider">
                  Protagonist Personality Radar
                </div>
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  주인공: {work.protagonist.name} ({work.protagonist.gender})
                </h3>
                <div className="space-y-2 text-xs text-stone-600 dark:text-stone-300">
                  <div>
                    <span className="font-semibold text-stone-700 dark:text-stone-200">성향 키워드: </span>
                    <span className="inline-flex flex-wrap gap-1.5 align-middle">
                      {work.protagonist.traits.map((trait, idx) => (
                        <React.Fragment key={trait}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          {onFilterByTrait ? (
                            <button
                              type="button"
                              onClick={() => {
                                onFilterByTrait(trait);
                                onClose();
                              }}
                              className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2"
                              title="이 성향으로 작품 탐색"
                            >
                              {trait}
                            </button>
                          ) : (
                            <span>{trait}</span>
                          )}
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-700 dark:text-stone-200">주요 클리셰: </span>
                    {work.tropes.join(' · ')}
                  </div>
                </div>

                {/* 5-Axis Trait meters */}
                <div className="space-y-1.5 pt-2 text-xs">
                  {[
                    { label: '지능 / 지략', value: radar.intelligence, barColor: 'bg-stone-900 dark:bg-stone-100' },
                    { label: '무력 / 전투력', value: radar.combatPower, barColor: 'bg-amber-500' },
                    { label: '단호함 / 결단력', value: radar.decisiveness, barColor: 'bg-emerald-500' },
                    { label: '공감 / 다정함', value: radar.empathy, barColor: 'bg-sky-500' },
                    { label: '계략 / 처세술', value: radar.scheming, barColor: 'bg-violet-500' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-stone-600 dark:text-stone-400">
                        <span>{item.label}</span>
                        <span className="font-mono">{item.value}%</span>
                      </div>
                      <div className="w-full bg-stone-200 dark:bg-stone-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`${item.barColor} h-full rounded-full`}
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5-axis Radar SVG */}
              <div className="flex flex-col items-center justify-center">
                <svg width={size} height={size} className="overflow-visible">
                  {[0.25, 0.5, 0.75, 1].map((scale, i) => {
                    const r = radius * scale;
                    const ringPoints = metrics
                      .map((m) => {
                        const angleRad = ((m.angle - 90) * Math.PI) / 180;
                        return `${center + r * Math.cos(angleRad)},${center + r * Math.sin(angleRad)}`;
                      })
                      .join(' ');
                    return (
                      <polygon
                        key={i}
                        points={ringPoints}
                        fill="none"
                        stroke="currentColor"
                        className="text-stone-200 dark:text-stone-700"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {metrics.map((m, i) => {
                    const coord = getCoordinates(100, m.angle);
                    return (
                      <line
                        key={i}
                        x1={center}
                        y1={center}
                        x2={coord.x}
                        y2={coord.y}
                        stroke="currentColor"
                        className="text-stone-200 dark:text-stone-700"
                        strokeWidth="1"
                      />
                    );
                  })}

                  <polygon
                    points={radarPolygonPoints}
                    fill="rgba(245, 158, 11, 0.35)"
                    stroke="#f59e0b"
                    strokeWidth="2"
                  />

                  {metrics.map((m, i) => {
                    const labelCoord = getCoordinates(125, m.angle);
                    return (
                      <text
                        key={i}
                        x={labelCoord.x}
                        y={labelCoord.y}
                        fontSize="11"
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-stone-600 dark:fill-stone-300 font-medium"
                      >
                        {m.label}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Section 2: Atmosphere & Tension Breakdown */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                작품 분위기 및 서사 강도 지표
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/50">
                  <div className="text-xs text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> 사이다 지수
                  </div>
                  <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                    {work.atmosphere.ciderLevel}%
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                    {work.atmosphere.ciderLevel >= 90
                      ? '고구마 없는 쾌도난마 전개'
                      : '차분한 빌드업 후 사이다'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <div className="text-xs text-stone-700 dark:text-stone-300 font-medium flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> 피폐/위기감
                  </div>
                  <div className="text-2xl font-bold font-mono text-stone-800 dark:text-stone-200 mt-1">
                    {work.atmosphere.angstLevel}%
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                    {work.atmosphere.angstLevel <= 25
                      ? '순한맛 / 안심 힐링 가능'
                      : work.atmosphere.angstLevel <= 50
                      ? '적당한 긴장감과 시련'
                      : '피폐/하드모드 생존 주의'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-800/50">
                  <div className="text-xs text-rose-800 dark:text-rose-300 font-medium flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" /> 로맨스 농도
                  </div>
                  <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">
                    {work.atmosphere.sweetness}%
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                    {work.atmosphere.sweetness >= 70 ? '로맨스 서사 중심' : '사건·성장 중심 / 로맨스 낮음'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                  <div className="text-xs text-stone-700 dark:text-stone-300 font-medium flex items-center gap-1">
                    <Smile className="w-3.5 h-3.5" /> 개그/유쾌함
                  </div>
                  <div className="text-2xl font-bold font-mono text-stone-800 dark:text-stone-200 mt-1">
                    {work.atmosphere.comedyLevel}%
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                    {work.atmosphere.comedyLevel >= 70 ? '웃음 터지는 티키타카' : '진지하고 묵직한 분위기'}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Summary & Highlights */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                작품 줄거리
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                {work.summary}
              </p>
            </div>

            {/* Highlights */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                핵심 감상 포인트:
              </h4>
              <ul className="space-y-1.5 text-xs text-stone-600 dark:text-stone-300">
                {work.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Curator Verdict */}
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300 mb-1">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                서사서재 큐레이터 한줄평
              </div>
              <p className="text-xs text-stone-700 dark:text-stone-200 leading-relaxed">
                "{work.curatorNotes}"
              </p>
            </div>

            {/* Section 4: Personal Memo & Rating */}
            <form
              onSubmit={handleSaveMemoAndRating}
              className="p-5 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200 dark:border-stone-800 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-500" />
                  <span>내 감상 메모 및 개인 평점</span>
                </h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setUserRating(userRating === starVal ? 0 : starVal)}
                      aria-label={`${starVal}점`}
                      className={`p-1 transition-colors ${
                        starVal <= userRating
                          ? 'text-amber-500'
                          : 'text-stone-300 dark:text-stone-600 hover:text-amber-400'
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                  {userRating > 0 && (
                    <span className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-400 ml-1">
                      {userRating}.0 / 5
                    </span>
                  )}
                </div>
              </div>

              <textarea
                rows={2}
                value={userMemo}
                onChange={(e) => setUserMemo(e.target.value)}
                placeholder="기억해둘 명장면, 읽은 회차(예: 120화까지 읽음), 또는 개인적인 감상평을 기록해보세요."
                className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:border-amber-500"
              />

              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-stone-400">
                  저장 시 내 서재({shelfStatus === 'life' ? '인생작' : shelfStatus === 'reading' ? '읽는 중' : '읽고 싶음'})에 함께 보관됩니다.
                </span>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors"
                >
                  메모 · 평점 저장
                </button>
              </div>
            </form>

            {/* Section 5: Platforms Available */}
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                열람 가능한 플랫폼
              </h3>
              <div className="flex flex-wrap gap-2">
                {work.platforms.map((platform, i) => (
                  <a
                    key={i}
                    href={buildPlatformSearchUrl(platform, work.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-stone-400 dark:hover:border-stone-500 text-xs font-medium text-stone-800 dark:text-stone-200 transition-colors shadow-xs"
                  >
                    <span>{platform.name}</span>
                    <span className="text-stone-400">·</span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {platform.status}
                      {platform.totalEpisodes ? ` (${platform.totalEpisodes}화)` : ''}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-stone-400 ml-1" />
                  </a>
                ))}
              </div>
            </div>

            {/* Collected Grounding Sources (if any) */}
            {work.sources && work.sources.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                <h4 className="text-xs font-semibold text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  수집 참고 출처
                </h4>
                <div className="flex flex-wrap gap-2">
                  {work.sources.map((src, idx) => (
                    <a
                      key={idx}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-stone-100 dark:bg-stone-800 text-[11px] text-stone-600 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 truncate max-w-xs"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
