import React, { useMemo, useState } from 'react';
import { VARIANTS_2D, Point2D } from '../data/variants';
import { solveTriangle2D } from '../math/triangle2d';
import { Canvas2D } from './Canvas2D';
import { StepNotebookCard, ViewMode } from './StepNotebookCard';
import { DrillPanel, DrillQuestion } from './DrillPanel';
import { Copy, Check, AlertCircle } from 'lucide-react';

interface Triangle2DViewProps {
  masteredIds: string[];
  onToggleMastered: (id: string) => void;
  onDrillSolved: (id: string) => void;
}

export const Triangle2DView: React.FC<Triangle2DViewProps> = ({
  masteredIds,
  onToggleMastered,
  onDrillSolved,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<number>(5);
  const [isCustom, setIsCustom] = useState(false);
  const [A, setA] = useState<Point2D>(VARIANTS_2D[0].A);
  const [B, setB] = useState<Point2D>(VARIANTS_2D[0].B);
  const [C, setC] = useState<Point2D>(VARIANTS_2D[0].C);
  const [draftInputs, setDraftInputs] = useState({
    ax: String(VARIANTS_2D[0].A.x),
    ay: String(VARIANTS_2D[0].A.y),
    bx: String(VARIANTS_2D[0].B.x),
    by: String(VARIANTS_2D[0].B.y),
    cx: String(VARIANTS_2D[0].C.x),
    cy: String(VARIANTS_2D[0].C.y),
  });
  const [inputError, setInputError] = useState('');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [copiedFull, setCopiedFull] = useState(false);

  const solution = useMemo(() => solveTriangle2D(A, B, C), [A, B, C]);

  const handleVariantChange = (id: number) => {
    const found = VARIANTS_2D.find((v) => v.id === id);
    if (!found) return;
    setSelectedVariantId(id);
    setIsCustom(false);
    setA(found.A);
    setB(found.B);
    setC(found.C);
    setDraftInputs({
      ax: String(found.A.x),
      ay: String(found.A.y),
      bx: String(found.B.x),
      by: String(found.B.y),
      cx: String(found.C.x),
      cy: String(found.C.y),
    });
    setInputError('');
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const nums = Object.values(draftInputs).map((s) => Number(s.trim().replace(',', '.')));
    if (nums.some((n) => !Number.isFinite(n))) {
      setInputError('Все координаты должны быть числами.');
      return;
    }
    const [ax, ay, bx, by, cx, cy] = nums;
    setA({ x: ax, y: ay });
    setB({ x: bx, y: by });
    setC({ x: cx, y: cy });
    setIsCustom(true);
    setInputError('');
  };

  const drillQuestions: DrillQuestion[] = useMemo(() => {
    return [
      {
        id: `2d-vec-ab-${A.x}-${B.x}`,
        label: `1) Найди координаты вектора AB для A(${A.x}; ${A.y}) и B(${B.x}; ${B.y}):`,
        hint: `Из координат конца B вычитаем координаты начала A: x = ${B.x} - (${A.x}), y = ${B.y} - (${A.y}).`,
        signTrapHint: 'Ты вычел наоборот (A - B)! Вектор AB = (x_B - x_A; y_B - y_A).',
        fields: [
          { key: 'x', prompt: 'Координата x вектора AB', expected: solution.abVector.x, tolerance: 0.01 },
          { key: 'y', prompt: 'Координата y вектора AB', expected: solution.abVector.y, tolerance: 0.01 },
        ],
      },
      {
        id: `2d-len-ab-${A.x}-${B.x}`,
        label: `2) Чему равен квадрат длины стороны AB (число под корнем |AB|²)?`,
        hint: `Возведи в квадрат координаты вектора AB (${solution.abVector.x}; ${solution.abVector.y}) и сложи: (${solution.abVector.x})² + (${solution.abVector.y})².`,
        fields: [
          { key: 'len2', prompt: 'Число под корнем (|AB|²)', expected: solution.abLengthSq, tolerance: 0.01 },
        ],
      },
      {
        id: `2d-mid-e-${B.x}-${C.x}`,
        label: `3) Найди координаты середины E стороны BC для B(${B.x}; ${B.y}) и C(${C.x}; ${C.y}):`,
        hint: `Сложи одноимённые координаты и подели на 2: x_E = (${B.x} + ${C.x})/2, y_E = (${B.y} + ${C.y})/2.`,
        fields: [
          { key: 'ex', prompt: 'x_E', expected: solution.E.x, tolerance: 0.01 },
          { key: 'ey', prompt: 'y_E', expected: solution.E.y, tolerance: 0.01 },
        ],
      },
      {
        id: `2d-dot-b-${A.x}-${B.x}-${C.x}`,
        label: `4) Посчитай скалярное произведение векторов BA · BC (из вершины B!):`,
        hint: `Сначала найди BA = A - B = (${solution.baVector.x}; ${solution.baVector.y}) и BC = C - B = (${solution.bcVector.x}; ${solution.bcVector.y}), потом x₁·x₂ + y₁·y₂.`,
        fields: [
          { key: 'dot', prompt: 'BA · BC', expected: solution.dotBA_BC, tolerance: 0.01 },
        ],
      },
    ];
  }, [A, B, C, solution]);

  const fullNotebookText = useMemo(() => {
    const header = [
      `Задание № 1.${isCustom ? '' : ` Вариант ${selectedVariantId}.`}`,
      `Дано: ΔABC, A(${A.x}; ${A.y}), B(${B.x}; ${B.y}), C(${C.x}; ${C.y}).`,
      `Найти: 1) |AB|; 2) ур-я AB, BC и k_AB, k_BC; 3) ∠B; 4) медиану AE; 5) высоту CD и |CD|; 6) прямую C || AB; 7) чертёж.`,
      ``,
      `Решение:`,
    ];
    const body = solution.steps.flatMap((s) => [...s.notebookLines, '']);
    return [...header, ...body].join('\n');
  }, [A, B, C, isCustom, selectedVariantId, solution]);

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(fullNotebookText);
      setCopiedFull(true);
      setTimeout(() => setCopiedFull(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Variant & Coordinate Control Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Задание № 1 · Треугольник ABC на плоскости
            </h2>
            <p className="text-xs text-slate-500">
              Выбери свой вариант из листочка или вбей любые координаты с контрольной
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
              <span>Вариант с фото:</span>
              <select
                aria-label="Выбор варианта Задания 1"
                value={isCustom ? 'custom' : selectedVariantId}
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    handleVariantChange(Number(e.target.value));
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {VARIANTS_2D.map((v) => (
                  <option key={v.id} value={v.id}>
                    № {v.id} · A({v.A.x}; {v.A.y}), B({v.B.x}; {v.B.y}), C({v.C.x}; {v.C.y})
                  </option>
                ))}
                {isCustom && <option value="custom">Свой вариант</option>}
              </select>
            </label>

            <button
              type="button"
              onClick={handleCopyFull}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedFull ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Весь чистовик скопирован
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Скопировать всю задачу в тетрадь
                </>
              )}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleApplyCustom}
          className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-slate-100 items-end"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Точка A (x; y)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="A x"
                type="text"
                value={draftInputs.ax}
                onChange={(e) => setDraftInputs((p) => ({ ...p, ax: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
              <input
                aria-label="A y"
                type="text"
                value={draftInputs.ay}
                onChange={(e) => setDraftInputs((p) => ({ ...p, ay: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Точка B (x; y)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="B x"
                type="text"
                value={draftInputs.bx}
                onChange={(e) => setDraftInputs((p) => ({ ...p, bx: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
              <input
                aria-label="B y"
                type="text"
                value={draftInputs.by}
                onChange={(e) => setDraftInputs((p) => ({ ...p, by: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-700">Точка C (x; y)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="C x"
                type="text"
                value={draftInputs.cx}
                onChange={(e) => setDraftInputs((p) => ({ ...p, cx: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
              <input
                aria-label="C y"
                type="text"
                value={draftInputs.cy}
                onChange={(e) => setDraftInputs((p) => ({ ...p, cy: e.target.value }))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Пересчитать свои точки
          </button>
        </form>

        {(inputError || solution.isDegenerate) && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-center gap-2 text-xs text-red-900">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              {inputError ||
                'Внимание: эти три точки лежат на одной прямой и не образуют треугольник. Проверь координаты.'}
            </span>
          </div>
        )}
      </section>

      {/* Main Two-Column Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-20">
          <Canvas2D solution={solution} activeStep={activeStep} />
          <DrillPanel
            title="Тренировка: набей руку на своих числах"
            questions={drillQuestions}
            onQuestionSolved={onDrillSolved}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
            <span className="text-xs font-semibold text-slate-600">
              Режим показа решений (7 пунктов)
            </span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Разбор + Тетрадь' },
                  { id: 'explain', label: 'Только объяснение' },
                  { id: 'notebook', label: 'Только в тетрадь' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === m.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {solution.steps.map((step) => {
            const masteryKey = `2d-${step.id}`;
            return (
              <StepNotebookCard
                key={step.id}
                {...step}
                viewMode={viewMode}
                isActive={activeStep === step.number}
                isMastered={masteredIds.includes(masteryKey)}
                onSelect={() => setActiveStep(step.number)}
                onToggleMastered={() => onToggleMastered(masteryKey)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
