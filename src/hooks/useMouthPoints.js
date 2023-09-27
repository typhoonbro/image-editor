import { useEffect, useRef } from "react";
import * as paper from "paper";

export const useMouthPoints = (
  localMouthPoints,
  xOffset,
  yOffset,
  setLocalMouthPoints
) => {
  const circlesRef = useRef([]); 
  const contourRef = useRef(null);

  useEffect(() => {
    circlesRef.current.forEach((circle) => circle.remove());
    circlesRef.current = [];
    if (contourRef.current) {
      contourRef.current.remove();
    }

    if (localMouthPoints && localMouthPoints.length) {
      const transformedPoints = localMouthPoints.map((point) => {
        return [point[0] + xOffset, point[1] + yOffset];
      });

        transformedPoints.forEach((point, index) => {
        const circle = new paper.Path.Circle({
          center: point,
          radius: 5,
          fillColor: "yellow",
        });

        circle.onMouseDrag = function (event) {
          this.position = this.position.add(event.delta);
        };

        circle.onMouseUp = function (event) {
          const newPosition = [
            this.position.x - xOffset,
            this.position.y - yOffset,
          ];
          const newPoints = [...localMouthPoints];
          newPoints[index] = newPosition;
          setLocalMouthPoints(newPoints);
        };

        circlesRef.current.push(circle); 
      });

      contourRef.current = new paper.Path({
        segments: transformedPoints,
        closed: true,
        strokeColor: new paper.Color(135 / 255, 255 / 255, 226 / 255, 1),
        strokeWidth: 2,
        dashArray: [10, 4],
      });

    }

    return () => {
      circlesRef.current.forEach((circle) => circle.remove());
      if (contourRef.current) {
        contourRef.current.remove();
      }
    };
  }, [localMouthPoints, xOffset, yOffset, setLocalMouthPoints]);
};
