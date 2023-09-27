import { useEffect, useRef } from "react";
import * as paper from "paper";

const useMouthMask = (localMouthPoints, xOffset, yOffset, width, height) => {
  const maskRef = useRef(null);

  useEffect(() => {
    if (maskRef.current) {
      maskRef.current.remove();
    }

    if (localMouthPoints && localMouthPoints.length) {
      const transformedPoints = localMouthPoints.map((point) => {
        return [point[0] + xOffset, point[1] + yOffset];
      });

        const mouthPath = new paper.Path({
        segments: transformedPoints,
        closed: true,
      });

        const entireCanvas = new paper.Path.Rectangle(
        xOffset,
        yOffset,
        width,
        height
      );
      const mask = entireCanvas.subtract(mouthPath);
      mask.fillColor = new paper.Color(0.5, 0.5, 0.5, 0.8);

      maskRef.current = mask;
    }

    return () => {
      if (maskRef.current) {
        maskRef.current.remove();
      }
    };
  }, [localMouthPoints, xOffset, yOffset, width, height]);

  return maskRef;
};

export default useMouthMask;
