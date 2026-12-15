import React, { useMemo, useState } from 'react';
import { Triangle2DSolution } from '../math/triangle2d';
import { formatNumber } from '../math/fractions';

interface Canvas2DProps {
  solution: Triangle2DSolution;
  activeStep: number;
}

export const Canvas2D: React.FC<Canvas2DProps> = ({ solution, activeStep }) => {
  const [showMedian, setShowMedian] = useState(true);
  const [showAltitude, setShowAltitude] = useState(true);
  const [showParallel, setShowParallel] = useState(true);

  const width = 560;
  const height = 440;
  const pad = 42;

  const bounds = useMemo(() => {
    const pts = [solution.A, solution.B, solution.C, solution.E, solution.D, { x: 0, y: 0 }];
    let minX = Math.min(...pts.map((p) => p.x));
    let maxX = Math.max(...pts.map((p) => p.x));
    let minY = Math.min(...pts.map((p) => p.y));
    let maxY = Math.max(...pts.map((p) => p.y));

    const spanX = Math.max(4, maxX - minX);
    const spanY = Math.max(4, maxY - minY);
    const span = Math.max(spanX, spanY) + 3;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    minX = Math.floor(cx - span / 2);
    maxX = Math.ceil(cx + span / 2);
    minY = Math.floor(cy - span / 2);
    maxY = Math.ceil(cy + span / 2);
    return { minX, maxX, minY, maxY };
  }, [solution]);

  const scale = useMemo(() => {
    const sx = (width - pad * 2) / (bounds.maxX - bounds.minX);
    const sy = (height - pad * 2) / (bounds.maxY - bounds.minY);
    return Math.min(sx, sy);
  }, [bounds]);

  const toPx = (x: number, y: number) => {
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    return {
      px: width / 2 + (x - cx) * scale,
      py: height / 2 - (y - cy) * scale,
    };
  };

  const pA = toPx(solution.A.x, solution.A.y);
  const pB = toPx(solution.B.x, solution.B.y);
  const pC = toPx(solution.C.x, solution.C.y);
  const pE = toPx(solution.E.x, solution.E.y);
  const pD = toPx(solution.D.x, solution.D.y);
  const pO = toPx(0, 0);

  // Extended parallel line through C parallel to AB
  const abLen = Math.hypot(solution.abVector.x, solution.abVector.y) || 1;
  const ux = solution.abVector.x / abLen;
  const uy = solution.abVector.y / abLen;
  const par1 = toPx(solution.C.x - ux * 10, solution.C.y - uy * 10);
  const par2 = toPx(solution.C.x + ux * 10, solution.C.y + uy * 10);

  // Extension of AB if D lies outside segment AB
  const abDot =
    (solution.D.x - solution.A.x) * solution.abVector.x +
    (solution.D.y - solution.A.y) * solution.abVector.y;
  const abSq = solution.abLengthSq || 1;
  const tD = abDot / abSq;
  const dOutsideAB = tD < -0.001 || tD > 1.001;
  const extFrom = tD < 0 ? pA : pB;

  // Grid ticks
  const xTicks: number[] = [];
  for (let x = bounds.minX; x <= bounds.maxX; x++) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = bounds.minY; y <= bounds.maxY; y++) yTicks.push(y);

  // Right angle marker at D between CD and AB
  const rightAnglePath = useMemo(() => {
    const cdLen = Math.hypot(solution.C.x - solution.D.x, solution.C.y - solution.D.y);
    if (cdLen < 1e-6) return '';
    const size = 0.35;
    const vx = (solution.C.x - solution.D.x) / cdLen;
    const vy = (solution.C.y - solution.D.y) / cdLen;
    // Perpendicular along AB towards A or B
    const dirSign = tD > 0.5 ? -1 : 1;
    const ax = ux * dirSign;
    const ay = uy * dirSign;
    const q1 = toPx(solution.D.x + ax * size, solution.D.y + ay * size);
    const q2 = toPx(solution.D.x + (ax + vx) * size, solution.D.y + (ay + vy) * size);
    const q3 = toPx(solution.D.x + vx * size, solution.D.y + vy * size);
    return `M ${q1.px} ${q1.py} L ${q2.px} ${q2.py} L ${q3.px} ${q3.py}`;
  }, [solution, tD, ux, uy]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Чертёж в системе координат xOy
          </h3>
          <p className="text-xs text-slate-500">
            Перерисуйте так же в тетрадь по клеткам
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowMedian((v) => !v)}
            className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showMedian
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            Медиана AE
          </button>
          <button
            type="button"
            onClick={() => setShowAltitude((v) => !v)}
            className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showAltitude
                ? 'bg-amber-50 border-amber-200 text-amber-800 font-medium'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            Высота CD
          </button>
          <button
            type="button"
            onClick={() => setShowParallel((v) => !v)}
            className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showParallel
                ? 'bg-sky-50 border-sky-200 text-sky-800 font-medium'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            Прямая || AB
          </button>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50/40">
        <svg
          data-testid="triangle-2d-canvas"
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Координатная плоскость xOy с треугольником ABC, медианой AE и высотой CD"
        >
          <defs>
            <clipPath id="plot-clip">
              <rect x={12} y={12} width={width - 24} height={height - 24} rx={4} />
            </clipPath>
          </defs>

          {/* Grid lines */}
          <g clipPath="url(#plot-clip)">
            {xTicks.map((x) => {
              const { px } = toPx(x, 0);
              return (
                <line
                  key={`gx-${x}`}
                  x1={px}
                  y1={12}
                  x2={px}
                  y2={height - 12}
                  stroke={x === 0 ? '#64748b' : '#e2e8f0'}
                  strokeWidth={x === 0 ? 1.5 : 1}
                />
              );
            })}
            {yTicks.map((y) => {
              const { py } = toPx(0, y);
              return (
                <line
                  key={`gy-${y}`}
                  x1={12}
                  y1={py}
                  x2={width - 12}
                  y2={py}
                  stroke={y === 0 ? '#64748b' : '#e2e8f0'}
                  strokeWidth={y === 0 ? 1.5 : 1}
                />
              );
            })}

            {/* Axis numbers */}
            {xTicks.map((x) => {
              if (x === 0 || (xTicks.length > 14 && x % 2 !== 0)) return null;
              const { px } = toPx(x, 0);
              const axisY = Math.min(height - 22, Math.max(24, pO.py + 14));
              return (
                <text
                  key={`lx-${x}`}
                  x={px}
                  y={axisY}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-slate-500 font-mono"
                >
                  {x}
                </text>
              );
            })}
            {yTicks.map((y) => {
              if (y === 0 || (yTicks.length > 14 && y % 2 !== 0)) return null;
              const { py } = toPx(0, y);
              const axisX = Math.min(width - 24, Math.max(22, pO.px - 10));
              return (
                <text
                  key={`ly-${y}`}
                  x={axisX}
                  y={py + 3}
                  textAnchor="end"
                  fontSize="10"
                  className="fill-slate-500 font-mono"
                >
                  {y}
                </text>
              );
            })}

            {/* Axis arrows and labels */}
            <text
              x={width - 20}
              y={Math.min(height - 20, Math.max(24, pO.py - 8))}
              textAnchor="end"
              fontSize="12"
              fontWeight="600"
              className="fill-slate-700"
            >
              x
            </text>
            <text
              x={Math.min(width - 24, Math.max(22, pO.px + 10))}
              y={26}
              textAnchor="start"
              fontSize="12"
              fontWeight="600"
              className="fill-slate-700"
            >
              y
            </text>

            {/* Parallel line through C */}
            {showParallel && (
              <line
                x1={par1.px}
                y1={par1.py}
                x2={par2.px}
                y2={par2.py}
                stroke="#0284c7"
                strokeWidth={activeStep === 6 ? 2.5 : 1.5}
                strokeDasharray="6 4"
                opacity={activeStep === 6 ? 1 : 0.75}
              />
            )}

            {/* Extension of AB if D falls outside */}
            {showAltitude && dOutsideAB && (
              <line
                x1={extFrom.px}
                y1={extFrom.py}
                x2={pD.px}
                y2={pD.py}
                stroke="#94a3b8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            )}

            {/* Triangle fill & sides */}
            <polygon
              points={`${pA.px},${pA.py} ${pB.px},${pB.py} ${pC.px},${pC.py}`}
              fill="#0284c7"
              fillOpacity={0.07}
              stroke="#0f172a"
              strokeWidth={2}
            />

            {/* Highlight AB on step 1 or 2 */}
            {(activeStep === 1 || activeStep === 2) && (
              <line
                x1={pA.px}
                y1={pA.py}
                x2={pB.px}
                y2={pB.py}
                stroke="#0284c7"
                strokeWidth={3.5}
              />
            )}
            {activeStep === 2 && (
              <line
                x1={pB.px}
                y1={pB.py}
                x2={pC.px}
                y2={pC.py}
                stroke="#0284c7"
                strokeWidth={3}
              />
            )}

            {/* Median AE */}
            {showMedian && (
              <>
                <line
                  x1={pA.px}
                  y1={pA.py}
                  x2={pE.px}
                  y2={pE.py}
                  stroke="#059669"
                  strokeWidth={activeStep === 4 ? 3 : 2}
                />
                <circle cx={pE.px} cy={pE.py} r={4.5} fill="#059669" stroke="#fff" strokeWidth={1.5} />
                <text
                  x={pE.px + 10}
                  y={pE.py - 8}
                  fontSize="11.5"
                  fontWeight="600"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  className="fill-emerald-700"
                >
                  E({formatNumber(solution.E.x, 1)}; {formatNumber(solution.E.y, 1)})
                </text>
              </>
            )}

            {/* Altitude CD */}
            {showAltitude && (
              <>
                {rightAnglePath && (
                  <path d={rightAnglePath} fill="none" stroke="#d97706" strokeWidth={1.5} />
                )}
                <line
                  x1={pC.px}
                  y1={pC.py}
                  x2={pD.px}
                  y2={pD.py}
                  stroke="#d97706"
                  strokeWidth={activeStep === 5 ? 3 : 2}
                />
                <circle cx={pD.px} cy={pD.py} r={4.5} fill="#d97706" stroke="#fff" strokeWidth={1.5} />
                <text
                  x={pD.px - 8}
                  y={pD.py - 12}
                  textAnchor="end"
                  fontSize="11.5"
                  fontWeight="600"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  className="fill-amber-700"
                >
                  D({formatNumber(solution.D.x, 1)}; {formatNumber(solution.D.y, 1)})
                </text>
              </>
            )}

            {/* Angle B highlight */}
            {activeStep === 3 && (
              <circle
                cx={pB.px}
                cy={pB.py}
                r={18}
                fill="none"
                stroke="#0284c7"
                strokeWidth={2}
                strokeDasharray="3 3"
              />
            )}

            {/* Vertices A, B, C */}
            {[
              { label: 'A', pt: solution.A, px: pA, dx: -8, dy: 16, anchor: 'end' as const },
              { label: 'B', pt: solution.B, px: pB, dx: 8, dy: -10, anchor: 'start' as const },
              { label: 'C', pt: solution.C, px: pC, dx: 10, dy: 4, anchor: 'start' as const },
            ].map((v) => (
              <g key={v.label}>
                <circle
                  cx={v.px.px}
                  cy={v.px.py}
                  r={5.5}
                  fill="#0f172a"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text
                  x={v.px.px + v.dx}
                  y={v.px.py + v.dy}
                  textAnchor={v.anchor}
                  fontSize="12.5"
                  fontWeight="700"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth={4}
                  strokeLinejoin="round"
                  className="fill-slate-900"
                >
                  {v.label}({v.pt.x}; {v.pt.y})
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
        <span>— Стороны треугольника ABC</span>
        <span className="text-emerald-700">— Медиана AE (делит BC пополам)</span>
        <span className="text-amber-700">— Высота CD (⊥ AB)</span>
        <span className="text-sky-700">- - Прямая через C || AB</span>
      </div>
    </div>
  );
};
