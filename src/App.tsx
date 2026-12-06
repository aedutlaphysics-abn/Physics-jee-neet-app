import { useEffect, useMemo, useState, useCallback } from 'react';
import { CurriculumView } from './components/CurriculumView';
import { FormulaSheetsView } from './components/FormulaSheetsView';
import { MockTestsView } from './components/MockTestsView';
import { Sidebar } from './components/Sidebar';
import { SolverWorkspace } from './components/SolverWorkspace';
import { StudyHub } from './components/StudyHub';
import { AccessLockModal } from './components/AccessLockModal';
import { ExpiryAlertBanner } from './components/ExpiryAlertBanner';
import { ContactDeveloperModal } from './components/ContactDeveloperModal';
import { DeveloperAlertsInboxModal } from './components/DeveloperAlertsInboxModal';
import { INITIAL_CHAPTERS, PRESET_PROBLEMS } from './data/curriculumData';
import type {
  CurriculumChapter,
  ExamTrack,
  FormulaItem,
  NavSection,
  SavedNotebookItem,
  SolvedProblem,
  UnitKey,
} from './types/physics';
import { normalizePhysicsInput } from './utils/normalizePhysicsSpeech';
import { getStoredLicense, isLicenseExpired } from './utils/accessControl';

const STORAGE_NOTEBOOK_KEY = 'kinetix_physics_notebook_v1';
const STORAGE_CHAPTERS_KEY = 'kinetix_physics_chapters_v1';
const STORAGE_MOCK_KEY = 'kinetix_physics_last_mock_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('solver');
  const [examTrack, setExamTrack] = useState<ExamTrack>('jee');
  const [activeUnit, setActiveUnit] = useState<UnitKey>('rolling');
  const [activeProblem, setActiveProblem] = useState<SolvedProblem>(PRESET_PROBLEMS.rolling);
  const [showLicenseModal, setShowLicenseModal] = useState<boolean>(() => {
    const license = getStoredLicense();
    return isLicenseExpired(license).expired;
  });
  const [licenseVersion, setLicenseVersion] = useState(0);

  // Developer contact and alert modal states
  const [showContactModal, setShowContactModal] = useState(false);
  const [showDeveloperAlertsModal, setShowDeveloperAlertsModal] = useState(false);
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0);

  const fetchAlertsCount = useCallback(async () => {
    try {
      const res = await fetch('/api/developer-alerts');
      if (res.ok) {
        const data = await res.json();
        if (typeof data.unreadCount === 'number') {
          setPendingAlertsCount(data.unreadCount);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void fetchAlertsCount();
    const interval = window.setInterval(() => {
      void fetchAlertsCount();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [fetchAlertsCount]);

  const [chapters, setChapters] = useState<CurriculumChapter[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CHAPTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CurriculumChapter[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const completedById = new Map(parsed.map((ch) => [ch.id, Boolean(ch.completed)]));
          return INITIAL_CHAPTERS.map((ch) => ({
            ...ch,
            completed: completedById.has(ch.id) ? completedById.get(ch.id)! : ch.completed,
          }));
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_CHAPTERS;
  });

  const [savedNotebook, setSavedNotebook] = useState<SavedNotebookItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NOTEBOOK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedNotebookItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [lastMockScore, setLastMockScore] = useState<{
    score: number;
    total: number;
    date: string;
  } | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MOCK_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHAPTERS_KEY, JSON.stringify(chapters));
    } catch {
      // ignore
    }
  }, [chapters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTEBOOK_KEY, JSON.stringify(savedNotebook));
    } catch {
      // ignore
    }
  }, [savedNotebook]);

  const { class11Progress, class12Progress } = useMemo(() => {
    const c11 = chapters.filter((c) => c.classLevel === 11);
    const c12 = chapters.filter((c) => c.classLevel === 12);
    const p11 = c11.length
      ? Math.round((c11.filter((c) => c.completed).length / c11.length) * 100)
      : 0;
    const p12 = c12.length
      ? Math.round((c12.filter((c) => c.completed).length / c12.length) * 100)
      : 0;
    return { class11Progress: p11, class12Progress: p12 };
  }, [chapters]);

  const [isSolving, setIsSolving] = useState(false);
  const [solveError, setSolveError] = useState<string | null>(null);

  function handleSelectUnit(unit: UnitKey) {
    setActiveUnit(unit);
    setActiveProblem(PRESET_PROBLEMS[unit]);
    setSolveError(null);
  }

  function handleSaveToNotebook(problem: SolvedProblem) {
    setSavedNotebook((prev) => {
      const alreadySaved = prev.some((item) => item.problem.id === problem.id);
      if (alreadySaved) return prev;
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      });
      return [
        {
          id: `nb-${Date.now()}`,
          savedAt: dateStr,
          examTrack,
          problem,
        },
        ...prev,
      ];
    });
  }

  function handleToggleChapter(chapterId: string) {
    setChapters((prev) =>
      prev.map((ch) => (ch.id === chapterId ? { ...ch, completed: !ch.completed } : ch)),
    );
  }

  async function solveTextAndNavigate(
    promptText: string,
    unitHint?: UnitKey,
    unitLabel?: string,
    image?: { mimeType: string; data: string; dataUrl: string },
  ): Promise<boolean> {
    if (unitHint && PRESET_PROBLEMS[unitHint]) {
      setActiveUnit(unitHint);
      setActiveProblem(PRESET_PROBLEMS[unitHint]);
      setSolveError(null);
      setActiveSection('solver');
      return true;
    }

    const trimmed = normalizePhysicsInput(promptText.trim());
    if (!trimmed && !image) {
      setSolveError('Please enter a physics problem or attach a diagram image.');
      return false;
    }

    setActiveSection('solver');
    setIsSolving(true);
    setSolveError(null);

    try {
      let data: {
        error?: string;
        chapterMeta?: string;
        cleanStatement?: string;
        highlightedTerms?: string[];
        parameters?: { label: string; value: string; isTarget?: boolean }[];
        governingSystem?: string;
        examBadge?: string;
        steps?: { stepLabel: string; principle: string; explanation: string; equation: string }[];
        conceptBreakdown?: string;
        examPitfall?: string;
        finalAnswer?: string;
      } | null = null;
      let lastOk = false;

      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch('/api/solve', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            problem: trimmed,
            examTrack,
            unitHint: unitLabel || 'NCERT Physics Curriculum',
            image: image ? { mimeType: image.mimeType, data: image.data } : undefined,
          }),
        });
        const rawText = await response.text();
        try {
          data = JSON.parse(rawText);
          lastOk = response.ok;
          break;
        } catch {
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
          throw new Error(
            'The server is still warming up or your session expired. Please refresh the page and try again.',
          );
        }
      }

      if (!lastOk || !data) {
        throw new Error(data?.error || 'Failed to derive solution.');
      }

      setActiveProblem({
        id: `custom-${Date.now()}`,
        unitKey: activeUnit,
        unitTitle: unitLabel || 'Custom Curriculum Problem',
        chapterMeta: data.chapterMeta || 'CURRICULUM • PHYSICS',
        cleanStatement: data.cleanStatement?.startsWith('"')
          ? data.cleanStatement
          : `"${data.cleanStatement || trimmed || 'Diagram-based Physics Problem'}"`,
        highlightedTerms: Array.isArray(data.highlightedTerms) ? data.highlightedTerms : [],
        parameters: Array.isArray(data.parameters) ? data.parameters : [],
        governingSystem: data.governingSystem || '',
        examBadge: data.examBadge || `${examTrack === 'neet' ? 'NEET UG' : 'JEE Main'} • Core`,
        steps: Array.isArray(data.steps) ? data.steps : [],
        conceptBreakdown: data.conceptBreakdown || '',
        examPitfall: data.examPitfall || '',
        finalAnswer: data.finalAnswer || '',
        diagramImage: image?.dataUrl,
      });
      return true;
    } catch (err) {
      setSolveError(err instanceof Error ? err.message : 'Unable to solve physics problem.');
      return false;
    } finally {
      setIsSolving(false);
    }
  }

  function handleSolveChapterSample(chapter: CurriculumChapter) {
    void solveTextAndNavigate(chapter.sampleProblem, chapter.unitKey, chapter.title);
  }

  function handleSolveFormulaProblem(formula: FormulaItem) {
    void solveTextAndNavigate(formula.samplePrompt, undefined, formula.unit);
  }

  function handleCompleteTest(score: number, total: number) {
    const entry = {
      score,
      total,
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    };
    setLastMockScore(entry);
    try {
      localStorage.setItem(STORAGE_MOCK_KEY, JSON.stringify(entry));
    } catch {
      // ignore
    }
  }

  const isSavedInNotebook = savedNotebook.some((item) => item.problem.id === activeProblem.id);
  const license = getStoredLicense();
  const licenseStatus = isLicenseExpired(license);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-dark-surface text-dark-on-surface font-body antialiased">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        class11Progress={class11Progress}
        class12Progress={class12Progress}
        savedCount={savedNotebook.length}
        onOpenLicenseModal={() => setShowLicenseModal(true)}
        onOpenContactModal={() => setShowContactModal(true)}
        onOpenDeveloperAlertsModal={() => setShowDeveloperAlertsModal(true)}
        pendingAlertsCount={pendingAlertsCount}
      />

      <main className="flex-1 min-w-0 p-gutter-lg lg:p-gutter-xl">
        <ExpiryAlertBanner
          onOpenModal={() => setShowLicenseModal(true)}
          onOpenContactModal={() => setShowContactModal(true)}
        />

        {activeSection === 'solver' && (
          <SolverWorkspace
            activeUnit={activeUnit}
            onSelectUnit={handleSelectUnit}
            examTrack={examTrack}
            onSelectExamTrack={setExamTrack}
            activeProblem={activeProblem}
            onSolveCustomProblem={(text, unitLabel, image) =>
              solveTextAndNavigate(text, undefined, unitLabel, image)
            }
            isSolving={isSolving}
            solveError={solveError}
            onClearError={() => setSolveError(null)}
            onSaveToNotebook={handleSaveToNotebook}
            isSavedInNotebook={isSavedInNotebook}
          />
        )}

        {activeSection === 'hub' && (
          <StudyHub
            examTrack={examTrack}
            class11Progress={class11Progress}
            class12Progress={class12Progress}
            chapters={chapters}
            savedNotebook={savedNotebook}
            lastMockScore={lastMockScore}
            onNavigate={setActiveSection}
            onLoadProblem={(problem, unitKey) => {
              if (unitKey) setActiveUnit(unitKey);
              setActiveProblem(problem);
              setSolveError(null);
              setActiveSection('solver');
            }}
            onRemoveSaved={(id) =>
              setSavedNotebook((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}

        {activeSection === 'curriculum' && (
          <CurriculumView
            chapters={chapters}
            examTrack={examTrack}
            onToggleChapter={handleToggleChapter}
            onSolveChapterSample={handleSolveChapterSample}
          />
        )}

        {activeSection === 'formulas' && (
          <FormulaSheetsView onSolveFormulaProblem={handleSolveFormulaProblem} />
        )}

        {activeSection === 'mock-tests' && (
          <MockTestsView examTrack={examTrack} onCompleteTest={handleCompleteTest} />
        )}
      </main>

      {/* Access Control & Time-Restricted License Modal */}
      {showLicenseModal && (
        <AccessLockModal
          key={licenseVersion}
          isForcedModal={licenseStatus.expired}
          onClose={() => {
            if (!licenseStatus.expired) {
              setShowLicenseModal(false);
            }
          }}
          onOpenContactModal={() => setShowContactModal(true)}
          onLicenseUpdated={() => {
            setLicenseVersion((v) => v + 1);
            const updatedLicense = getStoredLicense();
            if (!isLicenseExpired(updatedLicense).expired) {
              setShowLicenseModal(false);
            }
          }}
        />
      )}

      {/* Student Contact Developer Modal */}
      <ContactDeveloperModal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onAlertSent={() => {
          void fetchAlertsCount();
        }}
      />

      {/* Developer Real-Time Alerts Inbox Modal */}
      <DeveloperAlertsInboxModal
        isOpen={showDeveloperAlertsModal}
        onClose={() => {
          setShowDeveloperAlertsModal(false);
          void fetchAlertsCount();
        }}
        onLicenseGranted={() => {
          setLicenseVersion((v) => v + 1);
          void fetchAlertsCount();
        }}
      />
    </div>
  );
}
