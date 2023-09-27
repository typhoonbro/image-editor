export function interpolatePoints(
  [startX, startY]: [number, number],
  [endX, endY]: [number, number]
): [number, number] {
  if (!startX || !startY || !endX || !endY) {
    console.error(
      "Invalid input values to interpolatePoints function",
      [startX, startY],
      [endX, endY]
    );
    return [0, 0];
  }

  return [(startX + endX) / 2, (startY + endY) / 2];
}
