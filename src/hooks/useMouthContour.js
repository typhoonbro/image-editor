import { useState, useEffect, useRef } from "react";
import * as paper from "paper";

export const useMouthContour = (xOffset, yOffset) => {
  const initialMouthPoints =
    JSON.parse(localStorage.getItem("facialPoints") || "{}").mouthPoints || [];
  const [localMouthPoints, setLocalMouthPoints] = useState(initialMouthPoints);
  const contourRef = useRef(null); 

  useEffect(() => {
    if (contourRef.current) {
      contourRef.current.remove();
    }

    if (localMouthPoints.length) {
      const transformedPoints = localMouthPoints.map((point) => {
        return [point[0] + xOffset, point[1] + yOffset];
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
      if (contourRef.current) {
        contourRef.current.remove();
      }
    };
  }, [xOffset, yOffset, localMouthPoints]); 

  return contourRef;
};
