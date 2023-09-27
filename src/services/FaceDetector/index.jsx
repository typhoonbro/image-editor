import React, { useRef, useEffect } from "react";
import useFaceDetection from "../FaceDetection";
import Paper from "paper";
import { Box, CircularProgress } from "@mui/material";

function ImageWithContours({ imageUrl }) {
  const { image, mouthPoints, processingComplete, stageDimensions } =
    useFaceDetection(imageUrl);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!processingComplete || !mouthPoints || !canvasRef.current || !image)
      return;

    const canvas = canvasRef.current;
    Paper.setup(canvas);

    // Atualiza o tamanho do canvas para corresponder ao tamanho natural da imagem
    canvas.width = image.width;
    canvas.height = image.height;

    // Carrega a imagem no canvas do paper.js
    const raster = new Paper.Raster(image);
    raster.position = new Paper.Point(image.width, image.height);

    // Desenha o contorno da boca
    const path = new Paper.Path({
      segments: mouthPoints,
      closed: true,
      strokeColor: "red",
      strokeWidth: 3,
    });
  }, [processingComplete, mouthPoints, imageUrl, image]);

  return (
    <Box mt={4}>
      {!processingComplete ? <CircularProgress /> : <canvas ref={canvasRef} />}
    </Box>
  );
}

export default ImageWithContours;
