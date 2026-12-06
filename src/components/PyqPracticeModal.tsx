import { useState } from 'react';
import type { ExamTrack, PyqQuestion } from '../types/physics';
import { PhysicsText } from './PhysicsText';

interface PyqPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  topicTitle: string;
  examTrack: ExamTrack;
  initialQuestions: PyqQuestion[];
}

export function PyqPracticeModal({
  isOpen,
  onClose,
  topicTitle,
  examTrack,
  initialQuestions,
}: PyqPracticeModalProps) {
  const [questions, setQuestions] = useState<PyqQuestion[]>(initialQuestions);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce((acc, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  async function handleGenerateFreshPyqs() {
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      let data: { error?: string; questions?: PyqQuestion[] } | null = null;
      let lastOk = false;

      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch('/api/pyqs', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: topicTitle, examTrack }),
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
        throw new Error(data?.error || 'Unable to generate PYQs right now.');
      }
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setSelectedAnswers({});
      } else {
        throw new Error('No questions returned from generator.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load fresh PYQs.');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pyq-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden">
        {/* Modal Header */}
        <div className="p-gutter-lg border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md bg-dark-surface-container-lowest">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-md heatmap-text tabular-nums">
              {examTrack === 'neet' ? 'NEET UG' : 'JEE MAIN'} • 10 SIMILAR REPLICAS
            </span>
            <h2 id="pyq-modal-title" className="font-headline text-headline-md text-dark-on-surface">
              {topicTitle} Practice Drill
            </h2>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
              Score: <strong className="heatmap-text">{correctCount}</strong>/{questions.length}
              {answeredCount > 0 ? ` (${answeredCount} answered)` : ''}
            </span>
            <button
              type="button"
              onClick={handleGenerateFreshPyqs}
              disabled={isGenerating}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface font-label text-label-md hover:border-dark-outline transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                refresh
              </span>
              <span>{isGenerating ? 'Generating...' : 'Fresh AI Set'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close practice modal"
              className="w-9 h-9 rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Questions Body */}
        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
          {errorMessage && (
            <div className="p-gutter-md rounded bg-dark-error-container text-dark-on-error-container border border-dark-error font-body text-body-md flex items-center justify-between gap-gutter-sm">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="font-label text-label-md underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {questions.map((q, qIdx) => {
            const picked = selectedAnswers[q.id];
            const hasAnswered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-md heatmap-text tabular-nums">
                    QUESTION 0{qIdx + 1}
                  </span>
                  <span className="font-label text-label-md text-dark-on-surface-variant">
                    {q.examTag}
                  </span>
                </div>

                <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                  <PhysicsText text={q.prompt} />
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs pt-gutter-xs">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isRightOption = q.correctIndex === optIdx;
                    let optionClass =
                      'bg-dark-surface-container-high border-dark-outline-variant text-dark-on-surface hover:border-dark-outline';

                    if (hasAnswered) {
                      if (isRightOption) {
                        optionClass =
                          'bg-dark-secondary-container border-dark-secondary text-dark-on-secondary-container';
                      } else if (isPicked && !isRightOption) {
                        optionClass =
                          'bg-dark-error-container border-dark-error text-dark-on-error-container';
                      } else {
                        optionClass =
                          'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface-variant opacity-75';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`p-gutter-sm rounded border text-left font-body text-body-md transition-colors flex items-center gap-gutter-sm ${optionClass}`}
                      >
                        <span className="font-mono text-mono-md shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="min-w-0">
                          <PhysicsText text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div className="p-gutter-sm rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-xs">
                    <span
                      className={`font-label text-label-md ${
                        isCorrect ? 'text-dark-secondary' : 'heatmap-text-red'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'} — Solution Note
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      <PhysicsText text={q.explanation} />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
