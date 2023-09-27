import { useEffect, useRef } from "react";
import * as paper from "paper";

export const useEyeCenterPoints = (
  localEyeCenterPoints,
  xOffset,
  yOffset,
  setLocalEyeCenterPoints
) => {
  const circles = useRef([]);
  const lineRef = useRef(null);

  useEffect(() => {
    circles.current.forEach((circle) => circle.remove());
    circles.current = [];

    if (lineRef.current) {
      lineRef.current.remove();
      lineRef.current = null;
    }

    if (localEyeCenterPoints && localEyeCenterPoints.length >= 2) {
      localEyeCenterPoints.forEach((point, index) => {
        const initialPosition = [point[0] + xOffset, point[1] + yOffset];
        const circle = new paper.Path.Circle({
          center: initialPosition,
          radius: 5,
          fillColor: "red",
        });

        circle.onMouseDrag = function (event) {
          const deltaFromStart = this.position.subtract(initialPosition);
          if (deltaFromStart.length > 15) {
            event.preventDefault(); 
          } else {
            this.position = this.position.add(event.delta);
          }
        };

        circle.onMouseUp = function (event) {
          const newPosition = [
            this.position.x - xOffset,
            this.position.y - yOffset,
          ];
          const newPoints = [...localEyeCenterPoints];
          newPoints[index] = newPosition;
          setLocalEyeCenterPoints(newPoints);
        };

        circles.current.push(circle);
      });

      const x1 = localEyeCenterPoints[0][0] + xOffset;
      const y1 = localEyeCenterPoints[0][1] + yOffset;
      const x2 = localEyeCenterPoints[1][0] + xOffset;
      const y2 = localEyeCenterPoints[1][1] + yOffset;

      const m = (y2 - y1) / (x2 - x1);

      const b = y1 - m * x1;

      const yLeft = m * 0 + b;
      const yRight = m * paper.view.bounds.width + b;

      const from = new paper.Point(0, yLeft);
      const to = new paper.Point(paper.view.bounds.width, yRight);
      const line = new paper.Path.Line(from, to);
      line.strokeColor = new paper.Color(135/255, 255/255, 226/255, 1);
      line.strokeWidth = 1;
      lineRef.current = line;
      
    }
  }, [localEyeCenterPoints, xOffset, yOffset, setLocalEyeCenterPoints]);
};
