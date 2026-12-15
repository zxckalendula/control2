import React, { useMemo, useState } from 'react';
import { ComplexNum, formatComplex, solveComplexPair, solveComplexQuadratic } from '../math/complex';
import { ArgandCanvas } from './ArgandCanvas';
import { DrillPanel, DrillQuestion } from './DrillPanel';
import { BookOpen, Copy, Check } from 'lucide-react';

interface ComplexViewProps {
  onDrillSolved: (id: string) => void;
}

export const ComplexView: React.FC<ComplexViewProps> = ({ onDrillSolved }) => {
  const [z1, setZ1] = useState<ComplexNum>({ re: 3, im: 4 });
  const [z2, setZ2] = useState<ComplexNum>({ re: 1, im: -2 });
  const [powerN, setPowerN] = useState(3);
  const [activeOpIdx, setActiveOpIdx] = useState(0);

  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(2);
  const [qc, setQc] = useState(5);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const steps = useMemo(() => solveComplexPair(z1, z2, powerN), [z1, z2, powerN]);
  const quad = useMemo(() => solveComplexQuadratic(qa, qb, qc), [qa, qb, qc]);

  const activeResult = steps[activeOpIdx]?.resultPoint;

  const drillQuestions: DrillQuestion[] = useMemo(() => {
    const prodRe = z1.re * z2.re - z1.im * z2.im;
    const prodIm = z1.re * z2.im + z1.im * z2.re;
    const denom = z2.re * z2.re + z2.im * z2.im;
    return [
      {
        id: `cx-mul-${z1.re}-${z1.im}-${z2.re}-${z2.im}`,
        label: `1) Перемножь z₁ = ${formatComplex(z1)} и z₂ = ${formatComplex(z2)} (помни, что i² = -1):`,
        hint: `(${z1.re})(${z2.re}) - (${z1.im})(${z2.im}) это действительная часть; (${z1.re})(${z2.im}) + (${z1.im})(${z2.re}) это коэффициент при i.`,
        fields: [
          { key: 're', prompt: 'Число a (без i)', expected: prodRe, tolerance: 0.01 },
          { key: 'im', prompt: 'Число b (при i)', expected: prodIm, tolerance: 0.01 },
        ],
      },
      {
        id: `cx-denom-${z2.re}-${z2.im}`,
        label: `2) При делении z₁ / z₂ какой знаменатель получится после умножения на сопряжённое?`,
        hint: `(c + di)(c - di) = c² + d² = (${z2.re})² + (${z2.im})².`,
        fields: [{ key: 'den', prompt: 'Знаменатель c² + d²', expected: denom, tolerance: 0.01 }],
      },
      {
        id: `cx-mod-${z1.re}-${z1.im}`,
        label: `3) Найди квадрат модуля |z₁|² для z₁ = ${formatComplex(z1)}:`,
        hint: `|z₁|² = a² + b² = (${z1.re})² + (${z1.im})².`,
        fields: [
          { key: 'r2', prompt: '|z₁|²', expected: z1.re * z1.re + z1.im * z1.im, tolerance: 0.01 },
        ],
      },
    ];
  }, [z1, z2]);

  const handleCopy = async (idx: number, lines: string[]) => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Inputs */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Комплексные числа · Базовый минимум на контрольную
            </h2>
            <p className="text-xs text-slate-500">
              Главное правило: i² = -1. Всё остальное — обычная алгебра 8 класса + формула сопряжённого.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Пример 1: 3+4i и 1-2i', z1: { re: 3, im: 4 }, z2: { re: 1, im: -2 } },
              { label: 'Пример 2: -1+i и 2+i', z1: { re: -1, im: 1 }, z2: { re: 2, im: 1 } },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setZ1(p.z1);
                  setZ2(p.z2);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Число z₁ = a + bi</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-500">
                a (Re)
                <input
                  type="number"
                  value={z1.re}
                  onChange={(e) => setZ1((p) => ({ ...p, re: Number(e.target.value) || 0 }))}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900"
                />
              </label>
              <label className="text-xs text-slate-500">
                b (Im)
                <input
                  type="number"
                  value={z1.im}
                  onChange={(e) => setZ1((p) => ({ ...p, im: Number(e.target.value) || 0 }))}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Число z₂ = c + di</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-500">
                c (Re)
                <input
                  type="number"
                  value={z2.re}
                  onChange={(e) => setZ2((p) => ({ ...p, re: Number(e.target.value) || 0 }))}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900"
                />
              </label>
              <label className="text-xs text-slate-500">
                d (Im)
                <input
                  type="number"
                  value={z2.im}
                  onChange={(e) => setZ2((p) => ({ ...p, im: Number(e.target.value) || 0 }))}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Степень n для z₁ⁿ (Муавр)</span>
            <label className="text-xs text-slate-500">
              Степень n (от 2 до 8)
              <input
                type="number"
                min={2}
                max={8}
                value={powerN}
                onChange={(e) => setPowerN(Math.max(2, Math.min(8, Number(e.target.value) || 2)))}
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900"
              />
            </label>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-20">
          <ArgandCanvas
            z1={z1}
            z2={z2}
            result={activeResult}
            resultLabel={`Пункт ${activeOpIdx + 1}`}
          />
          <DrillPanel
            title="Тренировка по комплексным числам"
            questions={drillQuestions}
            onQuestionSolved={onDrillSolved}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Quick cheat-sheet for powers of i */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
              Шпаргалка по степеням i (повторяются каждые 4 шага!)
            </h3>
            <p className="font-mono text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              i¹ = i   ·   i² = -1   ·   i³ = -i   ·   i⁴ = 1   ⇒   Чтобы найти iⁿ, раздели n на 4 и возьми остаток!
            </p>
          </div>

          {steps.map((st, idx) => (
            <article
              key={st.title}
              onClick={() => setActiveOpIdx(idx)}
              className={`bg-white border rounded-xl p-4 flex flex-col gap-3 cursor-pointer transition-colors ${
                activeOpIdx === idx ? 'border-sky-500 ring-1 ring-sky-200' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="text-xs text-slate-500 font-mono mb-0.5">
                  Действие {idx + 1} · {st.formula}
                </div>
                <h4 className="text-base font-semibold text-slate-900">{st.title}</h4>
                <p className="mt-1 font-mono text-sm text-sky-800 bg-sky-50/70 border border-sky-100 rounded-lg px-2.5 py-1 inline-block">
                  {st.summary}
                </p>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                <strong className="text-slate-900">На пальцах: </strong>
                {st.beginnerNote}
              </p>

              <ul className="font-mono text-xs sm:text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col gap-1 tabular-nums">
                {st.stepsText.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>

              <div className="rounded-lg border border-slate-300 overflow-hidden">
                <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                    В тетрадь
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(idx, st.notebookLines);
                    }}
                    className="text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        Скопировано
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Копировать
                      </>
                    )}
                  </button>
                </div>
                <pre className="notebook-sheet p-3 font-mono text-xs sm:text-sm text-slate-900 whitespace-pre-wrap">
                  {st.notebookLines.join('\n')}
                </pre>
              </div>
            </article>
          ))}

          {/* Quadratic with negative discriminant */}
          <article className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
            <div>
              <h4 className="text-base font-semibold text-slate-900">
                Квадратное уравнение с отрицательным дискриминантом (D &lt; 0)
              </h4>
              <p className="text-xs text-slate-500">
                Если дискриминант меньше нуля — не пиши «корней нет»! Замени √(-N) на i√N.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 max-w-sm">
              <label className="text-xs text-slate-600">
                a (при x²)
                <input
                  type="number"
                  value={qa}
                  onChange={(e) => setQa(Number(e.target.value) || 1)}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-sm"
                />
              </label>
              <label className="text-xs text-slate-600">
                b (при x)
                <input
                  type="number"
                  value={qb}
                  onChange={(e) => setQb(Number(e.target.value) || 0)}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-sm"
                />
              </label>
              <label className="text-xs text-slate-600">
                c (свободн.)
                <input
                  type="number"
                  value={qc}
                  onChange={(e) => setQc(Number(e.target.value) || 0)}
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-sm"
                />
              </label>
            </div>
            <p className="font-mono text-sm text-sky-800 bg-sky-50 border border-sky-100 rounded-lg px-3 py-1.5 inline-block">
              {quad.rootsText}
            </p>
            <pre className="notebook-sheet border border-slate-200 rounded-lg p-3 font-mono text-xs sm:text-sm text-slate-900 whitespace-pre-wrap">
              {quad.notebookLines.join('\n')}
            </pre>
          </article>
        </div>
      </div>
    </div>
  );
};
