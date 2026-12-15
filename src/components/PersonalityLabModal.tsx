import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { FilterState } from './FilterToolbar';

interface PersonalityLabModalProps {
  onApplyArchetypeFilters: (traits: string[], minCider: number, maxAngst: number) => void;
  onClose?: () => void;
}

interface Question {
  id: number;
  title: string;
  options: {
    text: string;
    traits: string[];
    ciderDelta: number;
    angstDelta: number;
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    title: '위기나 적을 마주했을 때, 가장 매력적인 주인공의 대처 방식은?',
    options: [
      {
        text: '감정에 치우치지 않고 철저한 계산과 계략으로 배후까지 통째로 무너뜨린다.',
        traits: ['냉철한 지략가', '흑막/계략'],
        ciderDelta: 90,
        angstDelta: 30,
      },
      {
        text: '압도적인 실력과 무력으로 시원하게 들이받아 흔적도 없이 날려버린다.',
        traits: ['먼치킨', '사이다/단호함'],
        ciderDelta: 98,
        angstDelta: 15,
      },
      {
        text: '판세를 읽고 주도권을 잡아 적을 내 편으로 만들거나 경제·정치적으로 굴복시킨다.',
        traits: ['능동적/주체적', '냉철한 지략가'],
        ciderDelta: 85,
        angstDelta: 20,
      },
      {
        text: '온화한 태도와 뛰어난 전문성으로 사람들을 살리고 동료를 모으며 성장한다.',
        traits: ['온화/다정함', '성장형/동료애'],
        ciderDelta: 80,
        angstDelta: 25,
      },
    ],
  },
  {
    id: 2,
    title: '작품을 읽을 때 가장 견디기 힘든 요소(기피 성향)는?',
    options: [
      {
        text: '악역의 악행이 수십 편 동안 해결되지 않고 질질 끄는 고구마',
        traits: ['사이다/단호함'],
        ciderDelta: 95,
        angstDelta: 15,
      },
      {
        text: '주인공이나 동료들이 일방적으로 당하거나 멘탈이 갈려나가는 극심한 피폐함',
        traits: ['온화/다정함'],
        ciderDelta: 75,
        angstDelta: 10,
      },
      {
        text: '주인공이 주변에 휘둘려 호구 잡히거나 우유부단하게 행동하는 것',
        traits: ['냉철한 지략가', '먼치킨'],
        ciderDelta: 90,
        angstDelta: 25,
      },
      {
        text: '너무 예측 가능하고 긴장감 없이 밋밋하게 흘러가는 전개',
        traits: ['광기/마이웨이', '생존주의'],
        ciderDelta: 85,
        angstDelta: 45,
      },
    ],
  },
  {
    id: 3,
    title: '가장 도파민이 터지는 결정적 순간은 언제인가요?',
    options: [
      {
        text: '주인공을 얕보던 자들이 감춰진 진정한 무력과 정체를 알고 경악할 때',
        traits: ['먼치킨', '착각계'],
        ciderDelta: 95,
        angstDelta: 20,
      },
      {
        text: '상대방의 모든 수를 몇 수 앞서 내다보고 덫에 빠뜨리는 두뇌 승리',
        traits: ['냉철한 지략가', '흑막/계략'],
        ciderDelta: 90,
        angstDelta: 30,
      },
      {
        text: '주인공의 실력과 의리에 동료들이 감화되어 최강의 세력을 이룰 때',
        traits: ['성장형/동료애', '온화/다정함'],
        ciderDelta: 80,
        angstDelta: 25,
      },
      {
        text: '상식과 규율을 비웃으며 미친 척 시원하게 판을 엎어버리는 광기의 활극',
        traits: ['광기/마이웨이', '사이다/단호함'],
        ciderDelta: 95,
        angstDelta: 25,
      },
    ],
  },
];

export const PersonalityLabModal: React.FC<PersonalityLabModalProps> = ({
  onApplyArchetypeFilters,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<number[]>([]);
  const [resultArchetype, setResultArchetype] = useState<{
    name: string;
    description: string;
    recommendedTraits: string[];
    ciderTarget: number;
    angstCap: number;
  } | null>(null);

  const handleSelectOption = (optionIndex: number) => {
    const updated = [...selectedChoices, optionIndex];
    setSelectedChoices(updated);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate archetype
      computeResult(updated);
    }
  };

  const computeResult = (choices: number[]) => {
    const collectedTraits: string[] = [];
    let avgCider = 0;
    let avgAngst = 0;

    choices.forEach((choiceIdx, qIdx) => {
      const q = QUESTIONS[qIdx];
      const opt = q.options[choiceIdx];
      collectedTraits.push(...opt.traits);
      avgCider += opt.ciderDelta;
      avgAngst += opt.angstDelta;
    });

    avgCider = Math.round(avgCider / choices.length);
    avgAngst = Math.round(avgAngst / choices.length);

    // Determine archetype title
    if (collectedTraits.includes('먼치킨') && avgCider >= 90) {
      setResultArchetype({
        name: '압도적 패도 먼치킨형 (Absolute Overpower)',
        description:
          '답답함은 사치! 압도적인 재능과 단호한 결단력으로 장애물을 단숨에 분쇄하는 100% 사이다 서사에 최적화된 독자님입니다.',
        recommendedTraits: ['먼치킨', '사이다/단호함'],
        ciderTarget: 90,
        angstCap: 25,
      });
    } else if (collectedTraits.includes('흑막/계략') || collectedTraits.includes('냉철한 지략가')) {
      setResultArchetype({
        name: '체스마스터 지략가형 (Strategic Mastermind)',
        description:
          '감정보다 이성! 치밀한 판짜기와 날카로운 심리전으로 적들을 장기말로 굴리는 냉철한 지략가 주인공에게 가장 큰 쾌감을 느낍니다.',
        recommendedTraits: ['냉철한 지략가', '흑막/계략'],
        ciderTarget: 85,
        angstCap: 40,
      });
    } else if (collectedTraits.includes('능동적/주체적')) {
      setResultArchetype({
        name: '주체적 판세 지배자형 (Dominant Strategist)',
        description:
          '운명에 끌려다니지 않고 스스로 부와 권력을 쟁취하며 판을 주도하는 주체적인 주인공의 서사를 가장 선호하십니다.',
        recommendedTraits: ['능동적/주체적', '사이다/단호함'],
        ciderTarget: 88,
        angstCap: 25,
      });
    } else {
      setResultArchetype({
        name: '온화한 성장·동료애형 (Steady Growth & Allies)',
        description:
          '피폐한 전개보다는 꾸준한 성장과 든든한 동료애, 사람을 살리고 이끄는 온화한 능력자 주인공의 이야기에 매력을 느끼십니다.',
        recommendedTraits: ['온화/다정함', '성장형/동료애'],
        ciderTarget: 80,
        angstCap: 25,
      });
    }
  };

  const resetTest = () => {
    setCurrentStep(0);
    setSelectedChoices([]);
    setResultArchetype(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>서사 아카이브 주인공 선호도 진단</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
          나만의 주인공 성향 분석실
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 max-w-lg mx-auto">
          3가지 질문을 통해 독자님의 취향에 가장 잘 맞는 주인공 유형과 서사 스타일을 진단해드립니다.
        </p>
      </div>

      {!resultArchetype ? (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-stone-500 font-mono">
              <span>질문 {currentStep + 1} / {QUESTIONS.length}</span>
              <span>{Math.round(((currentStep + 1) / QUESTIONS.length) * 100)}%</span>
            </div>
            <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${((currentStep + 1) / QUESTIONS.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Current Question */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 leading-snug">
              {QUESTIONS[currentStep].title}
            </h3>

            <div className="space-y-2.5">
              {QUESTIONS[currentStep].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectOption(i)}
                  className="w-full text-left p-4 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-stone-50 dark:hover:bg-stone-850 transition-colors group flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-stone-100 dark:bg-stone-800 group-hover:bg-amber-500 group-hover:text-stone-950 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 transition-colors">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
                    {opt.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
              취향 진단 결과
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
              {resultArchetype.name}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 max-w-lg mx-auto leading-relaxed">
              {resultArchetype.description}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200 dark:border-stone-800 space-y-2">
            <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
              추천 필터 구성:
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-stone-600 dark:text-stone-300">
              <span>주인공 성향: <strong>{resultArchetype.recommendedTraits.join(' · ')}</strong></span>
              <span aria-hidden="true">·</span>
              <span>권장 사이다 지수: <strong>{resultArchetype.ciderTarget}% 이상</strong></span>
              <span aria-hidden="true">·</span>
              <span>권장 피폐도 상한: <strong>{resultArchetype.angstCap}% 이하</strong></span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() =>
                onApplyArchetypeFilters(
                  resultArchetype.recommendedTraits,
                  resultArchetype.ciderTarget,
                  resultArchetype.angstCap
                )
              }
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs sm:text-sm font-semibold hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors shadow-sm"
            >
              <span>이 성향으로 작품 탐색하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={resetTest}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:text-stone-900 text-xs sm:text-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>다시 테스트하기</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
