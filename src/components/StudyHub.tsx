import { PRESET_PROBLEMS, UNIT_METADATA } from '../data/curriculumData';
import type {
  CurriculumChapter,
  ExamTrack,
  NavSection,
  SavedNotebookItem,
  SolvedProblem,
  UnitKey,
} from '../types/physics';
import { PhysicsText } from './PhysicsText';

interface StudyHubProps {
  examTrack: ExamTrack;
  class11Progress: number;
  class12Progress: number;
  chapters: CurriculumChapter[];
  savedNotebook: SavedNotebookItem[];
  lastMockScore: { score: number; total: number; date: string } | null;
  onNavigate: (section: NavSection) => void;
  onLoadProblem: (problem: SolvedProblem, unitKey?: UnitKey) => void;
  onRemoveSaved: (id: string) => void;
}

export function StudyHub({
  examTrack,
  class11Progress,
  class12Progress,
  chapters,
  savedNotebook,
  lastMockScore,
  onNavigate,
  onLoadProblem,
  onRemoveSaved,
}: StudyHubProps) {
  const completedCount = chapters.filter((c) => c.completed).length;

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-md heatmap-text tabular-nums">
            {examTrack === 'neet' ? 'NEET UG' : 'JEE MAIN'} • STUDENT WORKSPACE
          </span>
          <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
            Study Hub
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('solver')}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            mic
          </span>
          <span>Open Problem Solver</span>
        </button>
      </header>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-dark-on-surface-variant">
            CLASS 11 MASTERY
          </span>
          <span className="font-mono text-headline-lg heatmap-text tabular-nums">
            {class11Progress}%
          </span>
          <span className="font-body text-body-md text-dark-on-surface-variant">
            Mechanics, Waves &amp; Thermal
          </span>
        </div>

        <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-dark-on-surface-variant">
            CLASS 12 MASTERY
          </span>
          <span className="font-mono text-headline-lg heatmap-text tabular-nums">
            {class12Progress}%
          </span>
          <span className="font-body text-body-md text-dark-on-surface-variant">
            Electrodynamics, Optics &amp; Atoms
          </span>
        </div>

        <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-dark-on-surface-variant">
            CHAPTERS COMPLETED
          </span>
          <span className="font-mono text-headline-lg text-dark-on-surface tabular-nums">
            {completedCount} / {chapters.length}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-left font-label text-label-md heatmap-text hover:opacity-80"
          >
            Update Checklist →
          </button>
        </div>

        <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-dark-on-surface-variant">
            LAST MOCK SPRINT
          </span>
          <span className="font-mono text-headline-lg text-dark-on-surface tabular-nums">
            {lastMockScore ? `${lastMockScore.score}/${lastMockScore.total}` : 'Not Attempted'}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('mock-tests')}
            className="text-left font-label text-label-md heatmap-text hover:opacity-80"
          >
            {lastMockScore ? 'Retake Timed Test →' : 'Start 10-Question Test →'}
          </button>
        </div>
      </section>

      {/* Main Split: Quick Unit Launch + Saved Notebook */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Saved Notebook */}
        <article className="lg:col-span-7 p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined heatmap-text" aria-hidden="true">
                bookmarks
              </span>
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                Saved Physics Notebook
              </h2>
            </div>
            <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
              {savedNotebook.length} {savedNotebook.length === 1 ? 'ENTRY' : 'ENTRIES'}
            </span>
          </header>

          {savedNotebook.length === 0 ? (
            <div className="p-gutter-lg rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col items-start gap-gutter-sm">
              <p className="font-body text-body-md text-dark-on-surface-variant">
                No derivations saved yet. Click &ldquo;Save to Notebook&rdquo; in the Problem
                Solver to archive high-yield derivations here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('solver')}
                className="px-gutter-md py-gutter-xs rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-md"
              >
                Go to Solver
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {savedNotebook.map((entry) => (
                <div
                  key={entry.id}
                  className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-md heatmap-text tabular-nums">
                      {entry.problem.chapterMeta} · {entry.examTrack.toUpperCase()}
                    </span>
                    <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                      {entry.savedAt}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-dark-on-surface line-clamp-2">
                    <PhysicsText text={entry.problem.cleanStatement} />
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-dark-outline-variant">
                    <code className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                      <PhysicsText text={entry.problem.finalAnswer} />
                    </code>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(entry.id)}
                        className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-error transition-colors"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadProblem(entry.problem, entry.problem.unitKey)}
                        className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface font-label text-label-md hover:border-dark-outline transition-colors whitespace-nowrap"
                      >
                        Open Derivation
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        {/* High-Yield Unit Launchers */}
        <article className="lg:col-span-5 p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-md">
          <header className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
            <span className="material-symbols-outlined heatmap-text-red" aria-hidden="true">
              bolt
            </span>
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              High-Yield Presets
            </h2>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {(Object.keys(UNIT_METADATA) as UnitKey[]).map((key) => {
              const preset = PRESET_PROBLEMS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onLoadProblem(preset, key)}
                  className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-outline text-left transition-colors flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-dark-on-surface">
                      {UNIT_METADATA[key].label}
                    </span>
                    <span className="font-mono text-mono-md heatmap-text tabular-nums">
                      {preset.chapterMeta}
                    </span>
                  </div>
                  <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                    <PhysicsText text={preset.finalAnswer} />
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}
