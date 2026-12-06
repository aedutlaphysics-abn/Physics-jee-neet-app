import { useState } from 'react';
import { FORMULA_SHEETS } from '../data/curriculumData';
import type { FormulaItem } from '../types/physics';
import { PhysicsText } from './PhysicsText';

interface FormulaSheetsViewProps {
  onSolveFormulaProblem: (formula: FormulaItem) => void;
}

const UNITS = [
  'All Units',
  'Rotational Mechanics',
  'Thermodynamics',
  'Electrodynamics',
  'Modern Physics',
  'Mathematics',
];

export function FormulaSheetsView({ onSolveFormulaProblem }: FormulaSheetsViewProps) {
  const [selectedUnit, setSelectedUnit] = useState('All Units');
  const [query, setQuery] = useState('');

  const filtered = FORMULA_SHEETS.filter((item) => {
    const matchesUnit = selectedUnit === 'All Units' || item.unit === selectedUnit;
    const matchesQuery =
      !query.trim() ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.expression.toLowerCase().includes(query.toLowerCase()) ||
      item.unit.toLowerCase().includes(query.toLowerCase());
    return matchesUnit && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-md heatmap-text tabular-nums">
              QUICK REVISION • DIMENSIONAL CHECKS
            </span>
            <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
              Formula Sheets
            </h1>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formula or symbol..."
            aria-label="Search formula sheets"
            className="px-gutter-md py-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none focus:border-dark-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant">
          {UNITS.map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setSelectedUnit(unit)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap ${
                selectedUnit === unit
                  ? 'heatmap-gradient text-dark-surface-container-lowest'
                  : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              {unit}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-md heatmap-text tabular-nums">
                  CLASS {item.classLevel} • {item.unit.toUpperCase()}
                </span>
                <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                  {item.dimension}
                </span>
              </div>

              <h2 className="font-headline text-title-lg text-dark-on-surface">{item.title}</h2>

              <div className="p-gutter-md rounded bg-dark-surface-container-lowest border heatmap-ring">
                <code className="font-mono text-title-md heatmap-text tabular-nums break-words">
                  <PhysicsText text={item.expression} />
                </code>
              </div>

              <p className="font-body text-body-md text-dark-on-surface-variant">
                <strong className="text-dark-on-surface">Variables:</strong>{' '}
                <PhysicsText text={item.variables} />
              </p>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                <strong className="heatmap-text-red">Exam Tip:</strong>{' '}
                <PhysicsText text={item.examTip} />
              </p>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
              <span className="font-body text-body-md text-dark-on-surface-variant truncate">
                {item.samplePrompt}
              </span>
              <button
                type="button"
                onClick={() => onSolveFormulaProblem(item)}
                className="px-gutter-md py-gutter-xs rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Derive Example
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
