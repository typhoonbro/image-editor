import React, { useRef, useEffect, useState } from "react";
import * as paper from "paper";
import ZoomableCanvas from "../ZoomableCanvas";
import MovableCanvas from "../MovableCanvas";

function CanvasImageCreator({ dimensions, image, onImagePositionChange }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      paper.setup(canvasRef.current);

      if (image) {
        const raster = new paper.Raster(image);
        imageRef.current = raster;
        raster.onLoad = () => {
          const canvasWidth = dimensions.width;
          const canvasHeight = dimensions.height;
          const imageWidth = raster.width;
          const imageHeight = raster.height;

          const xPos = (canvasWidth - imageWidth) / 2;
          const yPos = (canvasHeight - imageHeight) / 2;

          const newPosition = {
            x: xPos,
            y: yPos,
            width: imageWidth,
            height: imageHeight,
          };

          setImagePosition(newPosition);

          if (onImagePositionChange) {
            onImagePositionChange(newPosition);
          }

          raster.position = new paper.Point(
            xPos + imageWidth / 2,
            yPos + imageHeight / 2
          );
        };
      }
    }
  }, [dimensions, image, onImagePositionChange]);

  return (
    <MovableCanvas canvasRef={canvasRef}>
      <canvas ref={canvasRef} {...dimensions} />
      <ZoomableCanvas canvasRef={canvasRef} imageRef={imageRef} />
    </MovableCanvas>
  );
}

export default CanvasImageCreator;
