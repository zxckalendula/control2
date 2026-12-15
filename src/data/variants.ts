export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Variant2D {
  id: number;
  A: Point2D;
  B: Point2D;
  C: Point2D;
}

export interface Variant3D {
  id: number;
  A: Point3D;
  B: Point3D;
  C: Point3D;
  D: Point3D;
}

export const VARIANTS_2D: Variant2D[] = [
  { id: 5, A: { x: 0, y: 0 }, B: { x: 3, y: 4 }, C: { x: 4, y: 2 } },
  { id: 6, A: { x: 0, y: 1 }, B: { x: 3, y: 5 }, C: { x: 4, y: 3 } },
  { id: 7, A: { x: 3, y: -2 }, B: { x: 6, y: 2 }, C: { x: 7, y: 0 } },
  { id: 8, A: { x: 3, y: -3 }, B: { x: 6, y: 1 }, C: { x: 7, y: -1 } },
  { id: 9, A: { x: -1, y: 1 }, B: { x: 2, y: 5 }, C: { x: 3, y: 3 } },
  { id: 10, A: { x: 4, y: 0 }, B: { x: 7, y: 4 }, C: { x: 8, y: 2 } },
  { id: 11, A: { x: 5, y: 2 }, B: { x: 1, y: 5 }, C: { x: 5, y: 5 } },
  { id: 12, A: { x: -6, y: 3 }, B: { x: -2, y: 6 }, C: { x: -2, y: 3 } },
  { id: 13, A: { x: -2, y: 6 }, B: { x: -6, y: 3 }, C: { x: -6, y: 6 } },
  { id: 14, A: { x: -5, y: -1 }, B: { x: -2, y: -5 }, C: { x: -2, y: -1 } },
  { id: 15, A: { x: 1, y: 2 }, B: { x: 5, y: 5 }, C: { x: 5, y: 2 } },
  { id: 16, A: { x: 5, y: 5 }, B: { x: 1, y: 2 }, C: { x: 1, y: 5 } },
  { id: 17, A: { x: -2, y: 3 }, B: { x: -6, y: 6 }, C: { x: -2, y: 6 } },
  { id: 19, A: { x: 8, y: -1 }, B: { x: 3, y: -4 }, C: { x: 8, y: -4 } },
  { id: 20, A: { x: -2, y: 3 }, B: { x: 4, y: 3 }, C: { x: 2, y: 5 } },
  { id: 21, A: { x: 3, y: -4 }, B: { x: 8, y: -1 }, C: { x: 3, y: -1 } },
  { id: 22, A: { x: -2, y: 3 }, B: { x: 4, y: 3 }, C: { x: 0, y: 1 } },
  { id: 23, A: { x: 0, y: 1 }, B: { x: 4, y: 3 }, C: { x: 2, y: 5 } },
  { id: 24, A: { x: 2, y: -1 }, B: { x: 2, y: 5 }, C: { x: 4, y: 3 } },
  { id: 25, A: { x: -5, y: 2 }, B: { x: -5, y: 4 }, C: { x: -3, y: 0 } },
];

export const VARIANTS_3D: Variant3D[] = [
  { id: 1, A: { x: 4, y: 2, z: 5 }, B: { x: 0, y: 7, z: 1 }, C: { x: 0, y: 2, z: 7 }, D: { x: 1, y: 5, z: 0 } },
  { id: 2, A: { x: 4, y: 6, z: 5 }, B: { x: 6, y: 9, z: 4 }, C: { x: 2, y: 10, z: 10 }, D: { x: 7, y: 5, z: 9 } },
  { id: 3, A: { x: 7, y: 7, z: 3 }, B: { x: 6, y: 5, z: 8 }, C: { x: 3, y: 5, z: 8 }, D: { x: 8, y: 4, z: 1 } },
  { id: 4, A: { x: 2, y: -3, z: 1 }, B: { x: 6, y: 1, z: -1 }, C: { x: 4, y: 8, z: -9 }, D: { x: 2, y: -1, z: 2 } },
  { id: 5, A: { x: 1, y: -4, z: 0 }, B: { x: 5, y: 0, z: -2 }, C: { x: 3, y: 7, z: -10 }, D: { x: 1, y: -2, z: 1 } },
  { id: 11, A: { x: 1, y: 0, z: -1 }, B: { x: 2, y: 2, z: 1 }, C: { x: 3, y: -2, z: 0 }, D: { x: 3, y: 1, z: -3 } },
  { id: 12, A: { x: 0, y: 0, z: 1 }, B: { x: 2, y: 1, z: 3 }, C: { x: 2, y: 1, z: -1 }, D: { x: 1, y: 2, z: 3 } },
  { id: 13, A: { x: 2, y: 5, z: 1 }, B: { x: 2, y: 5, z: -2 }, C: { x: 1, y: 2, z: -1 }, D: { x: 3, y: -3, z: 6 } },
  { id: 14, A: { x: 2, y: 1, z: 4 }, B: { x: 3, y: 3, z: 2 }, C: { x: 1, y: 0, z: 1 }, D: { x: 4, y: 2, z: 3 } },
  { id: 15, A: { x: 0, y: -1, z: 2 }, B: { x: 2, y: 0, z: 4 }, C: { x: 2, y: 0, z: 3 }, D: { x: 3, y: 1, z: -1 } },
  { id: 16, A: { x: 3, y: 5, z: 8 }, B: { x: 6, y: 5, z: 8 }, C: { x: 7, y: 7, z: 3 }, D: { x: 8, y: 4, z: 1 } },
  { id: 17, A: { x: 1, y: 0, z: 1 }, B: { x: 3, y: -2, z: 2 }, C: { x: 2, y: 2, z: 3 }, D: { x: 3, y: 1, z: -1 } },
  { id: 18, A: { x: 0, y: 1, z: 1 }, B: { x: 0, y: 1, z: 4 }, C: { x: -1, y: -2, z: -1 }, D: { x: 1, y: -7, z: 6 } },
  { id: 19, A: { x: -1, y: 0, z: 1 }, B: { x: 0, y: 2, z: -1 }, C: { x: -2, y: -1, z: -2 }, D: { x: 1, y: 1, z: 0 } },
  { id: 20, A: { x: 1, y: 0, z: -2 }, B: { x: 2, y: 2, z: 0 }, C: { x: 3, y: -2, z: -1 }, D: { x: 3, y: 1, z: -4 } },
  { id: 21, A: { x: 1, y: -1, z: 0 }, B: { x: 3, y: 0, z: 2 }, C: { x: 3, y: 0, z: 1 }, D: { x: 6, y: 0, z: 3 } },
  { id: 22, A: { x: 2, y: 0, z: 1 }, B: { x: 4, y: -2, z: 2 }, C: { x: 3, y: 2, z: 3 }, D: { x: 4, y: 1, z: -1 } },
  { id: 23, A: { x: -1, y: 2, z: 0 }, B: { x: -1, y: 2, z: 3 }, C: { x: -2, y: -1, z: -2 }, D: { x: 0, y: -6, z: 5 } },
  { id: 24, A: { x: 1, y: -5, z: 2 }, B: { x: 2, y: 1, z: 0 }, C: { x: 0, y: -2, z: -1 }, D: { x: 3, y: 0, z: 1 } },
];
