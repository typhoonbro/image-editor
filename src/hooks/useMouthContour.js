import { useState, useEffect, useRef } from "react";
import * as paper from "paper";

export const useMouthContour = (xOffset, yOffset) => {
  // 1. Recupere os pontos da boca do localStorage uma única vez
  const initialMouthPoints =
    JSON.parse(localStorage.getItem("facialPoints") || "{}").mouthPoints || [];
  const [localMouthPoints, setLocalMouthPoints] = useState(initialMouthPoints);
  const contourRef = useRef(null); // referência para a linha do contorno

  useEffect(() => {
    // Se houver uma linha de contorno anterior, remova-a
    if (contourRef.current) {
      contourRef.current.remove();
    }

    if (localMouthPoints.length) {
      const transformedPoints = localMouthPoints.map((point) => {
        return [point[0] + xOffset, point[1] + yOffset];
      });

      // Criando a linha de contorno
      contourRef.current = new paper.Path({
        segments: transformedPoints,
        closed: true,
        strokeColor: new paper.Color(135 / 255, 255 / 255, 226 / 255, 1),
        strokeWidth: 2,
        dashArray: [10, 4],
      });
    }

    return () => {
      // Limpa a linha quando o componente desmonta
      if (contourRef.current) {
        contourRef.current.remove();
      }
    };
  }, [xOffset, yOffset, localMouthPoints]); // Adicionei localMouthPoints de volta às dependências

  return contourRef;
};
