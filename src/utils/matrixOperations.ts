type Point = {
  x: number;
  y: number;
};

type Matrix = number[][];

// Funções auxiliares
function calculateAngle(p1: Point, p2: Point): number {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

function calculateDistance(p1: Point, p2: Point): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

function toRadians(degree: number): number {
  return degree * (Math.PI / 180);
}

export function multiplyMatrices(A: Matrix, B: Matrix): Matrix {
  let result = Array.from(Array(3), () => new Array(3));

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      result[i][j] = 0;
      for (let k = 0; k < 3; k++) {
        result[i][j] += A[i][k] * B[k][j];
      }
    }
  }

  return result;
}

export function computeTransformation(points: Point[]): Matrix {
  const angle1 = calculateAngle(points[0], points[1]);
  const angle2 = calculateAngle(points[2], points[3]);
  const rotation = (angle2 - angle1) * (180 / Math.PI);

  const distance1 = calculateDistance(points[0], points[1]);
  const distance2 = calculateDistance(points[2], points[3]);
  const scale = distance1 / distance2;

  const translateX = points[0].x - points[2].x;
  const translateY = points[0].y - points[2].y;

  const cosTheta = Math.cos(toRadians(rotation));
  const sinTheta = Math.sin(toRadians(rotation));

  const translationMatrix: Matrix = [
    [1, 0, translateX],
    [0, 1, translateY],
    [0, 0, 1],
  ];

  const scaleMatrix: Matrix = [
    [scale, 0, 0],
    [0, scale, 0],
    [0, 0, 1],
  ];

  const rotationMatrix: Matrix = [
    [cosTheta, -sinTheta, 0],
    [sinTheta, cosTheta, 0],
    [0, 0, 1],
  ];

  const transformationMatrix = multiplyMatrices(
    translationMatrix,
    multiplyMatrices(rotationMatrix, scaleMatrix)
  );

  return transformationMatrix;
}

export function transformPoint(matrix: Matrix, point: Point): Point {
  return {
    x: matrix[0][0] * point.x + matrix[0][1] * point.y + matrix[0][2],
    y: matrix[1][0] * point.x + matrix[1][1] * point.y + matrix[1][2],
  };
}
