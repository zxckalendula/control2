import { Point3D } from '../data/variants';
import {
  formatFraction,
  formatLinearEquation,
  formatNumber,
  formatParensNumber,
  formatShift,
  normalizeLinearCoeffs,
  simplifyFraction,
  simplifySqrt,
  toFraction,
} from './fractions';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PyramidStep {
  id: string;
  number: number;
  title: string;
  summaryResult: string;
  formulaTitle: string;
  formulaTex: string;
  beginnerNote: string;
  stepsText: string[];
  notebookLines: string[];
}

export interface Pyramid3DSolution {
  isCoplanar: boolean;
  isBaseDegenerate: boolean;
  A: Point3D;
  B: Point3D;
  C: Point3D;
  D: Point3D;
  H: Point3D; // Foot of altitude from D to ABC
  vecAB: Vec3;
  vecAC: Vec3;
  vecAD: Vec3;
  angleAB_ADDeg: number;
  cosAB_AD: string;
  rawNormal: Vec3; // AB x AC (unsimplified)
  planeA: number;
  planeB: number;
  planeC: number;
  planeD: number;
  planeEq: string;
  lineADEq: string;
  lineADParametric: string[];
  angleAD_ABCDeg: number;
  sinAD_ABC: string;
  areaABCNum: number;
  areaABCText: string;
  mixedProduct: number;
  volumeNum: number;
  volumeText: string;
  heightEq: string;
  heightParametric: string[];
  heightLengthNum: number;
  heightLengthText: string;
  parallelPlaneEq: string;
  parallelLineCEq: string;
  parallelLinesDistNum: number;
  parallelLinesDistText: string;
  steps: PyramidStep[];
}

function sub3(p2: Point3D, p1: Point3D): Vec3 {
  return { x: p2.x - p1.x, y: p2.y - p1.y, z: p2.z - p1.z };
}

function dot3(u: Vec3, v: Vec3): number {
  return u.x * v.x + u.y * v.y + u.z * v.z;
}

function cross3(u: Vec3, v: Vec3): Vec3 {
  return {
    x: u.y * v.z - u.z * v.y,
    y: u.z * v.x - u.x * v.z,
    z: u.x * v.y - u.y * v.x,
  };
}

function lenSq3(v: Vec3): number {
  return v.x * v.x + v.y * v.y + v.z * v.z;
}

function formatVec3(v: Vec3): string {
  return `(${formatNumber(v.x)}; ${formatNumber(v.y)}; ${formatNumber(v.z)})`;
}

function formatPt3Frac(p: Point3D): string {
  const fx = toFraction(p.x);
  const fy = toFraction(p.y);
  const fz = toFraction(p.z);
  return `(${formatFraction(fx.num, fx.den)}; ${formatFraction(fy.num, fy.den)}; ${formatFraction(fz.num, fz.den)})`;
}

function formatCanonicalLine3D(p: Point3D, dir: Vec3): string {
  return `${formatShift('x', p.x)} / ${formatNumber(dir.x)} = ${formatShift('y', p.y)} / ${formatNumber(dir.y)} = ${formatShift('z', p.z)} / ${formatNumber(dir.z)}`;
}

function formatParametricLine3D(p: Point3D, dir: Vec3): string[] {
  const fmt = (name: string, p0: number, d: number) => {
    if (d === 0) return `${name} = ${formatNumber(p0)}`;
    const sign = d > 0 ? '+' : '-';
    const absD = Math.abs(d);
    const coef = absD === 1 ? '' : `${formatNumber(absD)}`;
    if (p0 === 0) return `${name} = ${d < 0 ? '-' : ''}${coef}t`;
    return `${name} = ${formatNumber(p0)} ${sign} ${coef}t`;
  };
  return [fmt('x', p.x, dir.x), fmt('y', p.y, dir.y), fmt('z', p.z, dir.z)];
}

function formatRatioSqrt(numAbs: number, denomSq: number): { text: string; value: number } {
  const s = simplifySqrt(denomSq);
  if (s.value === 0) return { text: '0', value: 0 };
  const val = numAbs / s.value;
  if (numAbs === 0) return { text: '0', value: 0 };
  if (s.inside === 1) {
    return { text: formatFraction(numAbs, s.outside), value: val };
  }
  const f = simplifyFraction(numAbs, s.outside);
  const denStr = f.den === 1 ? `√${s.inside}` : `${f.den}√${s.inside}`;
  return { text: `${f.num} / ${denStr}`, value: val };
}

export function solvePyramid3D(A: Point3D, B: Point3D, C: Point3D, D: Point3D): Pyramid3DSolution {
  const vecAB = sub3(B, A);
  const vecAC = sub3(C, A);
  const vecAD = sub3(D, A);

  const dotABAD = dot3(vecAB, vecAD);
  const lenSqAB = lenSq3(vecAB);
  const lenSqAD = lenSq3(vecAD);
  const sqrtAB = simplifySqrt(lenSqAB);
  const sqrtAD = simplifySqrt(lenSqAD);
  const cosAB_AD_Val =
    sqrtAB.value * sqrtAD.value > 0
      ? Math.max(-1, Math.min(1, dotABAD / (sqrtAB.value * sqrtAD.value)))
      : 1;
  const angleAB_ADDeg = (Math.acos(cosAB_AD_Val) * 180) / Math.PI;
  const cosSign = dotABAD < 0 ? '-' : '';
  const cosRatio = formatRatioSqrt(Math.abs(dotABAD), lenSqAB * lenSqAD);
  const cosAB_AD = dotABAD === 0 ? '0' : `${cosSign}${cosRatio.text}`;

  const rawNormal = cross3(vecAB, vecAC);
  const isBaseDegenerate = lenSq3(rawNormal) < 1e-9;
  const rawPlaneD = -(rawNormal.x * A.x + rawNormal.y * A.y + rawNormal.z * A.z);
  const [planeA, planeB, planeC, planeD] = normalizeLinearCoeffs([
    rawNormal.x,
    rawNormal.y,
    rawNormal.z,
    rawPlaneD,
  ]);
  const planeEq = formatLinearEquation(
    [
      { coef: planeA, label: 'x' },
      { coef: planeB, label: 'y' },
      { coef: planeC, label: 'z' },
    ],
    planeD
  );

  const lineADEq = formatCanonicalLine3D(A, vecAD);
  const lineADParametric = formatParametricLine3D(A, vecAD);

  const planeNormal: Vec3 = { x: planeA, y: planeB, z: planeC };
  const dotNAD = Math.abs(dot3(planeNormal, vecAD));
  const lenSqN = lenSq3(planeNormal);
  const sqrtN = simplifySqrt(lenSqN);
  const sinVal =
    sqrtN.value * sqrtAD.value > 0
      ? Math.min(1, dotNAD / (sqrtN.value * sqrtAD.value))
      : 0;
  const angleAD_ABCDeg = (Math.asin(sinVal) * 180) / Math.PI;
  const sinRatio = formatRatioSqrt(dotNAD, lenSqN * lenSqAD);
  const sinAD_ABC = sinRatio.text;

  const rawNormalSq = lenSq3(rawNormal);
  const rawNormalSqrt = simplifySqrt(rawNormalSq);
  const areaABCNum = rawNormalSqrt.value / 2;
  let areaABCText = '';
  if (rawNormalSqrt.inside === 1) {
    areaABCText = formatFraction(rawNormalSqrt.outside, 2);
  } else {
    const f = simplifyFraction(rawNormalSqrt.outside, 2);
    const numStr = f.num === 1 ? `√${rawNormalSqrt.inside}` : `${f.num}√${rawNormalSqrt.inside}`;
    areaABCText = f.den === 1 ? numStr : `${numStr} / ${f.den}`;
  }

  const mixedProduct = dot3(rawNormal, vecAD);
  const isCoplanar = Math.abs(mixedProduct) < 1e-9;
  const volumeNum = Math.abs(mixedProduct) / 6;
  const volumeText = formatFraction(Math.abs(mixedProduct), 6);

  const heightEq = formatCanonicalLine3D(D, planeNormal);
  const heightParametric = formatParametricLine3D(D, planeNormal);
  const planeEvalD = planeA * D.x + planeB * D.y + planeC * D.z + planeD;
  const hRatio = formatRatioSqrt(Math.abs(planeEvalD), lenSqN);
  const heightLengthNum = hRatio.value;
  const heightLengthText = hRatio.text;

  const tDen = lenSqN === 0 ? 1 : lenSqN;
  const tNum = -planeEvalD;
  const H: Point3D = {
    x: D.x + (planeA * tNum) / tDen,
    y: D.y + (planeB * tNum) / tDen,
    z: D.z + (planeC * tNum) / tDen,
  };
  const hxF = simplifyFraction(D.x * tDen + planeA * tNum, tDen);
  const hyF = simplifyFraction(D.y * tDen + planeB * tNum, tDen);
  const hzF = simplifyFraction(D.z * tDen + planeC * tNum, tDen);
  const HStr = `(${formatFraction(hxF.num, hxF.den)}; ${formatFraction(hyF.num, hyF.den)}; ${formatFraction(hzF.num, hzF.den)})`;
  const tFracStr = formatFraction(tNum, tDen);

  const parD = -(planeA * D.x + planeB * D.y + planeC * D.z);
  const parallelPlaneEq = formatLinearEquation(
    [
      { coef: planeA, label: 'x' },
      { coef: planeB, label: 'y' },
      { coef: planeC, label: 'z' },
    ],
    parD
  );

  const parallelLineCEq = formatCanonicalLine3D(C, vecAD);
  const crossACAD = cross3(vecAC, vecAD);
  const crossACADSq = lenSq3(crossACAD);
  const crossACADSqrt = simplifySqrt(crossACADSq);
  const distRatio = formatRatioSqrt(crossACADSqrt.value, 1);
  const exactDistNum = lenSqAD > 0 ? Math.sqrt(crossACADSq / lenSqAD) : 0;
  let parallelLinesDistText = '';
  if (crossACADSq === 0) {
    parallelLinesDistText = '0';
  } else if (lenSqAD === 0) {
    parallelLinesDistText = '0';
  } else {
    const f = simplifyFraction(crossACADSqrt.outside, sqrtAD.outside);
    if (crossACADSqrt.inside === 1 && sqrtAD.inside === 1) {
      parallelLinesDistText = formatFraction(crossACADSqrt.outside, sqrtAD.outside);
    } else if (crossACADSqrt.inside === sqrtAD.inside) {
      parallelLinesDistText = formatFraction(crossACADSqrt.outside, sqrtAD.outside);
    } else {
      const top =
        crossACADSqrt.inside === 1
          ? `${f.num}`
          : f.num === 1
          ? `√${crossACADSqrt.inside}`
          : `${f.num}√${crossACADSqrt.inside}`;
      const bot =
        sqrtAD.inside === 1
          ? `${f.den}`
          : f.den === 1
          ? `√${sqrtAD.inside}`
          : `${f.den}√${sqrtAD.inside}`;
      parallelLinesDistText = bot === '1' ? top : `${top} / ${bot}`;
    }
  }
  void distRatio;

  const steps: PyramidStep[] = [
    {
      id: 'p-step-1',
      number: 1,
      title: 'Угол между рёбрами AB и AD',
      summaryResult: `cos α = ${cosAB_AD},  α ≈ ${formatNumber(angleAB_ADDeg, 1)}°`,
      formulaTitle: 'Косинус угла между векторами в 3D',
      formulaTex: 'cos α = (AB · AD) / (|AB| · |AD|)',
      beginnerNote:
        'Находим векторы AB = B - A и AD = D - A (из конца вычитаем начало!). Перемножаем попарно их координаты и складываем (скалярное произведение), а в знаменателе перемножаем длины векторов.',
      stepsText: [
        `1. AB = B - A = ${formatVec3(vecAB)},  |AB| = √(${vecAB.x}² + ${vecAB.y}² + ${vecAB.z}²) = √${lenSqAB} = ${sqrtAB.text}.`,
        `2. AD = D - A = ${formatVec3(vecAD)},  |AD| = √(${vecAD.x}² + ${vecAD.y}² + ${vecAD.z}²) = √${lenSqAD} = ${sqrtAD.text}.`,
        `3. Скалярное произведение: AB · AD = ${vecAB.x}·${formatParensNumber(vecAD.x)} + ${vecAB.y}·${formatParensNumber(vecAD.y)} + ${vecAB.z}·${formatParensNumber(vecAD.z)} = ${dotABAD}.`,
        `4. cos α = ${dotABAD} / (${sqrtAB.text} · ${sqrtAD.text}) = ${cosAB_AD} ≈ ${formatNumber(cosAB_AD_Val, 4)}.`,
        `5. α = arccos(${cosAB_AD}) ≈ ${formatNumber(angleAB_ADDeg, 2)}°.`,
      ],
      notebookLines: [
        `Формула: cos α = (AB · AD) / (|AB| · |AD|)`,
        `1) Угол между рёбрами AB и AD:`,
        `   AB = ${formatVec3(vecAB)},  |AB| = √${lenSqAB} = ${sqrtAB.text}`,
        `   AD = ${formatVec3(vecAD)},  |AD| = √${lenSqAD} = ${sqrtAD.text}`,
        `   cos α = (${vecAB.x}·${formatParensNumber(vecAD.x)} + ${vecAB.y}·${formatParensNumber(vecAD.y)} + ${vecAB.z}·${formatParensNumber(vecAD.z)}) / (${sqrtAB.text} · ${sqrtAD.text}) = ${cosAB_AD}`,
        `   α = arccos(${cosAB_AD}) ≈ ${formatNumber(angleAB_ADDeg, 1)}°.`,
      ],
    },
    {
      id: 'p-step-2',
      number: 2,
      title: 'Уравнение плоскости ABC',
      summaryResult: planeEq,
      formulaTitle: 'Определитель 3×3 через точку A и векторы AB, AC',
      formulaTex: '| x-x_A  y-y_A  z-z_A ;  x_AB  y_AB  z_AB ;  x_AC  y_AC  z_AC | = 0',
      beginnerNote:
        'Чтобы не путаться в длинном определителе, проще сначала найти вектор нормали n = [AB × AC] (векторное произведение), сократить его на общий делитель, а потом подставить точку A: A(x - x_A) + B(y - y_A) + C(z - z_A) = 0.',
      stepsText: [
        `1. Вектор AC = C - A = ${formatVec3(vecAC)}.`,
        `2. Считаем векторное произведение n₀ = [AB × AC]:`,
        `   n_x = ${vecAB.y}·${formatParensNumber(vecAC.z)} - ${vecAB.z}·${formatParensNumber(vecAC.y)} = ${rawNormal.x}`,
        `   n_y = -(${vecAB.x}·${formatParensNumber(vecAC.z)} - ${vecAB.z}·${formatParensNumber(vecAC.x)}) = ${rawNormal.y}`,
        `   n_z = ${vecAB.x}·${formatParensNumber(vecAC.y)} - ${vecAB.y}·${formatParensNumber(vecAC.x)} = ${rawNormal.z}`,
        `3. Вектор нормали n₀ = ${formatVec3(rawNormal)}. После сокращения на общий делитель берём n = (${planeA}; ${planeB}; ${planeC}).`,
        `4. Подставляем A(${A.x}; ${A.y}; ${A.z}): ${planeA}·${formatShift('x', A.x)} + ${formatParensNumber(planeB)}·${formatShift('y', A.y)} + ${formatParensNumber(planeC)}·${formatShift('z', A.z)} = 0  ⇒  ${planeEq}.`,
      ],
      notebookLines: [
        `Формула: | x - x_A  y - y_A  z - z_A ;  x_AB  y_AB  z_AB ;  x_AC  y_AC  z_AC | = 0`,
        `2) Уравнение плоскости ABC (AB = ${formatVec3(vecAB)}, AC = ${formatVec3(vecAC)}):`,
        `   | x - ${formatParensNumber(A.x)}   y - ${formatParensNumber(A.y)}   z - ${formatParensNumber(A.z)} |`,
        `   | ${vecAB.x}   ${vecAB.y}   ${vecAB.z} | = 0`,
        `   | ${vecAC.x}   ${vecAC.y}   ${vecAC.z} |`,
        `   ${rawNormal.x}${formatShift('x', A.x)} + ${formatParensNumber(rawNormal.y)}${formatShift('y', A.y)} + ${formatParensNumber(rawNormal.z)}${formatShift('z', A.z)} = 0`,
        `   После раскрытия и сокращения: ${planeEq}.  (Нормаль n = (${planeA}; ${planeB}; ${planeC}))`,
      ],
    },
    {
      id: 'p-step-3',
      number: 3,
      title: 'Уравнение прямой AD',
      summaryResult: lineADEq,
      formulaTitle: 'Каноническое уравнение прямой в пространстве',
      formulaTex: '(x - x_A)/l = (y - y_A)/m = (z - z_A)/n',
      beginnerNote:
        'В числители подставляем координаты начальной точки A, а в знаменатели — координаты направляющего вектора AD (из пункта 1). В каноническом уравнении в пространстве ноль в знаменателе писать МОЖНО — это условная запись!',
      stepsText: [
        `1. Берём точку A(${A.x}; ${A.y}; ${A.z}) и направляющий вектор AD = ${formatVec3(vecAD)}.`,
        `2. Каноническое уравнение: ${lineADEq}.`,
        `3. (Пригодится дальше) Параметрический вид: ${lineADParametric.join('; ')}.`,
      ],
      notebookLines: [
        `Формула: (x - x_A)/l = (y - y_A)/m = (z - z_A)/n`,
        `3) Каноническое уравнение прямой AD через точку A(${A.x}; ${A.y}; ${A.z}) и вектор AD${formatVec3(vecAD)}:`,
        `   ${lineADEq}.`,
      ],
    },
    {
      id: 'p-step-4',
      number: 4,
      title: 'Угол между ребром AD и гранью ABC',
      summaryResult: `sin φ = ${sinAD_ABC},  φ ≈ ${formatNumber(angleAD_ABCDeg, 1)}°`,
      formulaTitle: 'Синус угла между прямой и плоскостью',
      formulaTex: 'sin φ = |n · AD| / (|n| · |AD|)',
      beginnerNote:
        'Внимание — ловушка! Между прямой и плоскостью ищут СИНУС, а не косинус (потому что нормаль n перпендикулярна плоскости). И в числителе обязательно ставим МОДУЛЬ, чтобы угол получился острым (от 0° до 90°).',
      stepsText: [
        `1. Нормаль плоскости ABC: n = (${planeA}; ${planeB}; ${planeC}), длина |n| = √(${planeA}² + ${planeB}² + ${planeC}²) = √${lenSqN} = ${sqrtN.text}.`,
        `2. Вектор ребра AD = ${formatVec3(vecAD)}, длина |AD| = ${sqrtAD.text}.`,
        `3. |n · AD| = |${planeA}·${formatParensNumber(vecAD.x)} + ${planeB}·${formatParensNumber(vecAD.y)} + ${planeC}·${formatParensNumber(vecAD.z)}| = ${dotNAD}.`,
        `4. sin φ = ${dotNAD} / (${sqrtN.text} · ${sqrtAD.text}) = ${sinAD_ABC} ≈ ${formatNumber(sinVal, 4)}.`,
        `5. φ = arcsin(${sinAD_ABC}) ≈ ${formatNumber(angleAD_ABCDeg, 2)}°.`,
      ],
      notebookLines: [
        `Формула: sin φ = |n · AD| / (|n| · |AD|)`,
        `4) Угол φ между ребром AD и плоскостью ABC (n = (${planeA}; ${planeB}; ${planeC}), |n| = ${sqrtN.text}):`,
        `   sin φ = |n · AD| / (|n| · |AD|) = |${planeA}·${formatParensNumber(vecAD.x)} + ${formatParensNumber(planeB)}·${formatParensNumber(vecAD.y)} + ${formatParensNumber(planeC)}·${formatParensNumber(vecAD.z)}| / (${sqrtN.text} · ${sqrtAD.text}) = ${sinAD_ABC}`,
        `   φ = arcsin(${sinAD_ABC}) ≈ ${formatNumber(angleAD_ABCDeg, 1)}°.`,
      ],
    },
    {
      id: 'p-step-5',
      number: 5,
      title: 'Площадь грани ABC',
      summaryResult: `S_ABC = ${areaABCText} ≈ ${formatNumber(areaABCNum, 2)}`,
      formulaTitle: 'Половина модуля векторного произведения',
      formulaTex: 'S_ABC = 1/2 · |[AB × AC]|',
      beginnerNote:
        'ВАЖНО: для площади берём НЕсокращённый вектор [AB × AC] из пункта 2 (до деления на общий делитель)! Считаем его длину и делим на 2.',
      stepsText: [
        `1. Несокращённое векторное произведение [AB × AC] = ${formatVec3(rawNormal)}.`,
        `2. Его длина: √(${rawNormal.x}² + ${rawNormal.y}² + ${rawNormal.z}²) = √${rawNormalSq} = ${rawNormalSqrt.text}.`,
        `3. Делим пополам: S_ABC = 1/2 · ${rawNormalSqrt.text} = ${areaABCText} ≈ ${formatNumber(areaABCNum, 2)} (кв. ед.).`,
      ],
      notebookLines: [
        `Формула: S_ABC = 1/2 · |[AB × AC]|`,
        `5) Площадь грани ABC:`,
        `   [AB × AC] = ${formatVec3(rawNormal)}  (берём несокращённый вектор!)`,
        `   S_ABC = 1/2 · √(${rawNormal.x}² + ${rawNormal.y}² + ${rawNormal.z}²) = 1/2 · √${rawNormalSq} = ${areaABCText} ≈ ${formatNumber(areaABCNum, 2)}.`,
      ],
    },
    {
      id: 'p-step-6',
      number: 6,
      title: 'Объём пирамиды ABCD',
      summaryResult: `V = ${volumeText} ≈ ${formatNumber(volumeNum, 2)}`,
      formulaTitle: '1/6 модуля смешанного произведения векторов AB, AC, AD',
      formulaTex: 'V = 1/6 · | (AB, AC, AD) |',
      beginnerNote:
        'Лайфхак: смешанное произведение — это просто скалярное произведение вектора [AB × AC] (мы его уже нашли!) на вектор AD. Берём модуль и делим на 6. Если получился 0 — все точки лежат в одной плоскости.',
      stepsText: [
        `1. Смешанное произведение (AB, AC, AD) = [AB × AC] · AD = ${rawNormal.x}·${formatParensNumber(vecAD.x)} + ${rawNormal.y}·${formatParensNumber(vecAD.y)} + ${rawNormal.z}·${formatParensNumber(vecAD.z)} = ${mixedProduct}.`,
        `2. Объём пирамиды: V = 1/6 · |${mixedProduct}| = ${volumeText} ≈ ${formatNumber(volumeNum, 2)} (куб. ед.).`,
      ],
      notebookLines: [
        `Формула: V = 1/6 · | (AB, AC, AD) |`,
        `6) Объём пирамиды ABCD:`,
        `   (AB, AC, AD) = [AB × AC] · AD = ${rawNormal.x}·${formatParensNumber(vecAD.x)} + ${formatParensNumber(rawNormal.y)}·${formatParensNumber(vecAD.y)} + ${formatParensNumber(rawNormal.z)}·${formatParensNumber(vecAD.z)} = ${mixedProduct}`,
        `   V = 1/6 · |${mixedProduct}| = ${volumeText} ≈ ${formatNumber(volumeNum, 2)}.`,
      ],
    },
    {
      id: 'p-step-7',
      number: 7,
      title: 'Уравнение высоты из вершины D и её длина',
      summaryResult: `${heightEq},  h = ${heightLengthText}`,
      formulaTitle: 'Высота перпендикулярна плоскости (направляющий вектор = n) + расстояние от D до ABC',
      formulaTex: '(x - x_D)/A = (y - y_D)/B = (z - z_D)/C;   h = |Ax_D + By_D + Cz_D + D₀| / √(A² + B² + C²)',
      beginnerNote:
        'Высота идёт из D перпендикулярно плоскости ABC, значит её направляющий вектор — это та же нормаль n = (A; B; C)! А длину высоты h находим, подставив точку D в уравнение плоскости и разделив на длину нормали.',
      stepsText: [
        `1. Уравнение высоты через D(${D.x}; ${D.y}; ${D.z}) вдоль нормали n = (${planeA}; ${planeB}; ${planeC}):`,
        `   ${heightEq}.`,
        `2. Длина высоты: h = |${planeA}·${formatParensNumber(D.x)} + ${formatParensNumber(planeB)}·${formatParensNumber(D.y)} + ${formatParensNumber(planeC)}·${formatParensNumber(D.z)} + ${formatParensNumber(planeD)}| / √(${planeA}² + ${planeB}² + ${planeC}²) = ${Math.abs(planeEvalD)} / ${sqrtN.text} = ${heightLengthText} ≈ ${formatNumber(heightLengthNum, 2)}.`,
      ],
      notebookLines: [
        `Формулы: (x - x_D)/A = (y - y_D)/B = (z - z_D)/C  и  h = |Ax_D + By_D + Cz_D + D| / √(A² + B² + C²)`,
        `7) Уравнение высоты DH (через D(${D.x}; ${D.y}; ${D.z}), направляющий вектор n = (${planeA}; ${planeB}; ${planeC})):`,
        `   ${heightEq}.`,
        `   Длина высоты:`,
        `   h = |${planeA}·${formatParensNumber(D.x)} + ${formatParensNumber(planeB)}·${formatParensNumber(D.y)} + ${formatParensNumber(planeC)}·${formatParensNumber(D.z)} + ${formatParensNumber(planeD)}| / ${sqrtN.text} = ${Math.abs(planeEvalD)} / ${sqrtN.text} = ${heightLengthText}.`,
      ],
    },
    {
      id: 'p-step-8',
      number: 8,
      title: 'Точка пересечения высоты с плоскостью ABC',
      summaryResult: `H${HStr}`,
      formulaTitle: 'Параметрическая подстановка прямой DH в плоскость ABC',
      formulaTex: 'x = x_D + At,  y = y_D + Bt,  z = z_D + Ct  →  подставляем в Ax + By + Cz + D₀ = 0',
      beginnerNote:
        'Это самый технический пункт, но алгоритм железный: приравниваем каноническое уравнение высоты к параметру t, выражаем x, y, z через t, подставляем в уравнение плоскости, находим число t и возвращаемся обратно в x, y, z.',
      stepsText: [
        `1. Записываем высоту параметрически: ${heightParametric.join('; ')}.`,
        `2. Подставляем в плоскость ${planeEq}: ${planeA}(${heightParametric[0].slice(4)}) + ${formatParensNumber(planeB)}(${heightParametric[1].slice(4)}) + ${formatParensNumber(planeC)}(${heightParametric[2].slice(4)}) + ${formatParensNumber(planeD)} = 0.`,
        `3. Собираем слагаемые: ${lenSqN}t + (${planeEvalD}) = 0  ⇒  t = ${tFracStr}.`,
        `4. Подставляем t = ${tFracStr} обратно в x, y, z и получаем основание высоты H${HStr} ≈ (${formatNumber(H.x, 2)}; ${formatNumber(H.y, 2)}; ${formatNumber(H.z, 2)}).`,
      ],
      notebookLines: [
        `Формула: Подстановка параметрических уравнений прямой в уравнение плоскости Ax + By + Cz + D = 0`,
        `8) Точка пересечения H высоты с плоскостью ABC:`,
        `   Параметрически: ${heightParametric.join(', ')}.`,
        `   Подставим в уравнение плоскости ${planeEq}:`,
        `   ${lenSqN}t + (${planeEvalD}) = 0  ⇒  t = ${tFracStr}.`,
        `   Тогда H = ${HStr}.`,
      ],
    },
    {
      id: 'p-step-9',
      number: 9,
      title: 'Плоскость через точку D параллельно ABC',
      summaryResult: parallelPlaneEq,
      formulaTitle: 'Параллельные плоскости имеют ту же нормаль n = (A; B; C)',
      formulaTex: 'A(x - x_D) + B(y - y_D) + C(z - z_D) = 0',
      beginnerNote:
        'Очень лёгкий пункт! Берём те же числа A, B, C из плоскости ABC и подставляем координаты точки D.',
      stepsText: [
        `1. Нормаль прежняя: n = (${planeA}; ${planeB}; ${planeC}).`,
        `2. Подставляем точку D(${D.x}; ${D.y}; ${D.z}): ${planeA}·${formatShift('x', D.x)} + ${formatParensNumber(planeB)}·${formatShift('y', D.y)} + ${formatParensNumber(planeC)}·${formatShift('z', D.z)} = 0.`,
        `3. Раскрываем скобки: ${parallelPlaneEq}.`,
      ],
      notebookLines: [
        `Формула: A(x - x_D) + B(y - y_D) + C(z - z_D) = 0  (нормаль n = (A; B; C) та же)`,
        `9) Плоскость через D(${D.x}; ${D.y}; ${D.z}) параллельно ABC:`,
        `   ${planeA}${formatShift('x', D.x)} + ${formatParensNumber(planeB)}${formatShift('y', D.y)} + ${formatParensNumber(planeC)}${formatShift('z', D.z)} = 0  ⇒  ${parallelPlaneEq}.`,
      ],
    },
    {
      id: 'p-step-10',
      number: 10,
      title: 'Прямая через C || AD и расстояние между ними',
      summaryResult: `${parallelLineCEq},  d = ${parallelLinesDistText}`,
      formulaTitle: 'Тот же направляющий вектор AD + высота параллелограмма на AC и AD',
      formulaTex: '(x - x_C)/l = (y - y_C)/m = (z - z_C)/n;   d = |[AC × AD]| / |AD|',
      beginnerNote:
        'Для уравнения новой прямой просто меняем точку A на C в уравнении из пункта 3 (знаменатели те же!). А расстояние между двумя параллельными прямыми равно расстоянию от точки C до прямой AD — считаем по формуле через векторное произведение [AC × AD].',
      stepsText: [
        `1. Уравнение прямой через C(${C.x}; ${C.y}; ${C.z}) с тем же вектором AD${formatVec3(vecAD)}:`,
        `   ${parallelLineCEq}.`,
        `2. Для расстояния берём вектор AC = ${formatVec3(vecAC)} и считаем [AC × AD] = ${formatVec3(crossACAD)}.`,
        `3. |[AC × AD]| = √(${crossACAD.x}² + ${crossACAD.y}² + ${crossACAD.z}²) = √${crossACADSq} = ${crossACADSqrt.text}.`,
        `4. Делим на |AD| = ${sqrtAD.text}: d = ${parallelLinesDistText} ≈ ${formatNumber(exactDistNum, 2)}.`,
      ],
      notebookLines: [
        `Формулы: (x - x_C)/l = (y - y_C)/m = (z - z_C)/n  и  d = |[AC × AD]| / |AD|`,
        `10) Прямая через C(${C.x}; ${C.y}; ${C.z}) параллельно AD:`,
        `    ${parallelLineCEq}.`,
        `    Расстояние между прямыми (от точки C до прямой AD):`,
        `    [AC × AD] = ${formatVec3(crossACAD)},  |[AC × AD]| = √${crossACADSq} = ${crossACADSqrt.text}`,
        `    d = |[AC × AD]| / |AD| = ${crossACADSqrt.text} / ${sqrtAD.text} = ${parallelLinesDistText} ≈ ${formatNumber(exactDistNum, 2)}.`,
      ],
    },
  ];

  return {
    isCoplanar,
    isBaseDegenerate,
    A,
    B,
    C,
    D,
    H,
    vecAB,
    vecAC,
    vecAD,
    angleAB_ADDeg,
    cosAB_AD,
    rawNormal,
    planeA,
    planeB,
    planeC,
    planeD,
    planeEq,
    lineADEq,
    lineADParametric,
    angleAD_ABCDeg,
    sinAD_ABC,
    areaABCNum,
    areaABCText,
    mixedProduct,
    volumeNum,
    volumeText,
    heightEq,
    heightParametric,
    heightLengthNum,
    heightLengthText,
    parallelPlaneEq,
    parallelLineCEq,
    parallelLinesDistNum: exactDistNum,
    parallelLinesDistText,
    steps,
  };
}
