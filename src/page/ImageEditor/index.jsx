import React, { useRef, useState, useEffect } from "react";
import { IconButton } from "@mui/material";
import { BrightnessMedium, ContrastRounded, Crop } from "@mui/icons-material";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import SliderDial from "../../components/SliderDial";
import { useGlobalPatient } from "../../context/patients";
import { Header } from "../../components/ImageEditor";
import * as S from "./style";

const ImageEditor = () => {
  const [imageCanvas, setImageCanvas] = useState(null);
  const [lineCanvas, setLineCanvas] = useState(null);
  const [globalPatient, setGlobalPatient] = useGlobalPatient();
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [saturation, setSaturation] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [drawing, setDrawing] = useState(false); // Flag para indicar se o usuário está desenhando
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [eyeLineY, setEyeLineY] = useState(null);
  const [canvasWidth, setCanvasWidth] = useState(window.innerWidth);
  const [canvasHeight, setCanvasHeight] = useState(window.innerHeight);
  const [rectangle, setRectangle] = useState(null);
  const [draggingLine, setDraggingLine] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    setImageCanvas(canvas);
  }, []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    setLineCanvas(canvas);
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

        const centerX = startX + img.naturalWidth / 2;
        const centerY = startY + img.naturalHeight / 2;

        const eyeY = startY + img.naturalHeight / 2.27;

        if (eyeLineY === null) setEyeLineY(eyeY);

        imageCtx.clearRect(0, 0, canvasWidth, canvasHeight);
        imageCtx.save();
        imageCtx.filter = `brightness(${brightness}) contrast(${contrast}) saturate(${saturation})`;
        imageCtx.translate(centerX, centerY);
        imageCtx.rotate((rotation * Math.PI) / 180);
        imageCtx.translate(-centerX, -centerY);

        imageCtx.drawImage(img, startX, startY);

        imageCtx.restore();
      };

      img.onerror = (e) => {
        console.error("Error loading image", e);
      };
    }
  }, [
    imageCanvas,
    globalPatient.docs.faceImage,
    brightness,
    contrast,
    saturation,
    rotation,
  ]);

  useEffect(() => {
    if (lineCanvas && eyeLineY !== null) {
      const lineCtx = lineCanvas.getContext("2d");
      drawEyeLine(lineCtx);
    }
  }, [lineCanvas, eyeLineY]);

  const clearRectangles = () => {
    if (lineCanvas) {
      const lineCtx = lineCanvas.getContext("2d");
      lineCtx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
      drawEyeLine(lineCtx);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        clearRectangles();
      }
    };

    // Adiciona o evento de escuta de tecla para o lineCanvas
    if (lineCanvas) {
      lineCanvas.tabIndex = 0;
      lineCanvas.addEventListener("keydown", handleKeyDown);
    }

    // Remove o evento de escuta de tecla ao desmontar o componente
    return () => {
      if (lineCanvas) {
        lineCanvas.removeEventListener("keydown", handleKeyDown);
      }
    };
  }, [lineCanvas]);

  const drawEyeLine = (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.strokeStyle = "blue";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, eyeLineY);
    ctx.lineTo(ctx.canvas.width, eyeLineY);
    ctx.stroke();
    ctx.closePath();
  };

  const handleMouseDown = (e) => {
    const lineCanvasRect = lineCanvas.getBoundingClientRect();
    const mouseY = e.clientY - lineCanvasRect.top;

    if (Math.abs(mouseY - eyeLineY) < 5) {
      setDraggingLine(true);
    } else {
      setDrawing(true);
      setStartX(e.nativeEvent.offsetX);
      setStartY(e.nativeEvent.offsetY);
    }
  };

  const handleMouseUp = () => {
    if (draggingLine) {
      setDraggingLine(false);
    } else {
      setDrawing(false);
    }
  };

  const handleMouseMove = (e) => {
    if (draggingLine) {
      const mouseY = e.nativeEvent.offsetY;
      setEyeLineY(mouseY);
      clearRectangles();
    } else if (drawing) {
      const lineCtx = lineCanvas.getContext("2d");

      const currentX = e.nativeEvent.offsetX;
      const currentY = e.nativeEvent.offsetY;

      const canvasWidth = lineCanvas.width;
      const canvasHeight = lineCanvas.height;

      // Limpa o canvas da linha
      lineCtx.clearRect(0, 0, canvasWidth, canvasHeight);

      // Desenha a linha
      drawEyeLine(lineCtx);

      // Desenha o retângulo no canvas da linha
      lineCtx.strokeStyle = "red";
      lineCtx.lineWidth = 2;

      const relativeStartX = startX;
      const relativeStartY = startY;

      setRectangle({
        x: relativeStartX,
        y: relativeStartY,
        width: currentX - relativeStartX,
        height: currentY - relativeStartY,
      });

      lineCtx.beginPath();
      lineCtx.rect(
        relativeStartX,
        relativeStartY,
        currentX - relativeStartX,
        currentY - relativeStartY
      );
      lineCtx.stroke();
      lineCtx.closePath();
    }
  };

  const cropImage = () => {
    console.log("recortando");
    if (imageCanvas && lineCanvas && rectangle) {
      const imageCtx = imageCanvas.getContext("2d");

      const { x, y, width, height } = rectangle;

      // Desenha os dados da imagem dentro do retângulo
      const imageData = imageCtx.getImageData(x, y, width, height);

      // Cria um novo canvas temporário
      const tempCanvas = document.createElement("canvas");
      const tempCtx = tempCanvas.getContext("2d");

      // Define as dimensões do novo canvas
      tempCanvas.width = width;
      tempCanvas.height = height;

      // Desenha os dados da imagem no novo canvas
      tempCtx.putImageData(imageData, 0, 0);

      // Obtém a imagem recortada como um data URL
      const croppedImage = tempCanvas.toDataURL("image/png", 1.0);

      // Define a imagem recortada como a nova imagem global
      setGlobalPatient((prevPatient) => ({
        ...prevPatient,
        docs: {
          ...prevPatient.docs,
          faceImage: croppedImage,
        },
      }));
    }
  };

  const sliderDialOptions = [
    {
      onValueChange: setBrightness,
      title: "Brilho",
      iconImage: <BrightnessMedium fontSize="large" sx={{ color: "white" }} />,
      min: 0.5,
      max: 1.5,
      value: brightness,
      step: 0.01,
    },
    {
      onValueChange: setContrast,
      title: "Contraste",
      iconImage: <ContrastRounded fontSize="large" sx={{ color: "white" }} />,
      min: 0.5,
      max: 1.5,
      value: contrast,
      step: 0.01,
    },
    {
      onValueChange: setSaturation,
      title: "Saturação",
      iconImage: <BrightnessMedium fontSize="large" sx={{ color: "white" }} />, // Sugestão: use um ícone diferente para Saturação
      min: 0.5,
      max: 1.5,
      value: saturation,
      step: 0.01,
    },
    {
      onValueChange: setRotation,
      title: "Rotação",
      iconImage: (
        <AutorenewOutlinedIcon fontSize="large" sx={{ color: "white" }} />
      ),
      min: -18,
      max: 18,
      value: rotation,
      step: 0.01,
    },
  ];

  const saveImage = () => {
    if (imageCanvas) {
      const dataURL = imageCanvas.toDataURL();
      setGlobalPatient((prevPatient) => ({
        ...prevPatient,
        docs: {
          ...prevPatient.docs,
          faceImage: dataURL,
        },
      }));
    }
  };

  return (
    <S.Container>
      <Header props={{ saveImage, globalPatient }} />
      <S.Sidebar>
        <S.Title>Imagem</S.Title>
        <S.Content>
          {sliderDialOptions.map((item, index) => (
            <SliderDial
              key={index}
              onChange={item.onValueChange}
              title={item.title}
              iconImage={item.iconImage}
              min={item.min}
              max={item.max}
              value={item.value}
              step={item.step}
            />
          ))}
          <IconButton onClick={cropImage}>
            <Crop fontSize="large" sx={{ color: "white" }} />
          </IconButton>
        </S.Content>
      </S.Sidebar>
      <canvas
        ref={(canvas) => setImageCanvas(canvas)}
        width={canvasWidth}
        height={canvasHeight}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <canvas
        ref={(canvas) => setLineCanvas(canvas)}
        width={canvasWidth}
        height={canvasHeight}
        style={{ position: "absolute", top: 0, left: 0 }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
      />
    </S.Container>
  );
};

export default ImageEditor;
