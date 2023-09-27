import { useEffect } from "react";
import * as paper from "paper";

const ZoomableCanvas = ({ canvasRef }) => {
  useEffect(() => {
    if (canvasRef.current) {
      const handleWheel = (e) => {
        if (e.ctrlKey) {
          e.preventDefault();
          const factor = 1.1;
          let zoom = e.deltaY > 0 ? 1 / factor : factor;

          const view = paper.view;
          const newZoom = view.zoom * zoom;

          if (newZoom < 0.5) {
            zoom = 0.5 / view.zoom;
          } else if (newZoom > 5) {
            zoom = 5 / view.zoom;
          }

          // Sempre use o centro do canvas como ponto de referência para o zoom.
          const viewPoint = view.center;

          view.zoom *= zoom;

          const offset = viewPoint
            .subtract(view.center)
            .divide(view.zoom - 1 + zoom);
          view.center = view.center.add(offset);
        }
      };

      canvasRef.current.addEventListener("wheel", handleWheel);
      return () => {
        if (canvasRef.current) {
          canvasRef.current.removeEventListener("wheel", handleWheel);
        }
      };
    }
  }, [canvasRef]);

  return null;
};

export default ZoomableCanvas;
