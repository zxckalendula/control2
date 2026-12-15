import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from 'lucide-react';

export interface DrillQuestion {
  id: string;
  label: string;
  hint: string;
  fields: {
    key: string;
    prompt: string;
    expected: number;
    tolerance?: number;
  }[];
  signTrapHint?: string;
}

interface DrillPanelProps {
  title: string;
  questions: DrillQuestion[];
  onQuestionSolved: (questionId: string) => void;
}

export const DrillPanel: React.FC<DrillPanelProps> = ({
  title,
  questions,
  onQuestionSolved,
}) => {
  const [idx, setIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const q = questions[idx] || questions[0];

  useEffect(() => {
    setInputs({});
    setStatus('idle');
    setShowHint(false);
    setErrorMsg('');
  }, [idx, questions]);

  if (!q) return null;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of q.fields) {
      const raw = (inputs[f.key] ?? '').trim().replace(',', '.');
      if (raw === '') {
        setStatus('wrong');
        setErrorMsg('Заполни все поля перед проверкой.');
        return;
      }
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        setStatus('wrong');
        setErrorMsg('Введи обычное число (например, -3 или 3.5).');
        return;
      }
      const tol = f.tolerance ?? 0.05;
      if (Math.abs(parsed - f.expected) > tol) {
        setStatus('wrong');
        if (Math.abs(parsed + f.expected) <= tol && f.expected !== 0) {
          setErrorMsg(
            q.signTrapHint ||
              'Число по модулю верное, но знак перепутан! Проверь, из конца ли ты вычитаешь начало (Конец − Начало).'
          );
        } else {
          setErrorMsg(`Не сходится в поле «${f.prompt}». Нажми «Подсказка», если застрял.`);
        }
        return;
      }
    }
    setStatus('correct');
    setErrorMsg('');
    onQuestionSolved(q.id);
  };

  const handleFillAnswer = () => {
    const filled: Record<string, string> = {};
    for (const f of q.fields) {
      filled[f.key] = String(Number(f.expected.toFixed(2)));
    }
    setInputs(filled);
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">
            Задание {idx + 1} из {questions.length} · Введи числа сам, чтобы набить руку
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`w-7 h-7 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                i === idx
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm font-medium text-slate-900">{q.label}</p>

      <form onSubmit={handleCheck} className="flex flex-col gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-end">
          {q.fields.map((f) => (
            <label key={f.key} className="flex flex-col gap-1 text-xs text-slate-600">
              <span className="font-medium text-slate-700">{f.prompt}</span>
              <input
                type="text"
                inputMode="decimal"
                value={inputs[f.key] ?? ''}
                onChange={(e) => {
                  setInputs((prev) => ({ ...prev, [f.key]: e.target.value }));
                  setStatus('idle');
                }}
                placeholder="Например: 3 или -2.5"
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Проверить ответ
          </button>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            {showHint ? 'Скрыть подсказку' : 'Подсказка'}
          </button>
          <button
            type="button"
            onClick={handleFillAnswer}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Показать числа
          </button>
        </div>
      </form>

      {showHint && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          <span className="font-semibold text-slate-900">Куда смотреть: </span>
          {q.hint}
        </div>
      )}

      {status === 'correct' && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 flex items-center justify-between gap-2 text-xs text-emerald-900"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Верно! Всё сошлось.
          </span>
          {idx < questions.length - 1 && (
            <button
              type="button"
              onClick={() => setIdx((i) => i + 1)}
              className="px-2.5 py-1 rounded bg-emerald-600 text-white font-medium hover:bg-emerald-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              Следующий шаг →
            </button>
          )}
        </div>
      )}

      {status === 'wrong' && (
        <div
          role="status"
          className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs text-red-900"
        >
          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </section>
  );
};
