import { Fragment, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, DragEvent } from 'react';
import { UNIT_METADATA, UNIT_PYQS } from '../data/curriculumData';
import type { ExamTrack, SolvedProblem, UnitKey } from '../types/physics';
import { normalizePhysicsInput } from '../utils/normalizePhysicsSpeech';
import { PhysicsText } from './PhysicsText';
import { PresetDiagram } from './PresetDiagram';
import { PyqPracticeModal } from './PyqPracticeModal';

interface AttachedDiagram {
  mimeType: string;
  data: string;
  dataUrl: string;
  name: string;
}

interface SolverWorkspaceProps {
  activeUnit: UnitKey;
  onSelectUnit: (unit: UnitKey) => void;
  examTrack: ExamTrack;
  onSelectExamTrack: (track: ExamTrack) => void;
  activeProblem: SolvedProblem;
  onSolveCustomProblem: (
    text: string,
    unitLabel?: string,
    image?: { mimeType: string; data: string; dataUrl: string },
  ) => Promise<boolean>;
  isSolving: boolean;
  solveError: string | null;
  onClearError: () => void;
  onSaveToNotebook: (problem: SolvedProblem) => void;
  isSavedInNotebook: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

function renderHighlightedStatement(statement: string, terms: string[]) {
  if (!terms || terms.length === 0) {
    return <PhysicsText text={statement} />;
  }

  const validTerms = terms.filter((t) => t && statement.includes(t));
  if (validTerms.length === 0) {
    return <PhysicsText text={statement} />;
  }

  const escaped = validTerms
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = statement.split(regex);
  const lastTerm = validTerms[validTerms.length - 1];

  return (
    <>
      {parts.map((part, idx) => {
        if (!validTerms.includes(part)) {
          return <PhysicsText key={idx} text={part} />;
        }
        const isFinalHighlight = part === lastTerm;
        return (
          <span
            key={idx}
            className={
              isFinalHighlight
                ? 'font-mono text-mono-md px-gutter-xs rounded heatmap-gradient text-dark-surface-container-lowest inline-block mx-0.5'
                : 'font-mono text-mono-md px-gutter-xs rounded bg-dark-surface-container-highest heatmap-text border border-dark-outline inline-block mx-0.5'
            }
          >
            <PhysicsText text={part} />
          </span>
        );
      })}
    </>
  );
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SolverWorkspace({
  activeUnit,
  onSelectUnit,
  examTrack,
  onSelectExamTrack,
  activeProblem,
  onSolveCustomProblem,
  isSolving,
  solveError,
  onClearError,
  onSaveToNotebook,
  isSavedInNotebook,
}: SolverWorkspaceProps) {
  const [isListening, setIsListening] = useState(true);
  const [liveDictationActive, setLiveDictationActive] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(14);
  const [isEditingProblem, setIsEditingProblem] = useState(false);
  const [draftProblemText, setDraftProblemText] = useState(
    activeProblem.cleanStatement.replace(/^"|"$/g, ''),
  );
  const [attachedDiagram, setAttachedDiagram] = useState<AttachedDiagram | null>(null);
  const [diagramError, setDiagramError] = useState<string | null>(null);
  const [isPyqOpen, setIsPyqOpen] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftProblemText(activeProblem.cleanStatement.replace(/^"|"$/g, ''));
  }, [activeProblem]);

  useEffect(() => {
    if (!liveDictationActive) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [liveDictationActive]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup stop errors
        }
      }
    };
  }, []);

  function loadDiagramFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setDiagramError('Please select a PNG, JPG, or WEBP diagram image.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setDiagramError('Diagram image must be under 6 MB.');
      return;
    }
    setDiagramError(null);
    onClearError();
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) return;
      const base64 = dataUrl.slice(commaIdx + 1);
      setAttachedDiagram({
        mimeType: file.type,
        data: base64,
        dataUrl,
        name: file.name || 'diagram.png',
      });
      setDraftProblemText((prev) => {
        const currentClean = activeProblem.cleanStatement.replace(/^"|"$/g, '').trim();
        return prev.trim() === currentClean ? '' : prev;
      });
      setIsEditingProblem(true);
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) loadDiagramFile(file);
    e.target.value = '';
  }

  function handlePaste(e: ClipboardEvent<HTMLElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          loadDiagramFile(file);
          break;
        }
      }
    }
  }

  function handleDrop(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      loadDiagramFile(file);
    }
  }

  async function solveCustomProblem(textToSolve: string) {
    const ok = await onSolveCustomProblem(
      textToSolve,
      UNIT_METADATA[activeUnit].shortTopic,
      attachedDiagram
        ? {
            mimeType: attachedDiagram.mimeType,
            data: attachedDiagram.data,
            dataUrl: attachedDiagram.dataUrl,
          }
        : undefined,
    );
    if (ok) {
      setIsEditingProblem(false);
      setAttachedDiagram(null);
    }
  }

  function handleMicToggle() {
    if (liveDictationActive) {
      setLiveDictationActive(false);
      setIsListening(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setIsListening((prev) => !prev);
      setIsEditingProblem(true);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';
      setElapsedSeconds(0);
      setLiveDictationActive(true);
      setIsListening(true);
      onClearError();

      let latestTranscript = '';
      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        latestTranscript = normalizePhysicsInput(combined.trim());
        if (latestTranscript) {
          setDraftProblemText(latestTranscript);
          setIsEditingProblem(true);
        }
      };

      recognition.onerror = () => {
        setLiveDictationActive(false);
        setIsListening(false);
        setIsEditingProblem(true);
      };

      recognition.onend = () => {
        setLiveDictationActive(false);
        if (latestTranscript) {
          void solveCustomProblem(latestTranscript);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setLiveDictationActive(false);
      setIsListening((prev) => !prev);
      setIsEditingProblem(true);
    }
  }

  const displayedBadge = activeProblem.examBadge.includes('•')
    ? `${examTrack === 'neet' ? 'NEET UG' : 'JEE Main'} • ${activeProblem.examBadge.split('•')[1].trim()}`
    : `${examTrack === 'neet' ? 'NEET UG' : 'JEE Main'} • High Yield`;

  const statusText = isSolving
    ? 'DERIVING SOLUTION • ANALYZING'
    : liveDictationActive
      ? 'LISTENING • SPEAK PHYSICS OR MATH PROBLEM'
      : isListening
        ? 'LIVE VOICE • 98% CONFIDENCE'
        : 'PAUSED • CLICK MICROPHONE';

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-gutter-lg">
      {/* Header & Curriculum Selector Bar */}
      <header className="flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-md heatmap-text tabular-nums">
                NEET UG &amp; JEE MAIN • FULL CURRICULUM
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
              Physics Problem Solver
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Exam Track Switcher */}
            <div
              className="inline-flex items-center p-gutter-xs rounded bg-dark-surface-container-low border border-dark-outline-variant gap-gutter-xs"
              role="group"
              aria-label="Exam track"
            >
              <button
                type="button"
                onClick={() => onSelectExamTrack('jee')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  examTrack === 'jee'
                    ? 'heatmap-gradient text-dark-surface-container-lowest'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                JEE Main
              </button>
              <button
                type="button"
                onClick={() => onSelectExamTrack('neet')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  examTrack === 'neet'
                    ? 'heatmap-gradient text-dark-surface-container-lowest'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                NEET UG
              </button>
            </div>

            {/* Save to Notebook CTA */}
            <button
              type="button"
              onClick={() => onSaveToNotebook(activeProblem)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-lg transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isSavedInNotebook ? 'bookmark_added' : 'bookmark_add'}
              </span>
              <span>{isSavedInNotebook ? 'Saved to Notebook' : 'Save to Notebook'}</span>
            </button>
          </div>
        </div>

        {/* Curriculum Unit Ribbon */}
        <div
          className="flex flex-wrap items-center gap-gutter-xs p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant"
          role="group"
          aria-label="Curriculum unit filter"
        >
          {(Object.keys(UNIT_METADATA) as UnitKey[]).map((key) => {
            const isCurrentUnit = activeUnit === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onSelectUnit(key);
                  onClearError();
                  setIsEditingProblem(false);
                }}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  isCurrentUnit
                    ? 'heatmap-gradient text-dark-surface-container-lowest'
                    : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {UNIT_METADATA[key].label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Asymmetric 5 / 7 Split Workspace */}
      <section
        aria-label="Voice input and structured solution workspace"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
      >
        {/* LEFT 5 COLUMNS: Voice Input Trigger + Instant Transcribed Input */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Robust Voice-Input Trigger Card */}
          <section
            aria-label="Voice input trigger"
            className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col items-center gap-gutter-md"
          >
            <div className="w-full flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-md heatmap-text tabular-nums">{statusText}</span>
              <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                {formatTimer(elapsedSeconds)}
              </span>
            </div>

            {/* Central Mic Button + Heat-Map Waveform */}
            <div className="w-full flex items-center justify-center gap-gutter-md py-gutter-xs">
              <svg
                className={`w-24 h-12 ${!isListening && !liveDictationActive ? 'wave-paused' : ''}`}
                viewBox="0 0 96 48"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heatmap-wave-l" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="55%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
                <rect className="wave-bar" style={{ animationDelay: '0.0s' }} x="4" y="12" width="4" height="24" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.15s' }} x="16" y="6" width="4" height="36" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.3s' }} x="28" y="14" width="4" height="20" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.45s' }} x="40" y="4" width="4" height="40" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.2s' }} x="52" y="10" width="4" height="28" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.35s' }} x="64" y="2" width="4" height="44" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.1s' }} x="76" y="8" width="4" height="32" rx="2" fill="url(#heatmap-wave-l)" />
                <rect className="wave-bar" style={{ animationDelay: '0.4s' }} x="88" y="12" width="4" height="24" rx="2" fill="url(#heatmap-wave-l)" />
              </svg>

              <button
                type="button"
                onClick={handleMicToggle}
                aria-pressed={isListening}
                aria-label="Toggle voice input"
                className="w-16 h-16 rounded-full heatmap-gradient text-dark-surface-container-lowest flex items-center justify-center border-2 heatmap-ring transition-opacity duration-150 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary shrink-0"
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  {isListening ? 'mic' : 'mic_off'}
                </span>
              </button>

              <svg
                className={`w-24 h-12 ${!isListening && !liveDictationActive ? 'wave-paused' : ''}`}
                viewBox="0 0 96 48"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heatmap-wave-r" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="45%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
                <rect className="wave-bar" style={{ animationDelay: '0.2s' }} x="4" y="8" width="4" height="32" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.4s' }} x="16" y="14" width="4" height="20" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.1s' }} x="28" y="10" width="4" height="28" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.35s' }} x="40" y="4" width="4" height="40" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.15s' }} x="52" y="12" width="4" height="24" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.45s' }} x="64" y="8" width="4" height="32" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.25s' }} x="76" y="2" width="4" height="44" rx="2" fill="url(#heatmap-wave-r)" />
                <rect className="wave-bar" style={{ animationDelay: '0.05s' }} x="88" y="10" width="4" height="28" rx="2" fill="url(#heatmap-wave-r)" />
              </svg>
            </div>
          </section>

          {/* Instant Transcribed Input Panel */}
          <article className="flex-1 p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined heatmap-text" aria-hidden="true">
                    graphic_eq
                  </span>
                  <h2 className="font-headline text-title-lg text-dark-on-surface">
                    Transcribed Input
                  </h2>
                </div>
                <span className="font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                  {activeProblem.chapterMeta}
                </span>
              </header>

              {/* Spoken Transcript + Custom Problem Input + Diagram Attachment */}
              <div
                onPaste={handlePaste}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-dark-on-surface-variant">
                    SPOKEN PROBLEM STATEMENT
                  </span>
                  <div className="flex items-center gap-gutter-md">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="hidden"
                      aria-label="Attach question diagram image"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 font-label text-label-md text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        add_photo_alternate
                      </span>
                      <span>Attach Diagram</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProblem((prev) => !prev);
                        setDiagramError(null);
                        onClearError();
                      }}
                      className="inline-flex items-center gap-1 font-label text-label-md heatmap-text hover:opacity-80 transition-opacity whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {isEditingProblem ? 'close' : 'edit_note'}
                      </span>
                      <span>{isEditingProblem ? 'Cancel' : 'Edit / Custom'}</span>
                    </button>
                  </div>
                </div>

                {isEditingProblem ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void solveCustomProblem(draftProblemText);
                    }}
                    className="flex flex-col gap-gutter-sm pt-gutter-xs"
                  >
                    <textarea
                      value={draftProblemText}
                      onChange={(e) => setDraftProblemText(e.target.value)}
                      rows={3}
                      placeholder="Type, paste text/diagram (Ctrl+V), or attach an image (Physics, Trigonometry, Geometry, Progressions, Calculus)..."
                      className="w-full rounded bg-dark-surface-container-lowest border border-dark-outline p-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary resize-y"
                    />

                    {attachedDiagram && (
                      <div className="p-gutter-sm rounded bg-dark-surface-container-lowest border border-dark-outline flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-mono text-mono-md heatmap-text truncate">
                            ATTACHED DIAGRAM • {attachedDiagram.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAttachedDiagram(null)}
                            className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-error shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                        <img
                          src={attachedDiagram.dataUrl}
                          alt="Attached physics problem diagram"
                          referrerPolicy="no-referrer"
                          className="w-full max-h-48 object-contain rounded bg-dark-surface-container"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectUnit(activeUnit);
                          setIsEditingProblem(false);
                          setAttachedDiagram(null);
                          setDiagramError(null);
                          onClearError();
                        }}
                        className="font-label text-label-md text-dark-on-surface-variant hover:text-dark-on-surface"
                      >
                        Reset to Unit Preset
                      </button>
                      <button
                        type="submit"
                        disabled={isSolving}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded heatmap-gradient text-dark-surface-container-lowest font-label text-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          calculate
                        </span>
                        <span>{isSolving ? 'Deriving...' : 'Derive Solution'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="font-body text-body-lg text-dark-on-surface text-pretty">
                    {renderHighlightedStatement(
                      activeProblem.cleanStatement,
                      activeProblem.highlightedTerms,
                    )}
                  </p>
                )}

                {!isEditingProblem && (activeProblem.diagramImage || activeProblem.id.startsWith('preset-')) && (
                  <div className="mt-gutter-xs p-gutter-sm rounded bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      REFERENCE VECTOR DIAGRAM
                    </span>
                    {activeProblem.diagramImage ? (
                      <img
                        src={activeProblem.diagramImage}
                        alt="Question diagram"
                        referrerPolicy="no-referrer"
                        className="w-full max-h-48 object-contain rounded bg-dark-surface-container"
                      />
                    ) : (
                      activeProblem.unitKey && <PresetDiagram unitKey={activeProblem.unitKey} />
                    )}
                  </div>
                )}

                {(diagramError || solveError) && (
                  <div className="mt-gutter-xs p-gutter-sm rounded bg-dark-error-container border border-dark-error text-dark-on-error-container font-body text-body-md">
                    {diagramError || solveError}
                  </div>
                )}
              </div>

              {/* Extracted Variables & Boundary Conditions */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-dark-on-surface-variant">
                  GIVEN PARAMETERS &amp; CONSTRAINTS
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  {activeProblem.parameters.map((param, idx) => (
                    <div
                      key={idx}
                      className="p-gutter-sm rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-gutter-sm"
                    >
                      <span className="font-body text-body-md text-dark-on-surface-variant">
                        <PhysicsText text={param.label} />
                      </span>
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          param.isTarget ? 'heatmap-text-red' : 'heatmap-text'
                        }`}
                      >
                        <PhysicsText text={param.value} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Governing Equations Strip */}
            <footer className="p-gutter-md rounded bg-dark-surface-container-lowest border heatmap-ring flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-label text-label-md heatmap-text">GOVERNING SYSTEM</span>
                <span className="font-mono text-mono-md text-dark-on-surface tabular-nums break-words">
                  <PhysicsText text={activeProblem.governingSystem} />
                </span>
              </div>
              <span className="material-symbols-outlined heatmap-text shrink-0" aria-hidden="true">
                check_circle
              </span>
            </footer>
          </article>
        </div>

        {/* RIGHT 7 COLUMNS: Expanded, Highly Structured Solution Pathway */}
        <article className="lg:col-span-7 h-full p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined heatmap-text-red text-headline-md"
                  aria-hidden="true"
                >
                  calculate
                </span>
                <div className="flex flex-col">
                  <h2 className="font-headline text-headline-md text-dark-on-surface">
                    Generated Solution Pathway
                  </h2>
                  <span className="font-body text-body-md text-dark-on-surface-variant">
                    Structured mathematical derivation &amp; verification
                  </span>
                </div>
              </div>
              <span
                role="status"
                className="px-gutter-sm py-gutter-xs rounded-full heatmap-gradient text-dark-surface-container-lowest font-label text-label-md whitespace-nowrap"
              >
                {displayedBadge}
              </span>
            </header>

            {/* 4-Step Mathematical Derivation */}
            {isSolving ? (
              <div className="flex flex-col gap-gutter-sm">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant animate-pulse flex flex-col gap-gutter-xs"
                  >
                    <div className="h-4 w-56 rounded bg-dark-surface-container-highest" />
                    <div className="h-4 w-full rounded bg-dark-surface-container-high" />
                    <div className="h-4 w-2/3 rounded bg-dark-surface-container-highest" />
                  </div>
                ))}
              </div>
            ) : (
              <ol className="flex flex-col gap-gutter-sm">
                {activeProblem.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="p-gutter-md rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-md heatmap-text tabular-nums">
                        {step.stepLabel}
                      </span>
                      <span className="font-label text-label-md text-dark-on-surface-variant shrink-0">
                        <PhysicsText text={step.principle} />
                      </span>
                    </div>
                    {step.explanation && (
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        <PhysicsText text={step.explanation} />
                      </p>
                    )}
                    <code className="font-mono text-mono-md text-dark-on-surface tabular-nums break-words">
                      <PhysicsText text={step.equation} />
                    </code>
                  </li>
                ))}
              </ol>
            )}

            {/* Structured 2-Column Concept Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
              <div className="p-gutter-md rounded bg-dark-surface-container-high border border-dark-outline-variant flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined heatmap-text text-title-md"
                    aria-hidden="true"
                  >
                    lightbulb
                  </span>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    Concept Breakdown
                  </h3>
                </div>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  <PhysicsText text={activeProblem.conceptBreakdown} />
                </p>
              </div>

              <div className="p-gutter-md rounded bg-dark-surface-container-high border border-dark-outline-variant flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="material-symbols-outlined heatmap-text-red text-title-md"
                    aria-hidden="true"
                  >
                    warning
                  </span>
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    Exam Pitfall &amp; Units
                  </h3>
                </div>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  <PhysicsText text={activeProblem.examPitfall} />
                </p>
              </div>
            </div>
          </div>

          {/* Final Answer Banner & 10 Replicas Drill */}
          <footer className="p-gutter-lg rounded-xl heatmap-gradient text-dark-surface-container-lowest shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border border-white/20 relative overflow-hidden">
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col gap-gutter-xs z-10">
              <div className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-md tracking-wider">FINAL VERIFIED RESULT</span>
              </div>
              <span className="font-mono text-headline-md tabular-nums font-bold">
                <PhysicsText text={activeProblem.finalAnswer} />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsPyqOpen(true)}
              className="z-10 inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-lg bg-white text-slate-900 font-label text-label-lg shadow-md hover:bg-slate-100 hover:scale-[1.02] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-blue-600" aria-hidden="true">
                quiz
              </span>
              <span>Practice 10 Similar Replicas (JEE &amp; NEET)</span>
            </button>
          </footer>
        </article>
      </section>

      <PyqPracticeModal
        key={`${activeUnit}-${examTrack}-${isPyqOpen ? 'open' : 'closed'}`}
        isOpen={isPyqOpen}
        onClose={() => setIsPyqOpen(false)}
        topicTitle={UNIT_METADATA[activeUnit].shortTopic}
        examTrack={examTrack}
        initialQuestions={UNIT_PYQS[activeUnit]}
      />
    </div>
  );
}
