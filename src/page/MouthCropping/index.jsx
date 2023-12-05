import React, { useState, useEffect, useRef } from "react";
import { Crop } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { useGlobalPatient } from "../../context/patients";
import * as S from "./style";

const MouthCropping = () => {
  const [imageCanvas, setImageCanvas] = useState(null);
  const [maskCanvas, setMaskCanvas] = useState(null);
  const [globalPatient, setGlobalPatient] = useGlobalPatient();
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartY, setDragStartY] = useState(0);
  const [svgImage, setSvgImage] = useState(null);

  const svgRef = useRef(null);

  useEffect(() => {
    const canvasElement = document.createElement("canvas");
    setImageCanvas(canvasElement);

    const maskCanvasElement = document.createElement("canvas");
    setMaskCanvas(maskCanvasElement);
  }, []);

  useEffect(() => {
    if (imageCanvas && globalPatient && globalPatient.docs.faceImage) {
      const img = new Image();
      img.src = globalPatient.docs.faceImage;

      img.onload = () => {
        const canvas = imageCanvas;
        const imageCtx = canvas.getContext("2d");

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;

        const startX = (canvasWidth - img.naturalWidth) / 2;
        const startY = (canvasHeight - img.naturalHeight) / 2;

        imageCtx.clearRect(0, 0, canvasWidth, canvasHeight);
        imageCtx.save();
        imageCtx.drawImage(img, startX, startY);
        imageCtx.restore();
      };

      img.onerror = (e) => {
        console.error("Error loading image", e);
      };
    }
  }, [imageCanvas, globalPatient.docs.faceImage]);

  useEffect(() => {
    if (maskCanvas) {
      const svgFilePath = process.env.PUBLIC_URL + "/Dentes.svg";

      fetch(svgFilePath)
        .then((response) => response.text())
        .then((svgContent) => {
          const canvas = maskCanvas;
          const maskCtx = canvas.getContext("2d");

          maskCtx.clearRect(0, 0, canvas.width, canvas.height);

          const DOMURL = window.URL || window.webkitURL || window;
          const svgBlob = new Blob([svgContent], {
            type: "image/svg+xml",
          });
          const url = DOMURL.createObjectURL(svgBlob);

          const svgImage = new Image();
          svgImage.src = url;

          svgImage.onload = () => {
            setSvgImage(svgImage);
            DOMURL.revokeObjectURL(url);
          };
        })
        .catch((error) => {
          console.error("Error loading SVG", error);
        });
    }
  }, [maskCanvas]);

  useEffect(() => {
    if (maskCanvas && svgImage && globalPatient) {
      const canvas = maskCanvas;
      const maskCtx = canvas.getContext("2d");
      const mouthPoints = globalPatient.facialPoints.mouthPoints;
      console.log("Boca:  ", mouthPoints);

      const centerX = (mouthPoints[0].x + mouthPoints[6].x) / 2;
      const centerY = (mouthPoints[0].y + mouthPoints[6].y) / 2;

      const svgX = centerX - svgImage.width / 2;
      const svgY = centerY - svgImage.height / 2;

      maskCtx.clearRect(0, 0, canvas.width, canvas.height);
      maskCtx.drawImage(svgImage, svgX, svgY);
    }
  }, [maskCanvas, svgImage, globalPatient.facialPoints.mouthPoints]);

  useEffect(() => {
    if (maskCanvas) {
      const canvas = maskCanvas;
      const maskCtx = canvas.getContext("2d");

      canvas.addEventListener("mousedown", handleMouseDown);
      canvas.addEventListener("mousemove", handleMouseMove);
      canvas.addEventListener("mouseup", handleMouseUp);

      return () => {
        canvas.removeEventListener("mousedown", handleMouseDown);
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [maskCanvas]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragStartY(e.clientY);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const canvas = maskCanvas;
      const maskCtx = canvas.getContext("2d");

      const offsetX = e.clientX - dragStartX;
      const offsetY = e.clientY - dragStartY;

      maskCtx.clearRect(0, 0, canvas.width, canvas.height);
      maskCtx.drawImage(svgImage, offsetX, offsetY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <S.Container>
      <S.Sidebar>
        <S.Title>Imagem</S.Title>
        <S.Content>
          <IconButton onClick={null}>
            <Crop fontSize="large" sx={{ color: "white" }} />
          </IconButton>
        </S.Content>
      </S.Sidebar>
      <div>
        <canvas
          ref={(canvas) => {
            setImageCanvas(canvas);
          }}
          width={window.innerWidth}
          height={window.innerHeight}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <canvas
          ref={(canvas) => {
            setMaskCanvas(canvas);
          }}
          width={window.innerWidth}
          height={window.innerHeight}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
      </div>
    </S.Container>
  );
};

export default MouthCropping;
