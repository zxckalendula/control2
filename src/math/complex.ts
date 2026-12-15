import { formatFraction, formatNumber, formatParensNumber, simplifyFraction, simplifySqrt } from './fractions';

export interface ComplexNum {
  re: number;
  im: number;
}

export interface ComplexStepResult {
  title: string;
  formula: string;
  summary: string;
  beginnerNote: string;
  stepsText: string[];
  notebookLines: string[];
  resultPoint?: ComplexNum;
}

export function formatComplex(z: ComplexNum): string {
  const re = Math.abs(z.re) < 1e-9 ? 0 : z.re;
  const im = Math.abs(z.im) < 1e-9 ? 0 : z.im;
  if (re === 0 && im === 0) return '0';
  if (im === 0) return formatNumber(re, 2);
  const absIm = Math.abs(im);
  const imUnit = absIm === 1 ? 'i' : `${formatNumber(absIm, 2)}i`;
  if (re === 0) return im < 0 ? `-${imUnit}` : imUnit;
  return im < 0 ? `${formatNumber(re, 2)} - ${imUnit}` : `${formatNumber(re, 2)} + ${imUnit}`;
}

export function solveComplexPair(z1: ComplexNum, z2: ComplexNum, powerN = 3): ComplexStepResult[] {
  const sum: ComplexNum = { re: z1.re + z2.re, im: z1.im + z2.im };
  const diff: ComplexNum = { re: z1.re - z2.re, im: z1.im - z2.im };

  const ac = z1.re * z2.re;
  const ad = z1.re * z2.im;
  const bc = z1.im * z2.re;
  const bd = z1.im * z2.im;
  const prod: ComplexNum = { re: ac - bd, im: ad + bc };

  const denom = z2.re * z2.re + z2.im * z2.im;
  const conjZ2: ComplexNum = { re: z2.re, im: -z2.im };
  const numRe = z1.re * conjZ2.re - z1.im * conjZ2.im;
  const numIm = z1.re * conjZ2.im + z1.im * conjZ2.re;
  const divReF = denom !== 0 ? simplifyFraction(numRe, denom) : { num: 0, den: 1 };
  const divImF = denom !== 0 ? simplifyFraction(numIm, denom) : { num: 0, den: 1 };
  const divResult: ComplexNum = denom !== 0 ? { re: numRe / denom, im: numIm / denom } : { re: 0, im: 0 };

  const divExactText =
    denom === 0
      ? 'На 0 делить нельзя!'
      : (() => {
          const rePart = divReF.num === 0 ? '' : formatFraction(divReF.num, divReF.den);
          const imAbs = Math.abs(divImF.num);
          const imFrac = formatFraction(imAbs, divImF.den);
          const imPart = divImF.num === 0 ? '' : imFrac === '1' ? 'i' : `${imFrac}i`;
          if (!rePart && !imPart) return '0';
          if (!rePart) return divImF.num < 0 ? `-${imPart}` : imPart;
          if (!imPart) return rePart;
          return divImF.num < 0 ? `${rePart} - ${imPart}` : `${rePart} + ${imPart}`;
        })();

  const rSq = z1.re * z1.re + z1.im * z1.im;
  const rSqrt = simplifySqrt(rSq);
  const phiRad = Math.atan2(z1.im, z1.re);
  const phiDeg = (phiRad * 180) / Math.PI;
  const quadrantNote =
    z1.re > 0 && z1.im >= 0
      ? 'I четверть: φ = arctg(|b/a|)'
      : z1.re < 0 && z1.im >= 0
      ? 'II четверть: φ = π - arctg(|b/a|)'
      : z1.re < 0 && z1.im < 0
      ? 'III четверть: φ = -π + arctg(|b/a|)'
      : z1.re > 0 && z1.im < 0
      ? 'IV четверть: φ = -arctg(|b/a|)'
      : z1.re === 0 && z1.im > 0
      ? 'На верхней мнимой оси: φ = π/2'
      : z1.re === 0 && z1.im < 0
      ? 'На нижней мнимой оси: φ = -π/2'
      : 'Точка в нуле';

  const rPow = Math.pow(rSqrt.value, powerN);
  const phiPowRad = phiRad * powerN;
  const powResult: ComplexNum = {
    re: rPow * Math.cos(phiPowRad),
    im: rPow * Math.sin(phiPowRad),
  };

  return [
    {
      title: 'Сложение и вычитание (z₁ + z₂, z₁ − z₂)',
      formula: '(a + bi) ± (c + di) = (a ± c) + (b ± d)i',
      summary: `z₁ + z₂ = ${formatComplex(sum)}   |   z₁ − z₂ = ${formatComplex(diff)}`,
      beginnerNote:
        'Обычные числа складываются отдельно, а числа с буквой i — отдельно! Относитесь к i как к обычному «x» при сложении.',
      stepsText: [
        `Сложение: (${z1.re} + ${formatParensNumber(z2.re)}) + (${z1.im} + ${formatParensNumber(z2.im)})i = ${formatComplex(sum)}.`,
        `Вычитание: (${z1.re} - ${formatParensNumber(z2.re)}) + (${z1.im} - ${formatParensNumber(z2.im)})i = ${formatComplex(diff)}.`,
      ],
      notebookLines: [
        `Формула: (a + bi) ± (c + di) = (a ± c) + (b ± d)i`,
        `z₁ + z₂ = (${formatComplex(z1)}) + (${formatComplex(z2)}) = (${z1.re} + ${formatParensNumber(z2.re)}) + (${z1.im} + ${formatParensNumber(z2.im)})i = ${formatComplex(sum)}`,
        `z₁ - z₂ = (${formatComplex(z1)}) - (${formatComplex(z2)}) = (${z1.re} - ${formatParensNumber(z2.re)}) + (${z1.im} - ${formatParensNumber(z2.im)})i = ${formatComplex(diff)}`,
      ],
      resultPoint: sum,
    },
    {
      title: 'Умножение (z₁ · z₂)',
      formula: '(a + bi)(c + di) = ac + adi + bci + bdi²,   где i² = -1',
      summary: `z₁ · z₂ = ${formatComplex(prod)}`,
      beginnerNote:
        'Раскрываем скобки фонтанчиком, как в 7 классе. Единственное новое правило: везде, где вылезло i², заменяем его на -1 (то есть меняем знак перед этим числом!).',
      stepsText: [
        `1. Раскрываем скобки: ${z1.re}·${formatParensNumber(z2.re)} + ${z1.re}·${formatParensNumber(z2.im)}i + ${z1.im}·${formatParensNumber(z2.re)}i + ${z1.im}·${formatParensNumber(z2.im)}i²`,
        `2. Считаем и заменяем i² = -1: ${ac} + (${ad + bc})i + (${bd})·(-1) = (${ac} - ${formatParensNumber(bd)}) + (${ad + bc})i`,
        `3. Ответ: ${formatComplex(prod)}.`,
      ],
      notebookLines: [
        `Формула: (a + bi)(c + di) = (ac - bd) + (ad + bc)i  (т.к. i² = -1)`,
        `z₁ · z₂ = (${formatComplex(z1)})(${formatComplex(z2)}) = ${ac} + ${formatParensNumber(ad)}i + ${formatParensNumber(bc)}i + ${formatParensNumber(bd)}i² =`,
        `        = (${ac} - ${formatParensNumber(bd)}) + (${ad + bc})i = ${formatComplex(prod)}.`,
      ],
      resultPoint: prod,
    },
    {
      title: 'Деление (z₁ / z₂)',
      formula: 'z₁ / z₂ = (z₁ · z̄₂) / (c² + d²),   где z̄₂ = c - di',
      summary: `z₁ / z₂ = ${divExactText}`,
      beginnerNote:
        'Чтобы убрать i из знаменателя, умножаем верх и низ дроби на «сопряжённое» к знаменателю — это то же число z₂, но с противоположным знаком перед i. В знаменателе всегда выйдет просто сумма квадратов c² + d²!',
      stepsText: [
        `1. Сопряжённое к z₂(${formatComplex(z2)}) это z̄₂ = ${formatComplex(conjZ2)}.`,
        `2. Знаменатель: ${z2.re}² + ${formatParensNumber(z2.im)}² = ${z2.re * z2.re} + ${z2.im * z2.im} = ${denom}.`,
        `3. Числитель (${formatComplex(z1)})·(${formatComplex(conjZ2)}) = ${numRe} + ${formatParensNumber(numIm)}i.`,
        `4. Делим почленно на ${denom}: ${divExactText}.`,
      ],
      notebookLines: [
        `Формула: z₁ / z₂ = (z₁ · z̄₂) / (c² + d²), где z̄₂ = c - di`,
        `z₁ / z₂ = (${formatComplex(z1)}) / (${formatComplex(z2)}) = ((${formatComplex(z1)})(${formatComplex(conjZ2)})) / ((${formatComplex(z2)})(${formatComplex(conjZ2)})) =`,
        `        = (${numRe} + ${formatParensNumber(numIm)}i) / (${z2.re}² + ${formatParensNumber(z2.im)}²) = (${numRe} + ${formatParensNumber(numIm)}i) / ${denom} = ${divExactText}.`,
      ],
      resultPoint: divResult,
    },
    {
      title: 'Модуль, аргумент, тригонометрическая и показательная формы z₁',
      formula: 'r = |z₁| = √(a² + b²),   z₁ = r(cos φ + i sin φ) = r·e^(iφ)',
      summary: `|z₁| = ${rSqrt.text},  φ ≈ ${formatNumber(phiDeg, 1)}° (${formatNumber(phiRad, 3)} рад)`,
      beginnerNote:
        'Представьте z₁ = a + bi как точку (a; b) на плоскости. Модуль r — это расстояние от нуля до точки (по Пифагору). Аргумент φ — угол от положительной оси Ox. Главное — проверьте четверть, чтобы не ошибиться на 180°!',
      stepsText: [
        `1. Модуль: |z₁| = √(${z1.re}² + ${formatParensNumber(z1.im)}²) = √${rSq} = ${rSqrt.text} ≈ ${formatNumber(rSqrt.value, 2)}.`,
        `2. Определяем четверть: точка (${z1.re}; ${z1.im}) → ${quadrantNote}.`,
        `3. Получаем φ ≈ ${formatNumber(phiRad, 3)} рад (≈ ${formatNumber(phiDeg, 1)}°).`,
        `4. Тригонометрическая форма: z₁ = ${rSqrt.text}(cos(${formatNumber(phiRad, 2)}) + i·sin(${formatNumber(phiRad, 2)})).`,
        `5. Показательная форма: z₁ = ${rSqrt.text}·e^(${formatNumber(phiRad, 2)}i).`,
      ],
      notebookLines: [
        `Формулы: |z₁| = √(a² + b²),  φ = arg(z₁),  z₁ = r(cos φ + i sin φ) = r·e^(iφ)`,
        `|z₁| = √(${z1.re}² + ${formatParensNumber(z1.im)}²) = √${rSq}${rSqrt.outside > 1 || rSqrt.inside === 1 ? ` = ${rSqrt.text}` : ''}`,
        `φ = arg(${formatComplex(z1)}) ≈ ${formatNumber(phiRad, 3)} рад (${formatNumber(phiDeg, 1)}°)  [${quadrantNote}]`,
        `z₁ = ${rSqrt.text}(cos(${formatNumber(phiRad, 2)}) + i·sin(${formatNumber(phiRad, 2)})) = ${rSqrt.text}·e^(${formatNumber(phiRad, 2)}i).`,
      ],
      resultPoint: z1,
    },
    {
      title: `Возведение в степень (формула Муавра: z₁^${powerN})`,
      formula: 'z^n = r^n · (cos(nφ) + i sin(nφ))',
      summary: `z₁^${powerN} ≈ ${formatComplex(powResult)}`,
      beginnerNote:
        'Умножать скобку на саму себя 5–10 раз долго. По формуле Муавра модуль просто возводим в степень n, а угол φ умножаем на n!',
      stepsText: [
        `1. Берём модуль r = ${rSqrt.text} и угол φ ≈ ${formatNumber(phiRad, 3)} рад.`,
        `2. Новый модуль: r^${powerN} = (${rSqrt.text})^${powerN} ≈ ${formatNumber(rPow, 2)}.`,
        `3. Новый угол: ${powerN}φ ≈ ${formatNumber(phiPowRad, 3)} рад (${formatNumber((phiPowRad * 180) / Math.PI, 1)}°).`,
        `4. Переводим обратно: z₁^${powerN} ≈ ${formatComplex(powResult)}.`,
      ],
      notebookLines: [
        `Формула Муавра: zⁿ = rⁿ · (cos(nφ) + i sin(nφ))`,
        `z₁^${powerN} = (${rSqrt.text})^${powerN} · (cos(${powerN}·${formatNumber(phiRad, 2)}) + i·sin(${powerN}·${formatNumber(phiRad, 2)})) ≈ ${formatComplex(powResult)}.`,
      ],
      resultPoint: powResult,
    },
  ];
}

export interface QuadraticComplexSolution {
  a: number;
  b: number;
  c: number;
  D: number;
  rootsText: string;
  notebookLines: string[];
}

export function solveComplexQuadratic(a: number, b: number, c: number): QuadraticComplexSolution {
  const safeA = a === 0 ? 1 : a;
  const D = b * b - 4 * safeA * c;
  if (D >= 0) {
    const sqrtD = simplifySqrt(D);
    const x1 = (-b + sqrtD.value) / (2 * safeA);
    const x2 = (-b - sqrtD.value) / (2 * safeA);
    return {
      a: safeA,
      b,
      c,
      D,
      rootsText: `Действительные корни: x₁ = ${formatNumber(x1, 2)}, x₂ = ${formatNumber(x2, 2)}`,
      notebookLines: [
        `Формула: D = b² - 4ac,  x₁,₂ = (-b ± √D) / 2a`,
        `${safeA}x² + ${formatParensNumber(b)}x + ${formatParensNumber(c)} = 0`,
        `D = ${b}² - 4·${safeA}·${formatParensNumber(c)} = ${D} ≥ 0`,
        `x₁ = ${formatNumber(x1, 2)},  x₂ = ${formatNumber(x2, 2)}.`,
      ],
    };
  }
  const absD = Math.abs(D);
  const sqrtAbsD = simplifySqrt(absD);
  const reF = simplifyFraction(-b, 2 * safeA);
  const imNum = sqrtAbsD.outside;
  const imDen = 2 * Math.abs(safeA);
  const imF = simplifyFraction(imNum, imDen);
  const imPart =
    sqrtAbsD.inside === 1
      ? `${formatFraction(imF.num, imF.den)}i`
      : imF.num === 1 && imF.den === 1
      ? `i√${sqrtAbsD.inside}`
      : imF.den === 1
      ? `${imF.num}i√${sqrtAbsD.inside}`
      : `(${imF.num}√${sqrtAbsD.inside}/${imF.den})i`;
  const rePart = reF.num === 0 ? '' : formatFraction(reF.num, reF.den);
  const rootsText = rePart ? `x₁,₂ = ${rePart} ± ${imPart}` : `x₁,₂ = ±${imPart}`;

  return {
    a: safeA,
    b,
    c,
    D,
    rootsText,
    notebookLines: [
      `Формула: D = b² - 4ac (< 0),  √D = i√|D|,  x₁,₂ = (-b ± i√|D|) / 2a`,
      `${safeA}x² + ${formatParensNumber(b)}x + ${formatParensNumber(c)} = 0`,
      `D = ${b}² - 4·${safeA}·${formatParensNumber(c)} = ${D} < 0  ⇒  √D = i√${absD} = ${sqrtAbsD.inside === 1 ? `${sqrtAbsD.outside}i` : `${sqrtAbsD.outside === 1 ? '' : sqrtAbsD.outside}i√${sqrtAbsD.inside}`}`,
      `x₁,₂ = (${-b} ± ${sqrtAbsD.inside === 1 ? `${sqrtAbsD.outside}i` : `${sqrtAbsD.outside === 1 ? '' : sqrtAbsD.outside}i√${sqrtAbsD.inside}`}) / ${2 * safeA}  ⇒  ${rootsText}.`,
    ],
  };
}
