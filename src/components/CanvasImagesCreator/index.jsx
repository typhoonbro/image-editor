import React, {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import * as paper from "paper";
import ZoomableCanvas from "../ZoomableCanvas";
import MovableCanvas from "../MovableCanvas";

const CanvasImagesCreator = (
  { dimensions, images, onImagePositionChange },
  ref
) => {
  const canvasRef = useRef(null);
  const imageRefs = useRef([]);

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
  }));

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      paper.setup(canvasRef.current);

      imageRefs.current = [];

      if (images && images.length) {
        images.forEach((image, index) => {
          const raster = new paper.Raster(image);
          imageRefs.current.push(raster);

          raster.onLoad = () => {
            const canvasWidth = dimensions.width;
            const canvasHeight = dimensions.height;
            const imageWidth = raster.width;
            const imageHeight = raster.height;

            const xPos = (canvasWidth - imageWidth) / 2;
            const yPos = (canvasHeight - imageHeight) / 2;

            raster.position = new paper.Point(
              xPos + imageWidth / 2,
              yPos + imageHeight / 2
            );

            if (onImagePositionChange) {
              onImagePositionChange({
                x: xPos,
                y: yPos,
                width: imageWidth,
                height: imageHeight,
                imageIndex: index,
              });
            }
          };
        });
      }
    }
  }, [dimensions, images, onImagePositionChange]);

  return (
    <MovableCanvas canvasRef={canvasRef}>
      <canvas ref={canvasRef} {...dimensions} />
      <ZoomableCanvas canvasRef={canvasRef} />
    </MovableCanvas>
  );
};

export default forwardRef(CanvasImagesCreator);
