import { useEffect, useRef } from "react";
import * as paper from "paper";

export const useEyePoints = (eyePoints, xOffset, yOffset, setGlobalPatient) => {
  const circlesRef = useRef([]);
  const linesRef = useRef([]);

  useEffect(() => {
    circlesRef.current.forEach((circle) => circle.remove());
    linesRef.current.forEach((line) => line.remove());
    circlesRef.current = [];
    linesRef.current = [];

    if (eyePoints) {
      eyePoints.forEach((point, index) => {
        const adjustedYOffset =
          index === 0 || index === 1 ? yOffset - 100 : yOffset;

        const circle = new paper.Path.Circle({
          center: [point[0] + xOffset, point[1] + adjustedYOffset],
          radius: 5,
          fillColor: "green",
        });

        const verticalLine = new paper.Path.Line({
          from: [circle.position.x, 0],
          to: [circle.position.x, window.innerHeight],
          strokeColor: new paper.Color(135 / 255, 255 / 255, 226 / 255, 1),
          strokeWidth: 1,
        });
        linesRef.current.push(verticalLine);

        circle.onMouseDrag = function (event) {
          this.position.x += event.delta.x;
        };

        circle.onMouseUp = function (event) {
          const newPosition = [
            this.position.x - xOffset,
            this.position.y - adjustedYOffset,
          ];
          const newPoints = [...eyePoints];
          newPoints[index] = newPosition;
          setGlobalPatient((prevPatient) => ({
            ...prevPatient,
            facialPoints: {
              ...prevPatient.facialPoints,
              eyePoints: newPoints,
            },
          }));
        };

        circlesRef.current.push(circle);
      });
    }
  }, [eyePoints, xOffset, yOffset]);
};
