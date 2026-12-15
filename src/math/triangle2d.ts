import { Point2D } from '../data/variants';
import {
  Fraction,
  formatFraction,
  formatLinearEquation,
  formatNumber,
  formatParensNumber,
  formatShift,
  formatSlopeIntercept,
  normalizeLinearCoeffs,
  simplifyFraction,
  simplifySqrt,
  toFraction,
} from './fractions';

export interface Line2DInfo {
  name: string;
  p1: Point2D;
  p2: Point2D;
  dx: number;
  dy: number;
  A: number;
  B: number;
  C: number;
  generalEq: string;
  isVertical: boolean;
  isHorizontal: boolean;
  slope: Fraction | null;
  intercept: Fraction | null;
  slopeInterceptEq: string;
  canonicalEq: string;
}

export interface TriangleStep {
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
}

export interface Triangle2DSolution {
  isDegenerate: boolean;
  A: Point2D;
  B: Point2D;
  C: Point2D;
  E: Point2D; // Midpoint of BC
  D: Point2D; // Foot of altitude from C to AB
  abVector: Point2D;
  abLengthSq: number;
  abLengthText: string;
  abLengthNum: number;
  lineAB: Line2DInfo;
  lineBC: Line2DInfo;
  lineAC: Line2DInfo;
  lineAE: Line2DInfo;
  lineCD: Line2DInfo;
  lineParallelC: Line2DInfo;
  baVector: Point2D;
  bcVector: Point2D;
  dotBA_BC: number;
  cosBFraction: string;
  angleBDeg: number;
  angleBRad: number;
  cdLengthNum: number;
  cdLengthText: string;
  steps: TriangleStep[];
}

export function solveLine2D(name: string, p1: Point2D, p2: Point2D): Line2DInfo {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const isVertical = Math.abs(dx) < 1e-9;
  const isHorizontal = Math.abs(dy) < 1e-9;

  const rawA = dy;
  const rawB = -dx;
  const rawC = dx * p1.y - dy * p1.x;
  const [A, B, C] = normalizeLinearCoeffs([rawA, rawB, rawC]);

  const generalEq = formatLinearEquation(
    [
      { coef: A, label: 'x' },
      { coef: B, label: 'y' },
    ],
    C
  );

  let slope: Fraction | null = null;
  let intercept: Fraction | null = null;
  let slopeInterceptEq = '';

  if (isVertical) {
    slope = null;
    intercept = null;
    const xFrac = toFraction(p1.x);
    slopeInterceptEq = `x = ${formatFraction(xFrac.num, xFrac.den)} (k не существует)`;
  } else {
    slope = simplifyFraction(dy, dx);
    const p1xF = toFraction(p1.x);
    const p1yF = toFraction(p1.y);
    const bNum = p1yF.num * p1xF.den * slope.den - slope.num * p1xF.num * p1yF.den;
    const bDen = p1yF.den * p1xF.den * slope.den;
    intercept = simplifyFraction(bNum, bDen);
    slopeInterceptEq = formatSlopeIntercept(slope, intercept);
  }

  const dxF = toFraction(dx);
  const dyF = toFraction(dy);
  const canonicalEq = `${formatShift('x', p1.x)} / ${formatFraction(dxF.num, dxF.den)} = ${formatShift('y', p1.y)} / ${formatFraction(dyF.num, dyF.den)}`;

  return {
    name,
    p1,
    p2,
    dx,
    dy,
    A,
    B,
    C,
    generalEq,
    isVertical,
    isHorizontal,
    slope,
    intercept,
    slopeInterceptEq,
    canonicalEq,
  };
}

function formatPt2D(p: Point2D): string {
  const xF = toFraction(p.x);
  const yF = toFraction(p.y);
  return `(${formatFraction(xF.num, xF.den)}; ${formatFraction(yF.num, yF.den)})`;
}

export function solveTriangle2D(A: Point2D, B: Point2D, C: Point2D): Triangle2DSolution {
  const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x));
  const isDegenerate = area2 < 1e-9;

  const abVector: Point2D = { x: B.x - A.x, y: B.y - A.y };
  const abLengthSq = abVector.x * abVector.x + abVector.y * abVector.y;
  const abSqrt = simplifySqrt(abLengthSq);
  const abLengthText =
    abSqrt.inside === 1 ? `${abSqrt.outside}` : `${abSqrt.text} ≈ ${formatNumber(abSqrt.value, 2)}`;

  const lineAB = solveLine2D('AB', A, B);
  const lineBC = solveLine2D('BC', B, C);
  const lineAC = solveLine2D('AC', A, C);

  const baVector: Point2D = { x: A.x - B.x, y: A.y - B.y };
  const bcVector: Point2D = { x: C.x - B.x, y: C.y - B.y };
  const dotBA_BC = baVector.x * bcVector.x + baVector.y * bcVector.y;
  const baLenSq = baVector.x * baVector.x + baVector.y * baVector.y;
  const bcLenSq = bcVector.x * bcVector.x + bcVector.y * bcVector.y;
  const baSqrt = simplifySqrt(baLenSq);
  const bcSqrt = simplifySqrt(bcLenSq);
  const prodLen = baSqrt.value * bcSqrt.value;
  const cosVal = prodLen > 0 ? Math.max(-1, Math.min(1, dotBA_BC / prodLen)) : 1;
  const angleBRad = Math.acos(cosVal);
  const angleBDeg = (angleBRad * 180) / Math.PI;

  const radProd = simplifySqrt(baLenSq * bcLenSq);
  let cosBFraction = '';
  if (dotBA_BC === 0) {
    cosBFraction = '0';
  } else if (radProd.inside === 1) {
    cosBFraction = formatFraction(dotBA_BC, radProd.outside);
  } else {
    const f = simplifyFraction(dotBA_BC, radProd.outside);
    const numStr = f.num === 1 ? '' : f.num === -1 ? '-' : `${f.num}`;
    if (f.den === 1) {
      cosBFraction = `${f.num} / √${radProd.inside}`;
    } else {
      cosBFraction = `${numStr === '' ? '1' : numStr === '-' ? '-1' : numStr} / (${f.den}√${radProd.inside})`;
    }
  }

  const E: Point2D = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
  const lineAE = solveLine2D('AE', A, E);

  const cdRawA = abVector.x;
  const cdRawB = abVector.y;
  const cdRawC = -(cdRawA * C.x + cdRawB * C.y);
  const [cdA, cdB, cdC] = normalizeLinearCoeffs([cdRawA, cdRawB, cdRawC]);
  const acVec = { x: C.x - A.x, y: C.y - A.y };
  const tProj = abLengthSq > 0 ? (acVec.x * abVector.x + acVec.y * abVector.y) / abLengthSq : 0;
  const D: Point2D = {
    x: A.x + tProj * abVector.x,
    y: A.y + tProj * abVector.y,
  };
  const lineCD: Line2DInfo = (() => {
    const isVertical = Math.abs(cdB) < 1e-9;
    const isHorizontal = Math.abs(cdA) < 1e-9;
    const generalEq = formatLinearEquation(
      [
        { coef: cdA, label: 'x' },
        { coef: cdB, label: 'y' },
      ],
      cdC
    );
    let slope: Fraction | null = null;
    let intercept: Fraction | null = null;
    let slopeInterceptEq = '';
    if (isVertical) {
      const xF = toFraction(C.x);
      slopeInterceptEq = `x = ${formatFraction(xF.num, xF.den)} (k не существует)`;
    } else {
      slope = simplifyFraction(-cdA, cdB);
      const bF = simplifyFraction(-cdC, cdB);
      intercept = bF;
      slopeInterceptEq = formatSlopeIntercept(slope, intercept);
    }
    return {
      name: 'CD',
      p1: C,
      p2: D,
      dx: D.x - C.x,
      dy: D.y - C.y,
      A: cdA,
      B: cdB,
      C: cdC,
      generalEq,
      isVertical,
      isHorizontal,
      slope,
      intercept,
      slopeInterceptEq,
      canonicalEq: generalEq,
    };
  })();

  const cdDistNumAbs = Math.abs(lineAB.A * C.x + lineAB.B * C.y + lineAB.C);
  const cdNormSq = lineAB.A * lineAB.A + lineAB.B * lineAB.B;
  const cdNormSqrt = simplifySqrt(cdNormSq);
  const cdLengthNum = cdNormSqrt.value > 0 ? cdDistNumAbs / cdNormSqrt.value : 0;
  let cdLengthText = '';
  if (cdDistNumAbs === 0) {
    cdLengthText = '0';
  } else if (cdNormSqrt.inside === 1) {
    cdLengthText = `${formatFraction(cdDistNumAbs, cdNormSqrt.outside)}`;
  } else {
    const frac = simplifyFraction(cdDistNumAbs, cdNormSqrt.outside);
    const denPart = frac.den === 1 ? `√${cdNormSqrt.inside}` : `${frac.den}√${cdNormSqrt.inside}`;
    cdLengthText = `${frac.num} / ${denPart} ≈ ${formatNumber(cdLengthNum, 2)}`;
  }

  const parC = -(lineAB.A * C.x + lineAB.B * C.y);
  const [pA, pB, pC] = normalizeLinearCoeffs([lineAB.A, lineAB.B, parC]);
  const lineParallelC: Line2DInfo = (() => {
    const isVertical = Math.abs(pB) < 1e-9;
    const isHorizontal = Math.abs(pA) < 1e-9;
    const generalEq = formatLinearEquation(
      [
        { coef: pA, label: 'x' },
        { coef: pB, label: 'y' },
      ],
      pC
    );
    let slope: Fraction | null = null;
    let intercept: Fraction | null = null;
    let slopeInterceptEq = '';
    if (isVertical) {
      const xF = toFraction(C.x);
      slopeInterceptEq = `x = ${formatFraction(xF.num, xF.den)} (k не существует)`;
    } else {
      slope = simplifyFraction(-pA, pB);
      intercept = simplifyFraction(-pC, pB);
      slopeInterceptEq = formatSlopeIntercept(slope, intercept);
    }
    return {
      name: 'l || AB',
      p1: C,
      p2: { x: C.x + abVector.x, y: C.y + abVector.y },
      dx: abVector.x,
      dy: abVector.y,
      A: pA,
      B: pB,
      C: pC,
      generalEq,
      isVertical,
      isHorizontal,
      slope,
      intercept,
      slopeInterceptEq,
      canonicalEq: generalEq,
    };
  })();

  const steps: TriangleStep[] = [
    {
      id: 'step-1',
      number: 1,
      title: 'Длина стороны AB',
      summaryResult: `|AB| = ${abSqrt.inside === 1 ? abSqrt.outside : `${abSqrt.text} (≈ ${formatNumber(abSqrt.value, 2)})`}`,
      formulaTitle: 'Расстояние между двумя точками',
      formulaTex: '|AB| = √((x_B - x_A)² + (y_B - y_A)²)',
      beginnerNote:
        'Из координат КОНЦА (точка B) вычитаем координаты НАЧАЛА (точка A). Возводим оба числа в квадрат (минус при этом всегда пропадает!), складываем и извлекаем корень.',
      stepsText: [
        `1. Найдём разности координат: Δx = ${B.x} - ${formatParensNumber(A.x)} = ${abVector.x};  Δy = ${B.y} - ${formatParensNumber(A.y)} = ${abVector.y}.`,
        `2. Подставляем в корень: |AB| = √(${formatParensNumber(abVector.x)}² + ${formatParensNumber(abVector.y)}²) = √(${abVector.x * abVector.x} + ${abVector.y * abVector.y}) = √${abLengthSq}.`,
        abSqrt.inside === 1
          ? `3. Корень извлекается нацело: √${abLengthSq} = ${abSqrt.outside}.`
          : `3. Упрощаем корень (выносим квадрат множителя): √${abLengthSq} = ${abSqrt.text} ≈ ${formatNumber(abSqrt.value, 2)}.`,
      ],
      notebookLines: [
        `Формула: |AB| = √((x_B - x_A)² + (y_B - y_A)²)`,
        `1) Найдём длину стороны AB:`,
        `   |AB| = √((${B.x} - ${formatParensNumber(A.x)})² + (${B.y} - ${formatParensNumber(A.y)})²) = √(${abVector.x * abVector.x} + ${abVector.y * abVector.y}) = √${abLengthSq}${abSqrt.inside === 1 ? ` = ${abSqrt.outside}` : abSqrt.outside > 1 ? ` = ${abSqrt.text}` : ''}.`,
        `   Ответ: |AB| = ${abSqrt.text}.`,
      ],
    },
    {
      id: 'step-2',
      number: 2,
      title: 'Уравнения сторон AB и BC и их угловые коэффициенты',
      summaryResult: `AB: ${lineAB.slopeInterceptEq}  |  BC: ${lineBC.slopeInterceptEq}`,
      formulaTitle: 'Уравнение прямой по двум точкам',
      formulaTex: '(x - x₁)/(x₂ - x₁) = (y - y₁)/(y₂ - y₁)   →   y = kx + b',
      beginnerNote:
        'Подставляем две точки в «двухэтажную» дробь, затем умножаем крест-накрест и выражаем y — число перед x и будет угловым коэффициентом k. Внимание: если знаменатель равен 0, на ноль НЕ делим!',
      warningNote:
        lineAB.isVertical || lineAB.isHorizontal || lineBC.isVertical || lineBC.isHorizontal
          ? 'В вашем варианте одна из прямых вертикальна или горизонтальна! В тетради обязательно напишите: «Так как координаты совпадают, прямая имеет вид ...» — делить на ноль нельзя.'
          : undefined,
      stepsText: [
        `Прямая AB через A(${A.x}; ${A.y}) и B(${B.x}; ${B.y}):`,
        lineAB.isVertical
          ? `• Так как x_A = x_B = ${A.x}, прямая вертикальна: x = ${A.x} (или ${lineAB.generalEq}). Угловой коэффициент k не существует.`
          : lineAB.isHorizontal
          ? `• Так как y_A = y_B = ${A.y}, прямая горизонтальна: y = ${A.y} (или ${lineAB.generalEq}). Угловой коэффициент k_AB = 0.`
          : `• Канонически: ${lineAB.canonicalEq}. Перемножаем крест-накрест → ${lineAB.generalEq}. Выражаем y → ${lineAB.slopeInterceptEq}, значит k_AB = ${formatFraction(lineAB.slope!.num, lineAB.slope!.den)}.`,
        `Прямая BC через B(${B.x}; ${B.y}) и C(${C.x}; ${C.y}):`,
        lineBC.isVertical
          ? `• Так как x_B = x_C = ${B.x}, прямая вертикальна: x = ${B.x} (или ${lineBC.generalEq}). Угловой коэффициент k не существует.`
          : lineBC.isHorizontal
          ? `• Так как y_B = y_C = ${B.y}, прямая горизонтальна: y = ${B.y} (или ${lineBC.generalEq}). Угловой коэффициент k_BC = 0.`
          : `• Канонически: ${lineBC.canonicalEq}. Перемножаем крест-накрест → ${lineBC.generalEq}. Выражаем y → ${lineBC.slopeInterceptEq}, значит k_BC = ${formatFraction(lineBC.slope!.num, lineBC.slope!.den)}.`,
      ],
      notebookLines: [
        `Формула: (x - x₁)/(x₂ - x₁) = (y - y₁)/(y₂ - y₁)   ⇒   y = kx + b`,
        `2) Составим уравнения сторон AB и BC:`,
        `   а) Сторона AB, точки A(${A.x}; ${A.y}), B(${B.x}; ${B.y}):`,
        lineAB.isVertical
          ? `      Так как x_A = x_B = ${A.x}, уравнение прямой: x = ${A.x}. k_AB не существует.`
          : lineAB.isHorizontal
          ? `      Так как y_A = y_B = ${A.y}, уравнение прямой: y = ${A.y}. k_AB = 0.`
          : `      ${formatShift('x', A.x)} / (${B.x} - ${formatParensNumber(A.x)}) = ${formatShift('y', A.y)} / (${B.y} - ${formatParensNumber(A.y)})`,
        ...(lineAB.isVertical || lineAB.isHorizontal
          ? []
          : [
              `      ${lineAB.canonicalEq}  ⇒  ${lineAB.generalEq}  ⇒  ${lineAB.slopeInterceptEq},  k_AB = ${formatFraction(lineAB.slope!.num, lineAB.slope!.den)}.`,
            ]),
        `   б) Сторона BC, точки B(${B.x}; ${B.y}), C(${C.x}; ${C.y}):`,
        lineBC.isVertical
          ? `      Так как x_B = x_C = ${B.x}, уравнение прямой: x = ${B.x}. k_BC не существует.`
          : lineBC.isHorizontal
          ? `      Так как y_B = y_C = ${B.y}, уравнение прямой: y = ${B.y}. k_BC = 0.`
          : `      ${formatShift('x', B.x)} / (${C.x} - ${formatParensNumber(B.x)}) = ${formatShift('y', B.y)} / (${C.y} - ${formatParensNumber(B.y)})`,
        ...(lineBC.isVertical || lineBC.isHorizontal
          ? []
          : [
              `      ${lineBC.canonicalEq}  ⇒  ${lineBC.generalEq}  ⇒  ${lineBC.slopeInterceptEq},  k_BC = ${formatFraction(lineBC.slope!.num, lineBC.slope!.den)}.`,
            ]),
      ],
    },
    {
      id: 'step-3',
      number: 3,
      title: 'Внутренний угол B',
      summaryResult: `∠B = arccos(${cosBFraction}) ≈ ${formatNumber(angleBDeg, 1)}°`,
      formulaTitle: 'Через векторы из вершины B (универсальный способ)',
      formulaTex: 'cos B = (BA · BC) / (|BA| · |BC|)',
      beginnerNote:
        'Самый надёжный способ, который не ломается даже на вертикальных прямых: берём два вектора, ВЫХОДЯЩИХ из вершины B (то есть BA и BC — обязательно из B в A и из B в C!), считаем скалярное произведение и делим на произведение длин.',
      stepsText: [
        `1. Вектор BA = A - B = (${A.x} - ${formatParensNumber(B.x)}; ${A.y} - ${formatParensNumber(B.y)}) = (${baVector.x}; ${baVector.y}).`,
        `2. Вектор BC = C - B = (${C.x} - ${formatParensNumber(B.x)}; ${C.y} - ${formatParensNumber(B.y)}) = (${bcVector.x}; ${bcVector.y}).`,
        `3. Скалярное произведение: BA · BC = ${baVector.x}·${formatParensNumber(bcVector.x)} + ${baVector.y}·${formatParensNumber(bcVector.y)} = ${dotBA_BC}.`,
        `4. Длины: |BA| = √${baLenSq} = ${baSqrt.text};  |BC| = √${bcLenSq} = ${bcSqrt.text}.`,
        `5. cos B = ${dotBA_BC} / (${baSqrt.text} · ${bcSqrt.text}) = ${cosBFraction} ≈ ${formatNumber(cosVal, 4)}.`,
        `6. ∠B = arccos(${cosBFraction}) ≈ ${formatNumber(angleBDeg, 2)}° (${formatNumber(angleBRad, 3)} рад).`,
      ],
      notebookLines: [
        `Формула: cos B = (BA · BC) / (|BA| · |BC|)`,
        `3) Найдём внутренний угол B через векторы BA и BC:`,
        `   BA = (${A.x} - ${formatParensNumber(B.x)}; ${A.y} - ${formatParensNumber(B.y)}) = (${baVector.x}; ${baVector.y}),  |BA| = √(${baVector.x * baVector.x} + ${baVector.y * baVector.y}) = ${baSqrt.text}`,
        `   BC = (${C.x} - ${formatParensNumber(B.x)}; ${C.y} - ${formatParensNumber(B.y)}) = (${bcVector.x}; ${bcVector.y}),  |BC| = √(${bcVector.x * bcVector.x} + ${bcVector.y * bcVector.y}) = ${bcSqrt.text}`,
        `   cos B = (${baVector.x}·${formatParensNumber(bcVector.x)} + ${baVector.y}·${formatParensNumber(bcVector.y)}) / (${baSqrt.text} · ${baSqrt.text}) = ${cosBFraction}`,
        `   ∠B = arccos(${cosBFraction}) ≈ ${formatNumber(angleBDeg, 1)}°.`,
      ],
    },
    {
      id: 'step-4',
      number: 4,
      title: 'Уравнение медианы AE',
      summaryResult: lineAE.isVertical || lineAE.isHorizontal ? lineAE.generalEq : `${lineAE.generalEq}  (${lineAE.slopeInterceptEq})`,
      formulaTitle: 'Середина отрезка BC + прямая через 2 точки',
      formulaTex: 'x_E = (x_B + x_C)/2,  y_E = (y_B + y_C)/2',
      beginnerNote:
        'Медиана AE соединяет вершину A с серединой противоположной стороны BC (точкой E). Сначала находим середину E (просто среднее арифметическое координат B и C), а потом строим прямую через точки A и E точно так же, как в пункте 2.',
      stepsText: [
        `1. Находим середину BC — точку E: x_E = (${B.x} + ${formatParensNumber(C.x)})/2 = ${formatFraction(toFraction(E.x).num, toFraction(E.x).den)};  y_E = (${B.y} + ${formatParensNumber(C.y)})/2 = ${formatFraction(toFraction(E.y).num, toFraction(E.y).den)}. То есть E${formatPt2D(E)}.`,
        lineAE.isVertical
          ? `2. Так как x_A = x_E = ${formatFraction(toFraction(A.x).num, toFraction(A.x).den)}, уравнение медианы AE: x = ${formatFraction(toFraction(A.x).num, toFraction(A.x).den)}.`
          : lineAE.isHorizontal
          ? `2. Так как y_A = y_E = ${formatFraction(toFraction(A.y).num, toFraction(A.y).den)}, уравнение медианы AE: y = ${formatFraction(toFraction(A.y).num, toFraction(A.y).den)}.`
          : `2. Прямая через A(${A.x}; ${A.y}) и E${formatPt2D(E)}: ${lineAE.canonicalEq}.`,
        lineAE.isVertical || lineAE.isHorizontal
          ? `3. Общее уравнение: ${lineAE.generalEq}.`
          : `3. Упрощаем крест-накрест → ${lineAE.generalEq} (или ${lineAE.slopeInterceptEq}).`,
      ],
      notebookLines: [
        `Формулы: x_E = (x_B + x_C)/2, y_E = (y_B + y_C)/2  и  (x - x_A)/(x_E - x_A) = (y - y_A)/(y_E - y_A)`,
        `4) Найдём уравнение медианы AE (E — середина BC):`,
        `   x_E = (${B.x} + ${formatParensNumber(C.x)}) / 2 = ${formatFraction(toFraction(E.x).num, toFraction(E.x).den)},   y_E = (${B.y} + ${formatParensNumber(C.y)}) / 2 = ${formatFraction(toFraction(E.y).num, toFraction(E.y).den)}  ⇒  E${formatPt2D(E)}`,
        `   Уравнение прямой AE через A(${A.x}; ${A.y}) и E${formatPt2D(E)}:`,
        lineAE.isVertical || lineAE.isHorizontal
          ? `   ${lineAE.slopeInterceptEq}  (${lineAE.generalEq}).`
          : `   ${lineAE.canonicalEq}  ⇒  ${lineAE.generalEq}  (${lineAE.slopeInterceptEq}).`,
      ],
    },
    {
      id: 'step-5',
      number: 5,
      title: 'Уравнение и длина высоты CD',
      summaryResult: `CD: ${lineCD.generalEq},  |CD| = ${cdLengthText}`,
      formulaTitle: 'Перпендикуляр через вектор нормали + расстояние от точки до прямой',
      formulaTex: 'x_AB(x - x_C) + y_AB(y - y_C) = 0;   |CD| = |A·x_C + B·y_C + C₀| / √(A² + B²)',
      beginnerNote:
        'Высота CD падает из вершины C на сторону AB под углом 90°. Значит, вектор стороны AB перпендикулярен высоте CD — то есть AB является нормальным вектором для прямой CD! Это работает всегда. А длину |CD| находим по формуле расстояния от точки C до прямой AB.',
      stepsText: [
        `1. Вектор AB = (${abVector.x}; ${abVector.y}) — вектор нормали к высоте CD.`,
        `2. Пишем уравнение через точку C(${C.x}; ${C.y}): ${abVector.x}·${formatShift('x', C.x)} + ${formatParensNumber(abVector.y)}·${formatShift('y', C.y)} = 0.`,
        `3. Раскрываем скобки и сокращаем: ${lineCD.generalEq}${lineCD.isVertical ? '' : ` (или ${lineCD.slopeInterceptEq})`}.`,
        `4. Длина высоты |CD| = расстояние от C(${C.x}; ${C.y}) до прямой AB (${lineAB.generalEq}):`,
        `   |CD| = |${lineAB.A}·${formatParensNumber(C.x)} + ${formatParensNumber(lineAB.B)}·${formatParensNumber(C.y)} + ${formatParensNumber(lineAB.C)}| / √(${lineAB.A}² + ${lineAB.B}²) = ${cdDistNumAbs} / ${cdNormSqrt.text} = ${cdLengthText}.`,
      ],
      notebookLines: [
        `Формулы: A_AB(x - x_C) + B_AB(y - y_C) = 0  и  d = |Ax_C + By_C + C| / √(A² + B²)`,
        `5) Уравнение и длина высоты CD (CD ⊥ AB):`,
        `   Вектор AB(${abVector.x}; ${abVector.y}) — нормаль к CD:`,
        `   ${abVector.x}${formatShift('x', C.x)} + ${formatParensNumber(abVector.y)}${formatShift('y', C.y)} = 0  ⇒  ${lineCD.generalEq}${lineCD.isVertical ? '' : ` (${lineCD.slopeInterceptEq})`}.`,
        `   Длина высоты CD (расстояние от C(${C.x}; ${C.y}) до AB: ${lineAB.generalEq}):`,
        `   |CD| = |${lineAB.A}·${formatParensNumber(C.x)} + ${formatParensNumber(lineAB.B)}·${formatParensNumber(C.y)} + ${formatParensNumber(lineAB.C)}| / √(${lineAB.A}² + ${lineAB.B}²) = ${cdDistNumAbs} / ${cdNormSqrt.text} = ${cdLengthText}.`,
      ],
    },
    {
      id: 'step-6',
      number: 6,
      title: 'Уравнение прямой через C параллельно AB',
      summaryResult: lineParallelC.isVertical || lineParallelC.isHorizontal ? lineParallelC.generalEq : `${lineParallelC.generalEq}  (${lineParallelC.slopeInterceptEq})`,
      formulaTitle: 'Параллельные прямые имеют одинаковые коэффициенты A, B (и одинаковый k)',
      formulaTex: 'A(x - x_C) + B(y - y_C) = 0',
      beginnerNote:
        'Если прямая параллельна AB, она наклонена точно так же! Берём коэффициенты A и B из общего уравнения прямой AB (${lineAB.generalEq}) и просто подставляем координаты точки C.',
      stepsText: [
        `1. Из уравнения AB (${lineAB.generalEq}) берём коэффициенты A = ${lineAB.A}, B = ${lineAB.B}.`,
        `2. Подставляем точку C(${C.x}; ${C.y}): ${lineAB.A}·${formatShift('x', C.x)} + ${formatParensNumber(lineAB.B)}·${formatShift('y', C.y)} = 0.`,
        `3. Упрощаем → ${lineParallelC.generalEq}${lineParallelC.isVertical ? '' : ` (или ${lineParallelC.slopeInterceptEq})`}.`,
      ],
      notebookLines: [
        `Формула: A(x - x_C) + B(y - y_C) = 0  (коэффициенты A и B берутся из AB)`,
        `6) Прямая через точку C(${C.x}; ${C.y}) параллельно AB (${lineAB.generalEq}):`,
        `   Так как прямые параллельны, берём те же A = ${lineAB.A}, B = ${lineAB.B}:`,
        `   ${lineAB.A}${formatShift('x', C.x)} + ${formatParensNumber(lineAB.B)}${formatShift('y', C.y)} = 0  ⇒  ${lineParallelC.generalEq}${lineParallelC.isVertical ? '' : ` (${lineParallelC.slopeInterceptEq})`}.`,
      ],
    },
    {
      id: 'step-7',
      number: 7,
      title: 'Чертёж в системе координат xOy',
      summaryResult: `A${formatPt2D(A)}, B${formatPt2D(B)}, C${formatPt2D(C)}, E${formatPt2D(E)}`,
      formulaTitle: 'Порядок построения на клетчатом листе',
      formulaTex: 'Оси Ox и Oy → вершины A, B, C → треугольник → медиана AE, высота CD, прямая || AB',
      beginnerNote:
        'Начерти оси Ox (вправо) и Oy (вверх), подпиши 0 и единичный отрезок (1 или 2 клетки). Поставь точки A, B, C, соедини в треугольник. Затем поставь середину E на BC и проведи AE, опусти перпендикуляр CD на AB (или на продолжение AB!), и проведи через C линию, параллельную AB.',
      stepsText: [
        `1. Отмечаем вершины: A${formatPt2D(A)}, B${formatPt2D(B)}, C${formatPt2D(C)}.`,
        `2. На стороне BC ставим середину E${formatPt2D(E)} и проводим медиану AE.`,
        `3. Из вершины C опускаем перпендикуляр на прямую AB — точка D${formatPt2D(D)} (если угол тупой, D лежит на продолжении стороны AB!).`,
        `4. Через C проводим пунктирную прямую параллельно AB.`,
      ],
      notebookLines: [
        `7) Чертёж в системе координат xOy:`,
        `   Отмечаем точки A${formatPt2D(A)}, B${formatPt2D(B)}, C${formatPt2D(C)}, середину E${formatPt2D(E)} и основание высоты D${formatPt2D(D)}.`,
        `   (Перерисуйте по клеткам с масштабом 1 ед. = 1 или 2 клетки.)`,
      ],
    },
  ];

  return {
    isDegenerate,
    A,
    B,
    C,
    E,
    D,
    abVector,
    abLengthSq,
    abLengthText,
    abLengthNum: abSqrt.value,
    lineAB,
    lineBC,
    lineAC,
    lineAE,
    lineCD,
    lineParallelC,
    baVector,
    bcVector,
    dotBA_BC,
    cosBFraction,
    angleBDeg,
    angleBRad,
    cdLengthNum: cdLengthNum,
    cdLengthText,
    steps,
  };
}
