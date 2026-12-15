import test from 'node:test';
import assert from 'node:assert/strict';
import { solveTriangle2D } from './triangle2d';
import { solvePyramid3D } from './pyramid3d';
import { solveComplexPair, solveComplexQuadratic } from './complex';
import { VARIANTS_2D, VARIANTS_3D } from '../data/variants';

test('Triangle 2D Variant 5: A(0,0), B(3,4), C(4,2)', () => {
  const sol = solveTriangle2D({ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 4, y: 2 });
  assert.equal(sol.isDegenerate, false);
  assert.equal(sol.abLengthSq, 25);
  assert.equal(sol.abLengthNum, 5);
  assert.equal(sol.lineAB.generalEq, '4x - 3y = 0');
  assert.equal(sol.lineBC.generalEq, '2x + y - 10 = 0');
  // E midpoint of B(3,4) and C(4,2) is (3.5, 3)
  assert.equal(sol.E.x, 3.5);
  assert.equal(sol.E.y, 3);
  // Distance from C(4,2) to 4x - 3y = 0 is |16 - 6| / 5 = 2
  assert.ok(Math.abs(sol.cdLengthNum - 2) < 1e-9);
});

test('Triangle 2D handles horizontal & vertical lines without NaN (Variant 11)', () => {
  const v11 = VARIANTS_2D.find((v) => v.id === 11)!; // A(5,2), B(1,5), C(5,5)
  const sol = solveTriangle2D(v11.A, v11.B, v11.C);
  assert.equal(sol.lineBC.isHorizontal, true);
  assert.equal(sol.lineBC.slope?.num, 0);
  assert.equal(sol.lineAC.isVertical, true);
  assert.equal(sol.lineAC.slope, null);
  assert.ok(Number.isFinite(sol.angleBDeg));
  assert.ok(Number.isFinite(sol.cdLengthNum));
  // Right triangle with legs 3 and 4, hypotenuse AB = 5, angle B = arccos(4/5)
  assert.equal(sol.abLengthNum, 5);
  assert.ok(Math.abs(sol.cdLengthNum - 2.4) < 1e-9);
});

test('All 2D variants compute cleanly without NaN', () => {
  for (const v of VARIANTS_2D) {
    const sol = solveTriangle2D(v.A, v.B, v.C);
    assert.equal(sol.isDegenerate, false, `Variant ${v.id} should not be degenerate`);
    assert.equal(sol.steps.length, 7);
    assert.ok(Number.isFinite(sol.angleBDeg));
    assert.ok(Number.isFinite(sol.cdLengthNum));
  }
});

test('Pyramid 3D Variant 1 satisfies V = 1/3 * S * h', () => {
  const v1 = VARIANTS_3D[0]; // A(4,2,5), B(0,7,1), C(0,2,7), D(1,5,0)
  const sol = solvePyramid3D(v1.A, v1.B, v1.C, v1.D);
  assert.equal(sol.isBaseDegenerate, false);
  assert.equal(sol.isCoplanar, false);
  assert.equal(sol.steps.length, 10);
  // Check volume consistency: V = 1/3 * S_ABC * h
  assert.ok(Math.abs(sol.volumeNum - (sol.areaABCNum * sol.heightLengthNum) / 3) < 1e-7);
  // Check H lies in plane ABC
  const planeCheck =
    sol.planeA * sol.H.x + sol.planeB * sol.H.y + sol.planeC * sol.H.z + sol.planeD;
  assert.ok(Math.abs(planeCheck) < 1e-7);
});

test('All 3D variants compute cleanly without NaN', () => {
  for (const v of VARIANTS_3D) {
    const sol = solvePyramid3D(v.A, v.B, v.C, v.D);
    assert.equal(sol.steps.length, 10);
    assert.ok(Number.isFinite(sol.angleAB_ADDeg));
    assert.ok(Number.isFinite(sol.angleAD_ABCDeg));
    assert.ok(Number.isFinite(sol.volumeNum));
    assert.ok(Number.isFinite(sol.parallelLinesDistNum));
  }
});

test('Complex numbers arithmetic and negative discriminant quadratic', () => {
  const results = solveComplexPair({ re: 3, im: 4 }, { re: 1, im: -2 }, 2);
  assert.equal(results.length, 5);
  assert.ok(results[0].summary.includes('4 + 2i'));
  assert.ok(results[1].summary.includes('11 - 2i'));
  assert.ok(results[2].summary.includes('-1 + 2i'));

  const quad = solveComplexQuadratic(1, 2, 5);
  assert.equal(quad.D, -16);
  assert.ok(quad.rootsText.includes('-1 ± 2i'));
});
