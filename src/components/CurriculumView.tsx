import { useState } from 'react';
import type { CurriculumChapter, ExamTrack } from '../types/physics';
import { PhysicsText } from './PhysicsText';

interface CurriculumViewProps {
  chapters: CurriculumChapter[];
  examTrack: ExamTrack;
  onToggleChapter: (id: string) => void;
  onSolveChapterSample: (chapter: CurriculumChapter) => void;
}

export function CurriculumView({
  chapters,
  examTrack,
  onToggleChapter,
  onSolveChapterSample,
}: CurriculumViewProps) {
  const [classFilter, setClassFilter] = useState<'all' | 11 | 12>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = chapters.filter((ch) => {
    const matchesClass = classFilter === 'all' || ch.classLevel === classFilter;
    const matchesQuery =
      !searchQuery.trim() ||
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.chapterNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-md heatmap-text tabular-nums">
            NCERT CLASS 11 &amp; 12 • {examTrack === 'neet' ? 'NEET UG' : 'JEE MAIN'} WEIGHTAGE
          </span>
          <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
            Physics Curriculum Tracker
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex items-center p-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant gap-gutter-xs">
            {(['all', 11, 12] as const).map((lvl) => (
              <button
                key={String(lvl)}
                type="button"
                onClick={() => setClassFilter(lvl)}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                  classFilter === lvl
                    ? 'heatmap-gradient text-dark-surface-container-lowest'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {lvl === 'all' ? 'All Classes' : `Class ${lvl}`}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter chapters..."
            aria-label="Filter curriculum chapters"
            className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none focus:border-dark-primary"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {filtered.map((ch) => (
          <article
            key={ch.id}
            className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-md heatmap-text tabular-nums">
                  {ch.chapterNumber} • CLASS {ch.classLevel}
                </span>
                <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                  {examTrack === 'neet' ? `NEET ${ch.neetWeightage}` : `JEE ${ch.jeeWeightage}`} ·{' '}
                  {ch.topicsCount} topics
                </span>
              </div>

              <h2 className="font-headline text-title-lg text-dark-on-surface">{ch.title}</h2>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                <PhysicsText text={ch.sampleProblem} />
              </p>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
              <button
                type="button"
                onClick={() => onToggleChapter(ch.id)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border font-label text-label-md transition-colors whitespace-nowrap ${
                  ch.completed
                    ? 'bg-dark-secondary-container border-dark-secondary text-dark-on-secondary-container'
                    : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {ch.completed ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span>{ch.completed ? 'Completed' : 'Mark Complete'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSolveChapterSample(ch)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  calculate
                </span>
                <span>Solve in Workspace</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
