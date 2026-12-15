import React, { useMemo } from 'react';
import { ComplexNum, formatComplex } from '../math/complex';

interface ArgandCanvasProps {
  z1: ComplexNum;
  z2: ComplexNum;
  result?: ComplexNum;
  resultLabel?: string;
}

export const ArgandCanvas: React.FC<ArgandCanvasProps> = ({
  z1,
  z2,
  result,
  resultLabel = 'Результат',
}) => {
  const width = 460;
  const height = 360;
  const pad = 36;

  const maxCoord = useMemo(() => {
    const vals = [
      Math.abs(z1.re),
      Math.abs(z1.im),
      Math.abs(z2.re),
      Math.abs(z2.im),
      result ? Math.abs(result.re) : 0,
      result ? Math.abs(result.im) : 0,
      4,
    ];
    const m = Math.ceil(Math.max(...vals)) + 1;
    return Math.min(m, 50);
  }, [z1, z2, result]);

  const scale = Math.min(width - pad * 2, height - pad * 2) / (2 * maxCoord);
  const toPx = (re: number, im: number) => ({
    px: width / 2 + re * scale,
    py: height / 2 - im * scale,
  });

  const o = toPx(0, 0);
  const p1 = toPx(z1.re, z1.im);
  const p2 = toPx(z2.re, z2.im);
  const pRes = result ? toPx(result.re, result.im) : null;

  const step = maxCoord > 12 ? Math.ceil(maxCoord / 6) : 1;
  const ticks: number[] = [];
  for (let i = -maxCoord; i <= maxCoord; i += step) {
    if (i !== 0) ticks.push(i);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Комплексная плоскость (Re, Im)
        </h3>
        <p className="text-xs text-slate-500">
          Ось Re — действительная часть (как x), ось Im — мнимая часть с i (как y)
        </p>
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50/40">
        <svg
          data-testid="argand-canvas"
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Комплексная плоскость с векторами z1, z2 и результатом"
        >
          {/* Axes */}
          <line x1={16} y1={o.py} x2={width - 16} y2={o.py} stroke="#64748b" strokeWidth={1.5} />
          <line x1={o.px} y1={16} x2={o.px} y2={height - 16} stroke="#64748b" strokeWidth={1.5} />

          {ticks.map((t) => {
            const tx = toPx(t, 0);
            const ty = toPx(0, t);
            return (
              <g key={t}>
                <line x1={tx.px} y1={o.py - 3} x2={tx.px} y2={o.py + 3} stroke="#94a3b8" />
                <text x={tx.px} y={o.py + 14} fontSize="10" textAnchor="middle" className="fill-slate-500 font-mono">
                  {t}
                </text>
                <line x1={o.px - 3} y1={ty.py} x2={o.px + 3} y2={ty.py} stroke="#94a3b8" />
                <text x={o.px - 8} y={ty.py + 3} fontSize="10" textAnchor="end" className="fill-slate-500 font-mono">
                  {t}i
                </text>
              </g>
            );
          })}

          <text x={width - 18} y={o.py - 8} textAnchor="end" fontSize="11" fontWeight="600" className="fill-slate-700">
            Re
          </text>
          <text x={o.px + 10} y={24} textAnchor="start" fontSize="11" fontWeight="600" className="fill-slate-700">
            Im
          </text>

          {/* Vector z1 */}
          <line x1={o.px} y1={o.py} x2={p1.px} y2={p1.py} stroke="#0284c7" strokeWidth={2.5} />
          <circle cx={p1.px} cy={p1.py} r={5} fill="#0284c7" stroke="#fff" strokeWidth={1.5} />
          <text x={p1.px + 7} y={p1.py - 7} fontSize="11" fontWeight="700" className="fill-sky-700">
            z₁ = {formatComplex(z1)}
          </text>

          {/* Vector z2 */}
          <line x1={o.px} y1={o.py} x2={p2.px} y2={p2.py} stroke="#059669" strokeWidth={2} />
          <circle cx={p2.px} cy={p2.py} r={4.5} fill="#059669" stroke="#fff" strokeWidth={1.5} />
          <text x={p2.px + 7} y={p2.py + 13} fontSize="11" fontWeight="600" className="fill-emerald-700">
            z₂ = {formatComplex(z2)}
          </text>

          {/* Result vector */}
          {pRes && result && Number.isFinite(result.re) && Number.isFinite(result.im) && (
            <>
              <line
                x1={o.px}
                y1={o.py}
                x2={pRes.px}
                y2={pRes.py}
                stroke="#d97706"
                strokeWidth={2.5}
                strokeDasharray="5 3"
              />
              <circle cx={pRes.px} cy={pRes.py} r={5} fill="#d97706" stroke="#fff" strokeWidth={1.5} />
              <text x={pRes.px + 7} y={pRes.py - 7} fontSize="11" fontWeight="700" className="fill-amber-700">
                {resultLabel}: {formatComplex(result)}
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
