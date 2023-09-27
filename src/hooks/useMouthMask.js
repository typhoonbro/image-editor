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

      // Crie um Path para a boca usando os pontos transformados
      const mouthPath = new paper.Path({
        segments: transformedPoints,
        closed: true,
      });

      // Crie um retângulo que cobre todo o canvas
      const entireCanvas = new paper.Path.Rectangle(
        xOffset,
        yOffset,
        width,
        height
      );
      // Combine o retângulo com o Path da boca para criar um "buraco" onde a boca está
      const mask = entireCanvas.subtract(mouthPath);
      mask.fillColor = new paper.Color(0.5, 0.5, 0.5, 0.8); // Isso desaturará tudo, exceto a boca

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
