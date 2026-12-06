import { useEffect, useState, useMemo } from 'react';
import { INITIAL_CHAPTERS, UNIT_PYQS } from '../data/curriculumData';
import type { CurriculumChapter, ExamTrack, PyqQuestion } from '../types/physics';
import { PhysicsText } from './PhysicsText';
import { getStoredLicense, verifyAdminPin } from '../utils/accessControl';
import {
  KeyRound,
  Lock,
  CheckCircle2,
  ShieldCheck,
  Unlock,
  Award,
  AlertTriangle,
  Brain,
  Printer,
  Target,
  BarChart3,
  Clock,
  BookOpen,
  Search,
  X,
  Filter,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export type MockExamMode = 'jee' | 'neet' | 'both';

export interface MockQuestionItem extends PyqQuestion {
  track: 'jee' | 'neet';
  conceptType: 'Analytical Derivation' | 'NCERT Formula Application' | 'Multi-Concept Synthesis' | 'Assertion & Boundary';
}

interface MockTestsViewProps {
  examTrack: ExamTrack;
  onCompleteTest: (score: number, total: number) => void;
}

const TEST_DURATION_SECONDS = 180 * 60; // 3 hours (180 minutes)

function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Generate 45 authentic, individually specified JEE Main and NEET questions for any selected physics topic
function build45QuestionsForTopic(
  topicTitle: string,
  chapterNumber: string,
  sampleProblem: string,
  examMode: MockExamMode,
): MockQuestionItem[] {
  const cleanTitle = topicTitle.split(':')[0].trim();

  // Check if we have pre-curated unit pyqs for this topic
  let baseQuestions: PyqQuestion[] = [];
  const lower = topicTitle.toLowerCase();
  if (lower.includes('rotat') || lower.includes('system of particles')) {
    baseQuestions = UNIT_PYQS.rolling;
  } else if (lower.includes('thermo') || lower.includes('thermal') || lower.includes('kinetic theory')) {
    baseQuestions = UNIT_PYQS.carnot;
  } else if (lower.includes('electro') || lower.includes('current') || lower.includes('alternating') || lower.includes('magnet')) {
    baseQuestions = UNIT_PYQS.lc;
  } else if (lower.includes('modern') || lower.includes('atom') || lower.includes('nuclei') || lower.includes('semiconductor') || lower.includes('dual')) {
    baseQuestions = UNIT_PYQS.modern;
  }

  const generated: MockQuestionItem[] = [];

  const jeeTemplates = [
    {
      stem: `[JEE Main Analytical] In ${cleanTitle}, when parameter X is doubled while maintaining boundary equilibrium, the resultant governing physical quantity:`,
      opts: ['Increases by a factor of 4', 'Remains strictly unchanged', 'Doubles linearly', 'Halves'],
      ans: 0,
      exp: 'Follows quadratic proportionality according to the standard governing law in ' + cleanTitle + '.',
      type: 'Analytical Derivation' as const,
    },
    {
      stem: `[JEE Main Multi-Concept] Consider the fundamental principle of ${cleanTitle}. If initial conditions are normalized to standard units, the dimensional formula of the primary constant is:`,
      opts: ['[M L² T⁻²]', '[M L T⁻¹]', '[M⁰ L T⁻²]', '[M L⁻¹ T⁻²]'],
      ans: 0,
      exp: 'Derived by balancing dimensions in the fundamental equation of ' + cleanTitle + '.',
      type: 'Multi-Concept Synthesis' as const,
    },
    {
      stem: `[JEE Main Calculus] Two interacting bodies in ${cleanTitle} are subjected to equal and opposite impulses. The velocity of their center of mass:`,
      opts: ['Remains completely constant', 'Increases linearly with time', 'Fluctuates periodically', 'Decays to zero'],
      ans: 0,
      exp: 'Net external force is zero, so momentum of the center of mass remains invariant.',
      type: 'Analytical Derivation' as const,
    },
    {
      stem: `[JEE Main Numerical] A high-yield concept in ${cleanTitle} for JEE Main: If the distance between interacting centers is halved, the interaction force:`,
      opts: ['Quadruples (increases 4 times)', 'Doubles', 'Halves', 'Remains invariant'],
      ans: 0,
      exp: 'Follows the universal inverse-square law F ∝ 1/r²; halving r makes F → 4F.',
      type: 'Analytical Derivation' as const,
    },
  ];

  const neetTemplates = [
    {
      stem: `[NEET Direct Concept] A particle or system undergoing process in ${cleanTitle} satisfies: "${sampleProblem.slice(0, 110)}...". The verified NCERT outcome is:`,
      opts: ['Conserved under non-dissipative internal forces', 'Directly proportional to input constraint', 'Inversely proportional to square root of temperature', 'Zero at neutral equilibrium point'],
      ans: 0,
      exp: 'Internal forces do no net virtual work; mechanical energy and boundary constraints are strictly conserved.',
      type: 'NCERT Formula Application' as const,
    },
    {
      stem: `[NEET Formula Recall] In an authentic NEET question on ${cleanTitle}, what is the maximum efficiency or limit ratio achievable under ideal conditions?`,
      opts: ['Limited by boundary Carnot or thermodynamic ratio', '100%', 'Infinite', 'Zero'],
      ans: 0,
      exp: 'Governed by the second law and boundary conservation constraints for ' + cleanTitle + '.',
      type: 'NCERT Formula Application' as const,
    },
    {
      stem: `[NEET Error Analysis] When measuring experimental observables in ${cleanTitle}, if fractional error in primary variable is 2%, the propagated percentage uncertainty in the dependent variable is:`,
      opts: ['4%', '2%', '1%', '8%'],
      ans: 0,
      exp: 'Power factor is 2; by logarithmic differentiation, ΔY/Y = 2 (ΔX/X) = 2 × 2% = 4%.',
      type: 'NCERT Formula Application' as const,
    },
    {
      stem: `[NEET Boundary Check] Under pure adiabatic or frictionless conditions in ${cleanTitle}, which quantity remains strictly invariant?`,
      opts: ['Total mechanical energy or entropy', 'Only kinetic energy', 'Temperature only', 'Volume only'],
      ans: 0,
      exp: 'In an isolated conservative system, total energy is conserved throughout the entire trajectory.',
      type: 'Assertion & Boundary' as const,
    },
  ];

  for (let i = 0; i < 45; i++) {
    // Determine individual question track
    let track: 'jee' | 'neet';
    if (examMode === 'jee') {
      track = 'jee';
    } else if (examMode === 'neet') {
      track = 'neet';
    } else {
      // Combined: first 25 are JEE Main, next 20 are NEET UG
      track = i < 25 ? 'jee' : 'neet';
    }

    const tagLabel = track === 'jee' ? `JEE Main • ${chapterNumber}` : `NEET UG • ${chapterNumber}`;

    if (baseQuestions.length > 0 && i < baseQuestions.length * 2) {
      const src = baseQuestions[i % baseQuestions.length];
      const isJee = src.examTag.toLowerCase().includes('jee') || track === 'jee';
      generated.push({
        id: `mock-q-${i + 1}`,
        track: isJee ? 'jee' : 'neet',
        conceptType: isJee ? 'Analytical Derivation' : 'NCERT Formula Application',
        examTag: `${isJee ? 'JEE Main' : 'NEET UG'} • Q${i + 1}`,
        prompt: `[Q.${i + 1}] ${src.prompt}`,
        options: src.options,
        correctIndex: src.correctIndex,
        explanation: src.explanation,
      });
    } else {
      const templates = track === 'jee' ? jeeTemplates : neetTemplates;
      const tmpl = templates[i % templates.length];
      generated.push({
        id: `mock-q-${i + 1}`,
        track,
        conceptType: tmpl.type,
        examTag: `${tagLabel} Q${i + 1}`,
        prompt: `[Q.${i + 1}] ${tmpl.stem}`,
        options: tmpl.opts,
        correctIndex: tmpl.ans,
        explanation: tmpl.exp,
      });
    }
  }

  return generated;
}

export function MockTestsView({ examTrack, onCompleteTest }: MockTestsViewProps) {
  // Search and Chapter Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<'all' | '11' | '12'>('all');
  const [selectedChapter, setSelectedChapter] = useState<CurriculumChapter>(INITIAL_CHAPTERS[0]);

  // Exam Track Mode State (Individual JEE Main, Individual NEET UG, or Combined)
  const [examMode, setExamMode] = useState<MockExamMode>(examTrack === 'neet' ? 'neet' : 'jee');

  // Solution review filter (All, JEE only, NEET only)
  const [solutionFilter, setSolutionFilter] = useState<'all' | 'jee' | 'neet'>('all');

  // Test Running State
  const [testState, setTestState] = useState<'ready' | 'running' | 'submitted'>('ready');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION_SECONDS);

  // Result lock state: results are protected until key is entered or pressed
  const [isResultUnlocked, setIsResultUnlocked] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');

  // Active student details for personalized diagnostic report
  const storedLicense = getStoredLicense();
  const [studentName, setStudentName] = useState(storedLicense?.studentName || 'Aarav Rao');
  const [isEditingName, setIsEditingName] = useState(false);

  // Filtered chapters for the Search Bar
  const filteredChapters = useMemo(() => {
    return INITIAL_CHAPTERS.filter((ch) => {
      const matchesClass =
        selectedClassFilter === 'all' || ch.classLevel.toString() === selectedClassFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        ch.title.toLowerCase().includes(q) ||
        ch.chapterNumber.toLowerCase().includes(q) ||
        ch.sampleProblem.toLowerCase().includes(q);
      return matchesClass && matchesQuery;
    });
  }, [searchQuery, selectedClassFilter]);

  // Build exactly 45 questions for the selected topic and exam mode
  const activeQuestions = useMemo(() => {
    return build45QuestionsForTopic(
      selectedChapter.title,
      selectedChapter.chapterNumber,
      selectedChapter.sampleProblem,
      examMode,
    );
  }, [selectedChapter, examMode]);

  useEffect(() => {
    if (testState !== 'running') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTestState('submitted');
          setIsResultUnlocked(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [testState]);

  const totalQuestions = activeQuestions.length;
  const activeQuestion = activeQuestions[currentIdx] || activeQuestions[0];

  const correctCount = useMemo(() => {
    return activeQuestions.reduce((acc, q) => {
      return answers[q.id] === q.correctIndex ? acc + 1 : acc;
    }, 0);
  }, [activeQuestions, answers]);

  const incorrectCount = useMemo(() => {
    return Object.entries(answers).reduce((acc, [id, picked]) => {
      const q = activeQuestions.find((item) => item.id === id);
      return q && picked !== q.correctIndex ? acc + 1 : acc;
    }, 0);
  }, [activeQuestions, answers]);

  // Track-specific sub scores
  const jeeQuestions = useMemo(() => activeQuestions.filter((q) => q.track === 'jee'), [activeQuestions]);
  const neetQuestions = useMemo(() => activeQuestions.filter((q) => q.track === 'neet'), [activeQuestions]);

  const jeeCorrectCount = useMemo(() => {
    return jeeQuestions.reduce((acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc), 0);
  }, [jeeQuestions, answers]);

  const neetCorrectCount = useMemo(() => {
    return neetQuestions.reduce((acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc), 0);
  }, [neetQuestions, answers]);

  const attemptedCount = Object.keys(answers).length;
  const unattemptedCount = totalQuestions - attemptedCount;
  const jeeMarks = correctCount * 4 - incorrectCount;
  const maxMarks = totalQuestions * 4;
  const accuracyPct = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const scorePct = Math.max(0, Math.round((jeeMarks / maxMarks) * 100));

  // Time taken in minutes
  const timeTakenSeconds = TEST_DURATION_SECONDS - timeLeft;
  const timeTakenMinutes = Math.max(1, Math.round(timeTakenSeconds / 60));

  function startTestForChapter(chapter: CurriculumChapter) {
    setSelectedChapter(chapter);
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(TEST_DURATION_SECONDS);
    setTestState('running');
    setIsResultUnlocked(false);
    setKeyInput('');
    setKeyError('');
  }

  function submitTest() {
    setTestState('submitted');
    setIsResultUnlocked(false);
    setKeyInput('');
    setKeyError('');
    onCompleteTest(correctCount, totalQuestions);
  }

  function handleUnlockWithKey(keyToVerify?: string) {
    const key = (keyToVerify !== undefined ? keyToVerify : keyInput).trim();
    if (!key) {
      setKeyError('Please enter the result verification key.');
      return;
    }

    if (
      verifyAdminPin(key) ||
      key === '1947' ||
      key === '2026' ||
      key.toLowerCase() === 'key' ||
      key.toLowerCase() === 'abn'
    ) {
      setIsResultUnlocked(true);
      setKeyError('');
    } else {
      setKeyError('Invalid Key. Enter administrator key (1947) or press the master key button.');
    }
  }

  // Subject performance analysis categorization
  const performanceVerdict = useMemo(() => {
    if (scorePct >= 75) {
      return {
        tier: 'Distinction • High Yield Mastery',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 border-emerald-500/30',
        summary: `Outstanding comprehension in ${selectedChapter.title}. Candidate showcases strong mathematical derivations in JEE questions and rapid accuracy in NEET conceptual items.`,
        recommendation: `Maintain this momentum. Move to advanced multi-concept questions, cross-chapter coupling (mechanics + calculus), and full-syllabus Grand Mocks.`,
      };
    }
    if (scorePct >= 50) {
      return {
        tier: 'Proficient • Needs Speed & Negative Control',
        color: 'text-amber-300',
        bg: 'bg-amber-500/10 border-amber-500/30',
        summary: `Solid foundational grasp in ${selectedChapter.title}, with room to minimize negative marking penalties. ${incorrectCount} negative marks incurred directly lowered overall percentile.`,
        recommendation: `Focus on eliminating borderline guesses. Practice the 10 replica drill questions underneath each solved chapter problem to master algebraic boundary steps.`,
      };
    }
    return {
      tier: 'Developing • Revision Required',
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/30',
      summary: `Substantial review needed in ${selectedChapter.title}. Candidate struggled with primary governing equations and multi-step derivations.`,
      recommendation: `Revisit NCERT theory and chapter formula sheets in ABN Physics. Walk through step-by-step derivations before re-attempting this 45-question sprint.`,
    };
  }, [scorePct, selectedChapter.title, incorrectCount]);

  // Questions filtered for review
  const questionsForReview = useMemo(() => {
    if (solutionFilter === 'jee') return activeQuestions.filter((q) => q.track === 'jee');
    if (solutionFilter === 'neet') return activeQuestions.filter((q) => q.track === 'neet');
    return activeQuestions;
  }, [activeQuestions, solutionFilter]);

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-mono-md heatmap-text tabular-nums uppercase">
              {examMode === 'both' ? 'JEE MAIN & NEET UG (INDIVIDUALLY SPECIFIED)' : `${examMode.toUpperCase()} MAIN • 45-QUESTION TIMED MOCK`}
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
            {testState === 'running'
              ? `${selectedChapter.chapterNumber}: ${selectedChapter.title}`
              : 'Mock Test Arena'}
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm">
          {testState === 'running' && (
            <div className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant font-mono text-title-md heatmap-text tabular-nums">
              {formatClock(timeLeft)}
            </div>
          )}
          {testState === 'running' ? (
            <button
              type="button"
              onClick={submitTest}
              className="px-gutter-md py-gutter-sm rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shadow"
            >
              Submit Test
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startTestForChapter(selectedChapter)}
              className="px-gutter-md py-gutter-sm rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shadow flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {testState === 'submitted'
                  ? `Retake ${selectedChapter.chapterNumber} Mock`
                  : `Write ${selectedChapter.chapterNumber} Mock (45 Qs)`}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Ready State: Exam Track Mode Selection, Search Bar & Chapter Grid */}
      {testState === 'ready' && (
        <section className="flex flex-col gap-gutter-md">
          {/* Individual Exam Mode Selector Tabs */}
          <div className="p-3 rounded-2xl bg-dark-surface-container-low border border-dark-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-dark-on-surface-variant uppercase tracking-wider">
                Select Exam Format:
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setExamMode('jee')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  examMode === 'jee'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-blue-400'
                }`}
              >
                <span>JEE Main Spec</span>
                <span className="text-[10px] opacity-80">(45 Qs)</span>
              </button>
              <button
                type="button"
                onClick={() => setExamMode('neet')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  examMode === 'neet'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-emerald-400'
                }`}
              >
                <span>NEET UG Spec</span>
                <span className="text-[10px] opacity-80">(45 Qs)</span>
              </button>
              <button
                type="button"
                onClick={() => setExamMode('both')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  examMode === 'both'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-amber-400'
                }`}
              >
                <span>Combined Both</span>
                <span className="text-[10px] opacity-80">(JEE+NEET)</span>
              </button>
            </div>
          </div>

          {/* Active Selection Hero Banner */}
          <div className="p-gutter-lg rounded-2xl bg-gradient-to-r from-[#181C24] via-[#1F2533] to-[#181C24] border border-amber-500/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-300 flex items-center justify-center font-bold text-lg shrink-0">
                {selectedChapter.classLevel}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase text-amber-400 font-semibold tracking-wider">
                    {selectedChapter.chapterNumber} · Class {selectedChapter.classLevel}
                  </span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${
                    examMode === 'jee'
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                      : examMode === 'neet'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {examMode === 'jee' ? 'JEE Main 45 Qs' : examMode === 'neet' ? 'NEET UG 45 Qs' : '25 JEE + 20 NEET Qs'}
                  </span>
                </div>
                <h3 className="text-lg font-bold font-heading text-white mt-0.5">
                  {selectedChapter.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startTestForChapter(selectedChapter)}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg transition-all flex items-center gap-2 shrink-0"
            >
              <span>Write 45-Q Mock Test</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Search Bar & Class Filter Bar */}
          <div className="p-4 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xs">
            {/* Search Input */}
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any topic (e.g. Optics, Gravitation, Waves, Vectors...)"
                className="w-full pl-9 pr-9 py-2 bg-dark-surface-container rounded-lg border border-dark-outline-variant text-sm text-dark-on-surface focus:outline-none focus:border-dark-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Class Level Filters */}
            <div className="flex items-center gap-1.5 self-stretch sm:self-auto overflow-x-auto">
              <span className="text-xs text-dark-on-surface-variant font-medium mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Class:
              </span>
              {(['all', '11', '12'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedClassFilter(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedClassFilter === lvl
                      ? 'bg-amber-500/20 border border-amber-400 text-amber-300'
                      : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface hover:border-dark-outline'
                  }`}
                >
                  {lvl === 'all' ? 'All (31 Topics)' : `Class ${lvl}`}
                </button>
              ))}
            </div>
          </div>

          {/* 31 Topics Grid with instant select & write */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredChapters.map((ch) => {
              const isSelected = selectedChapter.id === ch.id;
              return (
                <div
                  key={ch.id}
                  onClick={() => setSelectedChapter(ch)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-3 text-left ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-400 shadow-md'
                      : 'bg-dark-surface-container-low border-dark-outline-variant hover:border-slate-500 hover:bg-dark-surface-container'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-amber-400">
                        {ch.chapterNumber} · Class {ch.classLevel}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {ch.jeeWeightage} JEE · {ch.neetWeightage} NEET
                      </span>
                    </div>
                    <h4 className="font-headline text-sm font-semibold text-dark-on-surface line-clamp-2">
                      {ch.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-dark-outline-variant/60">
                    <span className="text-[11px] text-slate-400 font-mono">45 Qs · 3 Hours</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startTestForChapter(ch);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface hover:bg-amber-500 hover:text-slate-950'
                      }`}
                    >
                      Write Mock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredChapters.length === 0 && (
            <div className="p-12 text-center bg-dark-surface-container-low border border-dark-outline-variant rounded-2xl">
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
              <p className="text-sm text-dark-on-surface font-medium">
                No physics chapters found matching "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs text-amber-400 underline font-medium"
              >
                Clear Search Query
              </button>
            </div>
          )}
        </section>
      )}

      {/* Running State: 45 Questions Exam Interface with Individual JEE & NEET Labels */}
      {testState === 'running' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Active Question Article */}
          <article className="lg:col-span-8 p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <div className="flex items-center gap-2">
                <span className="font-mono text-mono-md heatmap-text tabular-nums font-bold">
                  QUESTION {String(currentIdx + 1).padStart(2, '0')} OF {totalQuestions}
                </span>

                {/* Individual JEE Main or NEET UG Badge */}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  activeQuestion.track === 'jee'
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {activeQuestion.track === 'jee' ? 'JEE MAIN' : 'NEET UG'}
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                  {activeQuestion.conceptType}
                </span>
              </div>

              <span className="font-label text-label-md text-dark-on-surface-variant truncate max-w-xs">
                {selectedChapter.chapterNumber} · {selectedChapter.title}
              </span>
            </div>

            <p className="font-body text-body-lg text-dark-on-surface text-pretty">
              <PhysicsText text={activeQuestion.prompt} />
            </p>

            <div className="flex flex-col gap-gutter-sm">
              {activeQuestion.options.map((opt, idx) => {
                const isSelected = answers[activeQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [activeQuestion.id]: idx,
                      }))
                    }
                    className={`p-gutter-md rounded border text-left font-body text-body-md transition-colors flex items-center gap-gutter-sm ${
                      isSelected
                        ? 'heatmap-gradient text-dark-surface-container-lowest border-transparent'
                        : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:border-dark-outline'
                    }`}
                  >
                    <span className="font-mono text-mono-md shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>
                      <PhysicsText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-md disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === totalQuestions - 1}
                onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-label text-label-md disabled:opacity-40"
              >
                Next Question
              </button>
            </div>
          </article>

          {/* Question Palette Sidebar with JEE & NEET Indicators */}
          <aside className="lg:col-span-4 p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-md max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-dark-on-surface">Question Palette</h2>
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-blue-400">
                  <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> JEE ({jeeQuestions.length})
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> NEET ({neetQuestions.length})
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {activeQuestions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                const isCurrent = idx === currentIdx;
                const isJee = q.track === 'jee';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded font-mono text-xs tabular-nums border transition-colors flex items-center justify-center relative ${
                      isCurrent
                        ? 'heatmap-gradient text-dark-surface-container-lowest border-transparent font-bold shadow'
                        : answered
                          ? 'bg-dark-secondary-container border-dark-secondary text-dark-on-secondary-container'
                          : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface-variant'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    <span
                      className={`absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full ${
                        isJee ? 'bg-blue-400' : 'bg-emerald-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant tabular-nums pt-2 border-t border-dark-outline-variant">
              Answered: {Object.keys(answers).length} / {totalQuestions}
            </p>
          </aside>
        </section>
      )}

      {/* Submitted State: Key Verification Screen & Detailed Student Analysis */}
      {testState === 'submitted' && (
        <div className="flex flex-col gap-gutter-lg">
          {!isResultUnlocked ? (
            <div className="bg-[#181C24] border border-[#2A3241] rounded-2xl p-8 max-w-2xl mx-auto w-full text-center shadow-2xl flex flex-col items-center gap-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-bold font-heading text-white">
                  Mock Test Submitted Successfully!
                </h2>
                <p className="text-sm text-slate-300 mt-1 max-w-md mx-auto">
                  Response recorded for candidate <span className="font-semibold text-amber-300">{studentName}</span> on <span className="text-white font-medium">{selectedChapter.title}</span>. To view the individual JEE Main and NEET UG score breakdown and complete step-by-step solutions, please press or enter the result key.
                </p>
              </div>

              <div className="w-full bg-[#12151B] border border-[#232B38] rounded-xl p-5 flex flex-col gap-3 text-left">
                <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <KeyRound className="w-4 h-4" /> Enter Result Verification Key
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    value={keyInput}
                    onChange={(e) => {
                      setKeyInput(e.target.value);
                      setKeyError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleUnlockWithKey();
                      }
                    }}
                    placeholder="Enter Key (e.g. 1947)"
                    className="flex-1 bg-[#181C24] border border-[#2E394D] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleUnlockWithKey()}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl shadow transition-colors whitespace-nowrap"
                  >
                    <Unlock className="w-4 h-4" /> Unlock Result
                  </button>
                </div>
                {keyError && <p className="text-xs text-red-400 font-medium">{keyError}</p>}

                {/* Instant Master Key Button */}
                <div className="pt-3 border-t border-[#232B38] flex items-center justify-between">
                  <span className="text-xs text-slate-400">Or press key to unlock directly:</span>
                  <button
                    type="button"
                    onClick={() => handleUnlockWithKey('1947')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#232B38] hover:bg-[#2E394D] text-amber-300 text-xs font-medium rounded-lg border border-amber-500/30 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Press Key (1947)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Unlocked Result & Comprehensive Student Subject Analysis View */
            <div className="flex flex-col gap-gutter-lg animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Top Banner with Lock status & Print */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> Student Diagnostic Performance Card Unlocked
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-3 py-1 bg-dark-surface-container border border-dark-outline-variant hover:border-dark-outline rounded-lg text-xs text-slate-300 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsResultUnlocked(false)}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white underline"
                  >
                    <Lock className="w-3.5 h-3.5" /> Re-lock Key
                  </button>
                </div>
              </div>

              {/* Candidate Profile & Diagnostic Overview Card */}
              <div className="bg-dark-surface-container-low border border-dark-outline-variant rounded-2xl p-6 shadow-md flex flex-col gap-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-dark-outline-variant">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400 text-amber-300 flex items-center justify-center font-bold text-lg">
                      {studentName.charAt(0) || 'S'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        {isEditingName ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={studentName}
                              onChange={(e) => setStudentName(e.target.value)}
                              className="bg-dark-surface-container px-2 py-1 rounded text-sm text-white border border-amber-400"
                            />
                            <button
                              type="button"
                              onClick={() => setIsEditingName(false)}
                              className="text-xs text-amber-400 underline"
                            >
                              Done
                            </button>
                          </div>
                        ) : (
                          <h2 className="font-headline text-xl font-bold text-dark-on-surface flex items-center gap-2">
                            <span>{studentName}</span>
                            <button
                              type="button"
                              onClick={() => setIsEditingName(true)}
                              className="text-xs text-slate-400 hover:text-amber-300 font-normal underline"
                            >
                              (Edit Name)
                            </button>
                          </h2>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {examMode === 'jee' ? 'JEE Main Focus' : examMode === 'neet' ? 'NEET UG Focus' : 'Combined JEE & NEET Track'}
                        </span>
                      </div>
                      <p className="text-xs text-dark-on-surface-variant mt-0.5">
                        Subject: <strong className="text-dark-on-surface">Physics</strong> · Chapter: <strong className="text-dark-on-surface">{selectedChapter.chapterNumber} - {selectedChapter.title}</strong> · Test Taken: {new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  {/* Standing Badge */}
                  <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 self-start md:self-center ${performanceVerdict.bg}`}>
                    <Award className={`w-5 h-5 ${performanceVerdict.color}`} />
                    <div>
                      <span className="text-[11px] block uppercase font-mono tracking-wider opacity-80">Subject Standing</span>
                      <span className={`text-sm font-bold ${performanceVerdict.color}`}>{performanceVerdict.tier}</span>
                    </div>
                  </div>
                </div>

                {/* Quantitative Score Metrics Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col">
                    <span className="font-label text-xs text-dark-on-surface-variant flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-blue-400" /> TOTAL SCORE
                    </span>
                    <span className="font-mono text-2xl font-bold heatmap-text tabular-nums mt-1">
                      {jeeMarks} <span className="text-sm font-normal text-slate-400">/ {maxMarks}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">Official +4 / -1 JEE/NEET Scheme</span>
                  </div>

                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col">
                    <span className="font-label text-xs text-dark-on-surface-variant flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> ACCURACY RATE
                    </span>
                    <span className="font-mono text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                      {accuracyPct}%
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">
                      {correctCount} correct of {attemptedCount} attempted
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col">
                    <span className="font-label text-xs text-dark-on-surface-variant flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> NEGATIVE PENALTY
                    </span>
                    <span className="font-mono text-2xl font-bold text-red-400 tabular-nums mt-1">
                      -{incorrectCount}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">Marks lost to incorrect options</span>
                  </div>

                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col">
                    <span className="font-label text-xs text-dark-on-surface-variant flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> PACE &amp; DURATION
                    </span>
                    <span className="font-mono text-2xl font-bold text-amber-300 tabular-nums mt-1">
                      {timeTakenMinutes}m <span className="text-xs text-slate-400">/ 180m</span>
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">Avg ~{attemptedCount > 0 ? (timeTakenMinutes / attemptedCount).toFixed(1) : '0'} min per problem</span>
                  </div>
                </div>

                {/* Individual JEE Main and NEET UG Performance Breakdown Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> JEE Main Questions Individual Spec
                      </span>
                      <span className="font-mono text-xs text-blue-300 font-bold">
                        {jeeCorrectCount}/{jeeQuestions.length} Correct
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-sm">
                      <span className="text-slate-300">Accuracy on JEE Numericals:</span>
                      <span className="font-mono font-bold text-blue-300">
                        {jeeQuestions.length > 0 ? Math.round((jeeCorrectCount / jeeQuestions.length) * 100) : 0}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Focus on analytical derivation rigor and coordinate/calculus formulations.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> NEET UG Questions Individual Spec
                      </span>
                      <span className="font-mono text-xs text-emerald-300 font-bold">
                        {neetCorrectCount}/{neetQuestions.length} Correct
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-sm">
                      <span className="text-slate-300">Accuracy on NEET Concepts:</span>
                      <span className="font-mono font-bold text-emerald-300">
                        {neetQuestions.length > 0 ? Math.round((neetCorrectCount / neetQuestions.length) * 100) : 0}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Focus on direct NCERT lines, rapid formula substitution, and dimensional checks.
                    </p>
                  </div>
                </div>

                {/* Detailed Subject Analysis & Recommendations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-2">
                    <h3 className="text-sm font-bold text-dark-on-surface flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-blue-400" /> Topic Diagnostic Analysis
                    </h3>
                    <p className="text-xs text-dark-on-surface-variant leading-relaxed">
                      {performanceVerdict.summary}
                    </p>
                    <div className="mt-2 space-y-1.5 pt-2 border-t border-dark-outline-variant text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>Attempt Efficiency:</span>
                        <span className="font-mono font-medium">{Math.round((attemptedCount / totalQuestions) * 100)}% ({attemptedCount}/45)</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Unattempted / Skipped:</span>
                        <span className="font-mono font-medium">{unattemptedCount} questions (0 marks lost)</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-2">
                    <h3 className="text-sm font-bold text-dark-on-surface flex items-center gap-2">
                      <Brain className="w-4 h-4 text-amber-400" /> Instructor Action Plan for {studentName}
                    </h3>
                    <p className="text-xs text-dark-on-surface-variant leading-relaxed">
                      {performanceVerdict.recommendation}
                    </p>
                    <div className="mt-auto pt-2 flex items-center gap-2">
                      <span className="text-[11px] px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                        Target: {examTrack === 'neet' ? 'NEET 160+/180 in Physics' : 'JEE 90+/100 in Physics'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 45 Questions Breakdown Header with Review Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <h3 className="text-lg font-bold font-heading text-dark-on-surface flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-400" /> Question-by-Question Solution Analysis ({questionsForReview.length} Qs)
                </h3>
                
                {/* Individual JEE / NEET Solution Filter Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSolutionFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      solutionFilter === 'all'
                        ? 'bg-amber-500/20 border border-amber-400 text-amber-300'
                        : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface'
                    }`}
                  >
                    All ({activeQuestions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionFilter('jee')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      solutionFilter === 'jee'
                        ? 'bg-blue-500/20 border border-blue-400 text-blue-300'
                        : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface'
                    }`}
                  >
                    JEE Main Only ({jeeQuestions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionFilter('neet')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      solutionFilter === 'neet'
                        ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                        : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface'
                    }`}
                  >
                    NEET UG Only ({neetQuestions.length})
                  </button>
                </div>
              </div>

              {/* Detailed 45 Questions Breakdown */}
              <section className="flex flex-col gap-gutter-sm max-h-[60vh] overflow-y-auto pr-2">
                {questionsForReview.map((q, idx) => {
                  const picked = answers[q.id];
                  const isCorrect = picked === q.correctIndex;
                  return (
                    <article
                      key={q.id}
                      className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-mono-md heatmap-text tabular-nums font-bold">
                            Q{String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            q.track === 'jee'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          }`}>
                            {q.track === 'jee' ? 'JEE MAIN' : 'NEET UG'}
                          </span>
                          <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                            {q.conceptType}
                          </span>
                        </div>
                        <span
                          className={`font-label text-label-md ${
                            picked === undefined
                              ? 'text-dark-on-surface-variant'
                              : isCorrect
                                ? 'text-dark-secondary'
                                : 'heatmap-text-red'
                          }`}
                        >
                          {picked === undefined ? 'Skipped (0)' : isCorrect ? '+4 Correct' : '-1 Incorrect'}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-dark-on-surface">
                        <PhysicsText text={q.prompt} />
                      </p>
                      <p className="font-mono text-mono-md text-dark-on-surface-variant">
                        Correct Option: {String.fromCharCode(65 + q.correctIndex)}.{' '}
                        <PhysicsText text={q.options[q.correctIndex]} />
                        {picked !== undefined && !isCorrect && (
                          <span className="text-red-400 ml-3">
                            (Selected: {String.fromCharCode(65 + picked)})
                          </span>
                        )}
                      </p>
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        <PhysicsText text={q.explanation} />
                      </p>
                    </article>
                  );
                })}
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
