import React, { useMemo, useState } from 'react';
import { Pyramid3DSolution, Vec3 } from '../math/pyramid3d';
import { formatNumber } from '../math/fractions';

interface Canvas3DProps {
  solution: Pyramid3DSolution;
  activeStep: number;
}

export const Canvas3D: React.FC<Canvas3DProps> = ({ solution, activeStep }) => {
  const [yawDeg, setYawDeg] = useState(32);
  const [pitchDeg, setPitchDeg] = useState(22);

  const width = 560;
  const height = 400;

  const projected = useMemo(() => {
    const pts = [solution.A, solution.B, solution.C, solution.D, solution.H];
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const cz = pts.reduce((s, p) => s + p.z, 0) / pts.length;

    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;

    const project = (p: Vec3) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dz = p.z - cz;
      // Rotate around vertical Z axis (yaw), then tilt (pitch)
      const rx = dx * Math.cos(yaw) - dy * Math.sin(yaw);
      const ry = dx * Math.sin(yaw) + dy * Math.cos(yaw);
      const rz = dz;

      const sx = rx;
      const sy = ry * Math.sin(pitch) + rz * Math.cos(pitch);
      const depth = ry * Math.cos(pitch) - rz * Math.sin(pitch);
      return { sx, sy, depth };
    };

    const raw = {
      A: project(solution.A),
      B: project(solution.B),
      C: project(solution.C),
      D: project(solution.D),
      H: project(solution.H),
    };

    const all = Object.values(raw);
    const maxR = Math.max(
      2,
      ...all.map((p) => Math.abs(p.sx)),
      ...all.map((p) => Math.abs(p.sy))
    );
    const scale = Math.min(width - 140, height - 110) / (2 * maxR);

    const toScreen = (r: { sx: number; sy: number; depth: number }) => ({
      px: width / 2 + r.sx * scale,
      py: height / 2 - r.sy * scale,
      depth: r.depth,
    });

    return {
      A: toScreen(raw.A),
      B: toScreen(raw.B),
      C: toScreen(raw.C),
      D: toScreen(raw.D),
      H: toScreen(raw.H),
    };
  }, [solution, yawDeg, pitchDeg]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Проекция пирамиды ABCD в пространстве
          </h3>
          <p className="text-xs text-slate-500">
            Крутите ползунки, чтобы увидеть рёбра, грань ABC и высоту DH
          </p>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50/60">
        <svg
          data-testid="pyramid-3d-canvas"
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Трёхмерная проекция пирамиды ABCD и высоты DH на грань ABC"
        >
          {/* Subtle base triangle ABC */}
          <polygon
            points={`${projected.A.px},${projected.A.py} ${projected.B.px},${projected.B.py} ${projected.C.px},${projected.C.py}`}
            fill="#0284c7"
            fillOpacity={activeStep === 2 || activeStep === 5 ? 0.18 : 0.08}
            stroke="#0f172a"
            strokeWidth={2}
          />

          {/* Base edges highlight */}
          <line
            x1={projected.A.px}
            y1={projected.A.py}
            x2={projected.B.px}
            y2={projected.B.py}
            stroke={activeStep === 1 ? '#0284c7' : '#0f172a'}
            strokeWidth={activeStep === 1 ? 3.5 : 2}
          />
          <line
            x1={projected.B.px}
            y1={projected.B.py}
            x2={projected.C.px}
            y2={projected.C.py}
            stroke="#0f172a"
            strokeWidth={2}
          />
          <line
            x1={projected.A.px}
            y1={projected.A.py}
            x2={projected.C.px}
            y2={projected.C.py}
            stroke="#0f172a"
            strokeWidth={2}
          />

          {/* Lateral edges to D */}
          <line
            x1={projected.A.px}
            y1={projected.A.py}
            x2={projected.D.px}
            y2={projected.D.py}
            stroke={activeStep === 1 || activeStep === 3 || activeStep === 4 ? '#0284c7' : '#334155'}
            strokeWidth={activeStep === 1 || activeStep === 3 || activeStep === 4 ? 3.5 : 2}
          />
          <line
            x1={projected.B.px}
            y1={projected.B.py}
            x2={projected.D.px}
            y2={projected.D.py}
            stroke="#475569"
            strokeWidth={1.75}
          />
          <line
            x1={projected.C.px}
            y1={projected.C.py}
            x2={projected.D.px}
            y2={projected.D.py}
            stroke="#475569"
            strokeWidth={1.75}
          />

          {/* Altitude DH */}
          <line
            x1={projected.D.px}
            y1={projected.D.py}
            x2={projected.H.px}
            y2={projected.H.py}
            stroke="#d97706"
            strokeWidth={activeStep === 7 || activeStep === 8 ? 3 : 2}
            strokeDasharray="6 4"
          />
          <circle
            cx={projected.H.px}
            cy={projected.H.py}
            r={4.5}
            fill="#d97706"
            stroke="#ffffff"
            strokeWidth={1.5}
          />
          <text
            x={projected.H.px + 8}
            y={projected.H.py + 14}
            fontSize="11.5"
            fontWeight="600"
            paintOrder="stroke"
            stroke="#ffffff"
            strokeWidth={4}
            strokeLinejoin="round"
            className="fill-amber-700"
          >
            H({formatNumber(solution.H.x, 1)}; {formatNumber(solution.H.y, 1)}; {formatNumber(solution.H.z, 1)})
          </text>

          {/* Vertices */}
          {[
            { label: 'A', p: solution.A, s: projected.A, color: '#0f172a' },
            { label: 'B', p: solution.B, s: projected.B, color: '#0f172a' },
            { label: 'C', p: solution.C, s: projected.C, color: '#0f172a' },
            { label: 'D', p: solution.D, s: projected.D, color: '#0284c7' },
          ].map((v) => (
            <g key={v.label}>
              <circle
                cx={v.s.px}
                cy={v.s.py}
                r={5.5}
                fill={v.color}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={v.s.px + 8}
                y={v.s.py - 8}
                fontSize="12"
                fontWeight="700"
                paintOrder="stroke"
                stroke="#ffffff"
                strokeWidth={4}
                strokeLinejoin="round"
                className="fill-slate-900"
              >
                {v.label}({v.p.x}; {v.p.y}; {v.p.z})
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-medium">
            <span>Поворот (влево/вправо)</span>
            <span className="font-mono tabular-nums text-slate-800">{yawDeg}°</span>
          </span>
          <input
            type="range"
            min={-180}
            max={180}
            value={yawDeg}
            onChange={(e) => setYawDeg(Number(e.target.value))}
            className="accent-sky-600 cursor-pointer"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-medium">
            <span>Наклон камеры</span>
            <span className="font-mono tabular-nums text-slate-800">{pitchDeg}°</span>
          </span>
          <input
            type="range"
            min={-60}
            max={85}
            value={pitchDeg}
            onChange={(e) => setPitchDeg(Number(e.target.value))}
            className="accent-sky-600 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
