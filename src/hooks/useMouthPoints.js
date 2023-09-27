import { useEffect, useRef } from "react";
import * as paper from "paper";

export const useMouthPoints = (
  localMouthPoints,
  xOffset,
  yOffset,
  setLocalMouthPoints
) => {
  const circlesRef = useRef([]); // para manter os círculos existentes
  const contourRef = useRef(null); // referência para a linha do contorno

  useEffect(() => {
    // Remove círculos antigos e linha de contorno se existirem
    circlesRef.current.forEach((circle) => circle.remove());
    circlesRef.current = [];
    if (contourRef.current) {
      contourRef.current.remove();
    }

    if (localMouthPoints && localMouthPoints.length) {
      const transformedPoints = localMouthPoints.map((point) => {
        return [point[0] + xOffset, point[1] + yOffset];
      });

      // Criando os círculos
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

        circlesRef.current.push(circle); // adiciona o círculo à referência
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
      // Limpa todos os círculos e a linha quando o componente desmonta
      circlesRef.current.forEach((circle) => circle.remove());
      if (contourRef.current) {
        contourRef.current.remove();
      }
    };
  }, [localMouthPoints, xOffset, yOffset, setLocalMouthPoints]);
};
