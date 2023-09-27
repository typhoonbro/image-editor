import { useEffect } from "react";
import paper from "paper";
import { computeTransformation, transformPoint } from "../utils/matrixOperations";

function useImageTransformation(
  completed,
  points,
  globalFaceImage,
  globalMouthImage
) {
  useEffect(() => {
    if (completed) {
      const transformationMatrix = computeTransformation(points);

      const originalMouthPoints = [points[2], points[3]];

      const transformedMouthPoints = originalMouthPoints.map((p) =>
        transformPoint(transformationMatrix, p)
      );

      let raster1 = new paper.Raster(globalFaceImage);
      let raster2 = new paper.Raster(globalMouthImage);

      const distance1 = Math.sqrt(
        (points[0].x - points[1].x) ** 2 + (points[0].y - points[1].y) ** 2
      );
      const distance2 = Math.sqrt(
        (points[2].x - points[3].x) ** 2 + (points[2].y - points[3].y) ** 2
      );
      const scale = distance1 / distance2;
      raster2.scale(scale);

      const translateY = points[0].y - transformedMouthPoints[0].y;

      raster1.position = paper.view.center;
      raster2.position = new paper.Point(
        paper.view.center.x,
        paper.view.center.y + translateY * 0.38
      );
    }
  }, [completed, points, globalFaceImage, globalMouthImage]);
}

export default useImageTransformation;
