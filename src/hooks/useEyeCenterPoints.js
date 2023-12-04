import { useEffect, useRef } from "react";
import * as paper from "paper";

export const useEyeCenterPoints = (
  eyeCenterPoints,
  xOffset,
  yOffset,
  setGlobalPatient
) => {
  const eyeCenterCircles = useRef([]);
  const eyeCenterLineRef = useRef(null);

  useEffect(() => {
  
    eyeCenterCircles.current.forEach((circle) => circle.remove());
    eyeCenterCircles.current = [];

    if (eyeCenterLineRef.current) {
      eyeCenterLineRef.current.remove();
      eyeCenterLineRef.current = null;
    }

    if (eyeCenterPoints) {
      eyeCenterPoints.forEach((point, index) => {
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
          const newPoints = [...eyeCenterPoints];
          newPoints[index] = newPosition;
          setGlobalPatient((prevPatient) => ({
            ...prevPatient,
            facialPoints: {
              ...prevPatient.facialPoints,
              eyeCenterPoints: newPoints,
            },
          }));
        };

        eyeCenterCircles.current.push(circle);
      });

      const x1 = eyeCenterPoints[0][0] + xOffset;
      const y1 = eyeCenterPoints[0][1] + yOffset;

      const from = new paper.Point(0, y1);
      const to = new paper.Point(paper.view.bounds.width, y1);

      const line = new paper.Path.Line(from, to);
      line.strokeColor = new paper.Color(135 / 255, 255 / 255, 226 / 255, 1);
      line.strokeWidth = 1;
      eyeCenterLineRef.current = line;
    }
  }, [eyeCenterPoints, xOffset, yOffset]);
};
