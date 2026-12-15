import React, { useState } from 'react';
import { Check, Copy, BookOpen, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export type ViewMode = 'all' | 'explain' | 'notebook';

interface StepNotebookCardProps {
  id: string;
  number: number;
  title: string;
  summaryResult: string;
  formulaTitle: string;
  formulaTex: string;
  beginnerNote: string;
  stepsText: string[];
  notebookLines: string[];
  warningNote?: string;
  viewMode: ViewMode;
  isActive: boolean;
  isMastered: boolean;
  onSelect: () => void;
  onToggleMastered: () => void;
}

export const StepNotebookCard: React.FC<StepNotebookCardProps> = ({
  number,
  title,
  summaryResult,
  formulaTitle,
  formulaTex,
  beginnerNote,
  stepsText,
  notebookLines,
  warningNote,
  viewMode,
  isActive,
  isMastered,
  onSelect,
  onToggleMastered,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(notebookLines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <article
      className={`rounded-xl border transition-colors bg-white ${
        isActive ? 'border-sky-500 ring-1 ring-sky-200' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div
        onClick={onSelect}
        className="p-4 flex flex-wrap items-start justify-between gap-3 cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-mono font-semibold text-sky-700 tabular-nums">
              Пункт {number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formulaTitle}</span>
            {isMastered && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Разобрано
                </span>
              </>
            )}
          </div>
          <h4 className="text-base font-semibold text-slate-900">{title}</h4>
          <p className="mt-1 font-mono text-sm text-sky-800 bg-sky-50/70 border border-sky-100 rounded-lg px-2.5 py-1.5 inline-block max-w-full overflow-x-auto tabular-nums">
            {summaryResult}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMastered();
            }}
            aria-label={`Отметить пункт ${number} как разобранный`}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isMastered
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isMastered ? 'Разобрано ✓' : 'Понятно'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((v) => !v);
            }}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Свернуть' : 'Развернуть'} пункт ${number}`}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100 flex flex-col gap-3">
          {warningNote && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-2.5 text-sm text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>{warningNote}</p>
            </div>
          )}

          {(viewMode === 'all' || viewMode === 'explain') && (
            <div className="flex flex-col gap-2.5">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <p className="text-xs font-semibold text-slate-500 mb-1">Формула</p>
                <p className="font-mono text-sm text-slate-900 break-words">{formulaTex}</p>
              </div>

              <div className="text-sm text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">На пальцах: </span>
                {beginnerNote}
              </div>

              <ul className="flex flex-col gap-1.5 text-sm text-slate-700 font-mono bg-slate-50/60 border border-slate-200 rounded-lg p-3 tabular-nums">
                {stepsText.map((line, idx) => (
                  <li key={idx} className="whitespace-pre-wrap break-words leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(viewMode === 'all' || viewMode === 'notebook') && (
            <div className="rounded-lg border border-slate-300 overflow-hidden">
              <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                  Как записать в тетрадь
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-xs font-medium text-slate-700 hover:text-sky-700 inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Скопировано
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Копировать
                    </>
                  )}
                </button>
              </div>
              <pre className="notebook-sheet p-3.5 font-mono text-xs sm:text-sm text-slate-900 whitespace-pre-wrap break-words leading-6 tabular-nums">
                {notebookLines.join('\n')}
              </pre>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
