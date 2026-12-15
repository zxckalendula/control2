import React, { useMemo, useState } from 'react';
import { VARIANTS_3D, Point3D } from '../data/variants';
import { solvePyramid3D } from '../math/pyramid3d';
import { Canvas3D } from './Canvas3D';
import { StepNotebookCard, ViewMode } from './StepNotebookCard';
import { DrillPanel, DrillQuestion } from './DrillPanel';
import { Copy, Check, AlertCircle } from 'lucide-react';

interface Pyramid3DViewProps {
  masteredIds: string[];
  onToggleMastered: (id: string) => void;
  onDrillSolved: (id: string) => void;
}

export const Pyramid3DView: React.FC<Pyramid3DViewProps> = ({
  masteredIds,
  onToggleMastered,
  onDrillSolved,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<number>(1);
  const [isCustom, setIsCustom] = useState(false);
  const [A, setA] = useState<Point3D>(VARIANTS_3D[0].A);
  const [B, setB] = useState<Point3D>(VARIANTS_3D[0].B);
  const [C, setC] = useState<Point3D>(VARIANTS_3D[0].C);
  const [D, setD] = useState<Point3D>(VARIANTS_3D[0].D);

  const [draft, setDraft] = useState({
    ax: String(VARIANTS_3D[0].A.x), ay: String(VARIANTS_3D[0].A.y), az: String(VARIANTS_3D[0].A.z),
    bx: String(VARIANTS_3D[0].B.x), by: String(VARIANTS_3D[0].B.y), bz: String(VARIANTS_3D[0].B.z),
    cx: String(VARIANTS_3D[0].C.x), cy: String(VARIANTS_3D[0].C.y), cz: String(VARIANTS_3D[0].C.z),
    dx: String(VARIANTS_3D[0].D.x), dy: String(VARIANTS_3D[0].D.y), dz: String(VARIANTS_3D[0].D.z),
  });
  const [inputError, setInputError] = useState('');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [copiedFull, setCopiedFull] = useState(false);

  const solution = useMemo(() => solvePyramid3D(A, B, C, D), [A, B, C, D]);

  const handleVariantChange = (id: number) => {
    const v = VARIANTS_3D.find((item) => item.id === id);
    if (!v) return;
    setSelectedVariantId(id);
    setIsCustom(false);
    setA(v.A);
    setB(v.B);
    setC(v.C);
    setD(v.D);
    setDraft({
      ax: String(v.A.x), ay: String(v.A.y), az: String(v.A.z),
      bx: String(v.B.x), by: String(v.B.y), bz: String(v.B.z),
      cx: String(v.C.x), cy: String(v.C.y), cz: String(v.C.z),
      dx: String(v.D.x), dy: String(v.D.y), dz: String(v.D.z),
    });
    setInputError('');
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parse = (s: string) => Number(s.trim().replace(',', '.'));
    const vals = [
      parse(draft.ax), parse(draft.ay), parse(draft.az),
      parse(draft.bx), parse(draft.by), parse(draft.bz),
      parse(draft.cx), parse(draft.cy), parse(draft.cz),
      parse(draft.dx), parse(draft.dy), parse(draft.dz),
    ];
    if (vals.some((n) => !Number.isFinite(n))) {
      setInputError('Все 12 координат должны быть корректными числами.');
      return;
    }
    setA({ x: vals[0], y: vals[1], z: vals[2] });
    setB({ x: vals[3], y: vals[4], z: vals[5] });
    setC({ x: vals[6], y: vals[7], z: vals[8] });
    setD({ x: vals[9], y: vals[10], z: vals[11] });
    setIsCustom(true);
    setInputError('');
  };

  const drillQuestions: DrillQuestion[] = useMemo(() => {
    return [
      {
        id: `3d-vecs-${A.x}-${B.x}-${D.x}`,
        label: `1) Найди координаты вектора AD для A(${A.x}; ${A.y}; ${A.z}) и D(${D.x}; ${D.y}; ${D.z}):`,
        hint: `Из координат конца D вычитаем координаты начала A: (${D.x} - (${A.x}); ${D.y} - (${A.y}); ${D.z} - (${A.z})).`,
        signTrapHint: 'Перепутан порядок! Для вектора AD всегда вычитаем D − A.',
        fields: [
          { key: 'x', prompt: 'x вектора AD', expected: solution.vecAD.x, tolerance: 0.01 },
          { key: 'y', prompt: 'y вектора AD', expected: solution.vecAD.y, tolerance: 0.01 },
          { key: 'z', prompt: 'z вектора AD', expected: solution.vecAD.z, tolerance: 0.01 },
        ],
      },
      {
        id: `3d-normal-${A.x}-${B.x}-${C.x}`,
        label: `2) Посчитай векторное произведение n₀ = [AB × AC] (первый шаг для плоскости и площади):`,
        hint: `AB = (${solution.vecAB.x}; ${solution.vecAB.y}; ${solution.vecAB.z}), AC = (${solution.vecAC.x}; ${solution.vecAC.y}; ${solution.vecAC.z}). n_x = y1·z2 - z1·y2, n_y = -(x1·z2 - z1·x2), n_z = x1·y2 - y1·x2.`,
        fields: [
          { key: 'nx', prompt: 'n_x', expected: solution.rawNormal.x, tolerance: 0.01 },
          { key: 'ny', prompt: 'n_y', expected: solution.rawNormal.y, tolerance: 0.01 },
          { key: 'nz', prompt: 'n_z', expected: solution.rawNormal.z, tolerance: 0.01 },
        ],
      },
      {
        id: `3d-vol-${A.x}-${D.x}`,
        label: `3) Посчитай смешанное произведение (AB, AC, AD) = n₀ · AD (до деления на 6):`,
        hint: `Перемножь координаты n₀ (${solution.rawNormal.x}; ${solution.rawNormal.y}; ${solution.rawNormal.z}) и AD (${solution.vecAD.x}; ${solution.vecAD.y}; ${solution.vecAD.z}) и сложи.`,
        fields: [
          { key: 'mix', prompt: '(AB, AC, AD)', expected: solution.mixedProduct, tolerance: 0.01 },
        ],
      },
    ];
  }, [A, B, C, D, solution]);

  const fullNotebookText = useMemo(() => {
    const header = [
      `Задание № 2.${isCustom ? '' : ` Вариант ${selectedVariantId}.`}`,
      `Дано: пирамида ABCD, A(${A.x}; ${A.y}; ${A.z}), B(${B.x}; ${B.y}; ${B.z}), C(${C.x}; ${C.y}; ${C.z}), D(${D.x}; ${D.y}; ${D.z}).`,
      ``,
      `Решение:`,
    ];
    const body = solution.steps.flatMap((s) => [...s.notebookLines, '']);
    return [...header, ...body].join('\n');
  }, [A, B, C, D, isCustom, selectedVariantId, solution]);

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
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Задание № 2 · Пирамида ABCD в пространстве
            </h2>
            <p className="text-xs text-slate-500">
              Все 10 пунктов с фото: от угла между рёбрами до точки пересечения высоты с гранью
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
              <span>Вариант с фото:</span>
              <select
                aria-label="Выбор варианта Задания 2"
                value={isCustom ? 'custom' : selectedVariantId}
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    handleVariantChange(Number(e.target.value));
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {VARIANTS_3D.map((v) => (
                  <option key={v.id} value={v.id}>
                    № {v.id} · A({v.A.x},{v.A.y},{v.A.z}) B({v.B.x},{v.B.y},{v.B.z})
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
                  Скопировать всю задачу
                </>
              )}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleApplyCustom}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 pt-3 border-t border-slate-100 items-end"
        >
          {(
            [
              { label: 'Точка A (x, y, z)', kx: 'ax', ky: 'ay', kz: 'az' },
              { label: 'Точка B (x, y, z)', kx: 'bx', ky: 'by', kz: 'bz' },
              { label: 'Точка C (x, y, z)', kx: 'cx', ky: 'cy', kz: 'cz' },
              { label: 'Точка D (x, y, z)', kx: 'dx', ky: 'dy', kz: 'dz' },
            ] as const
          ).map((pt) => (
            <div key={pt.label} className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-700">{pt.label}</span>
              <div className="grid grid-cols-3 gap-1.5">
                {([pt.kx, pt.ky, pt.kz] as const).map((k) => (
                  <input
                    key={k}
                    aria-label={k}
                    type="text"
                    value={draft[k]}
                    onChange={(e) => setDraft((p) => ({ ...p, [k]: e.target.value }))}
                    className="px-2 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
                  />
                ))}
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Применить свои точки
          </button>
        </form>

        {(inputError || solution.isBaseDegenerate || solution.isCoplanar) && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-center gap-2 text-xs text-red-900">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              {inputError ||
                (solution.isBaseDegenerate
                  ? 'Точки A, B, C лежат на одной прямой — грань ABC вырождена.'
                  : 'Все 4 точки лежат в одной плоскости (объём пирамиды = 0).')}
            </span>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-20">
          <Canvas3D solution={solution} activeStep={activeStep} />
          <DrillPanel
            title="Тренировка по 3D пирамиде"
            questions={drillQuestions}
            onQuestionSolved={onDrillSolved}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
            <span className="text-xs font-semibold text-slate-600">
              Режим показа (10 пунктов)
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
            const masteryKey = `3d-${step.id}`;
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
