import { useState, useEffect } from "react";
import * as faceapi from "face-api.js";
import { loadModels } from "./../../utils/modelLoader";
import { interpolatePoints } from "./../../utils/interpolatePoints";
import { useGlobalFaceImage } from "../../context/faceImage";

function useFaceDetection() {
  // Hooks para armazenar e gerenciar estados
  const [globalFaceImage, setGlobalFaceImage] = useGlobalFaceImage(); // Imagem atual do rosto no estado global
  const [modelsLoaded, setModelsLoaded] = useState(false); // Status de carregamento dos modelos de detecção facial
  const [stageDimensions, setStageDimensions] = useState({}); // Dimensões da imagem
  const [mouthPoints, setMouthPoints] = useState([]); // Pontos de detecção da boca
  const [eyePoints, setEyePoints] = useState([]); // Pontos centrais dos olhos
  const [eyeCenterPoints, setEyeCenterPoints] = useState([]); // Centro dos olhos
  const [processingComplete, setProcessingComplete] = useState(false); // Status de conclusão do processamento
  const [facialPoints, setFacialPoints] = useState({
    mouthPoints: [],
    eyePoints: [],
    eyeCenterPoints: [],
  });


  useEffect(() => {
    const facialPoints = {
      mouthPoints,
      eyePoints,
      eyeCenterPoints,
    };

    localStorage.setItem("facialPoints", JSON.stringify(facialPoints));
  }, [mouthPoints, eyePoints, eyeCenterPoints]);


  // Efeito para inicializar os modelos de detecção facial
  useEffect(() => {
    async function initModels() {
      try {
        await loadModels(); // Carrega os modelos de detecção facial
        setModelsLoaded(true); // Define que os modelos foram carregados com sucesso
      } catch (error) {
        console.error("Erro durante a inicialização:", error);
      }
    }

    initModels(); // Chama a função de inicialização
  }, []);

  // Efeito para realizar a detecção facial na imagem do rosto fornecida
  useEffect(() => {
    if (!modelsLoaded || !globalFaceImage) return; // Se os modelos ainda não estiverem carregados ou a imagem não estiver disponível, interrompe a execução

    // Configura as dimensões da imagem
    setStageDimensions({
      width: globalFaceImage.naturalWidth,
      height: globalFaceImage.naturalHeight,
    });

    // Função para detectar os pontos do rosto na imagem
    async function detectFaces() {
      const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

      // Converta sua string base64 em um elemento de imagem
      const image = new Image();
      image.src = globalFaceImage; // Supondo que globalFaceImage seja sua string base64

      image.onload = async () => {
        // Execute a detecção usando o objeto de imagem
        const detections = await faceapi
          .detectAllFaces(image, options)
          .withFaceLandmarks()
          .withFaceDescriptors();

        // Se a detecção identificar algum rosto
        if (detections && detections.length > 0) {
          // Calcula os pontos relacionados aos olhos
          const leftEyePoint = detections[0].landmarks.getLeftEye();
          const rightEyePoint = detections[0].landmarks.getRightEye();
          const leftEyeInnerPoint = detections[0].landmarks.getLeftEye()[3];
          const rightEyeInnerPoint = detections[0].landmarks.getRightEye()[0];
          const leftEye = [leftEyeInnerPoint._x, leftEyeInnerPoint._y];
          const rightEye = [rightEyeInnerPoint._x, rightEyeInnerPoint._y];
          const midFace = [(leftEye[0] + rightEye[0]) / 2, leftEye[1]];
          setEyePoints([leftEye, rightEye, midFace]);

          // Calcula o centro dos olhos
          const leftEyeCenter = [
            (leftEyePoint[0].x + leftEyePoint[3].x) / 2,
            (leftEyePoint[0].y + leftEyePoint[3].y) / 2,
          ];
          const rightEyeCenter = [
            (rightEyePoint[0].x + rightEyePoint[3].x) / 2,
            (rightEyePoint[0].y + rightEyePoint[3].y) / 2,
          ];
          setEyeCenterPoints([leftEyeCenter, rightEyeCenter]);

          // Calcula os pontos relacionados à boca
          const innerPoints = detections[0].landmarks
            .getMouth()
            .slice(12, 20)
            .map((point) => [point._x, point._y]);

          // Ajusta os pontos de interesse da boca
          const moveByPixels = 7;
          const originalPointsToMoveDown = [17, 18, 19];
          for (let idx of originalPointsToMoveDown) {
            if (idx >= 12 && idx <= 19) {
              innerPoints[idx - 12][1] += moveByPixels;
            }
          }

          // Interpola e ajusta os pontos da boca
          const adjustedPoints = [];
          for (let i = 0; i < innerPoints.length; i++) {
            adjustedPoints.push(innerPoints[i]);
            const nextPoint = innerPoints[(i + 1) % innerPoints.length];
            let interpolatedPoint = interpolatePoints(
              innerPoints[i],
              nextPoint
            );
            adjustedPoints.push(interpolatedPoint);
          }

          // Faz correções nos pontos interpolados
          const interpolatedPointsToMoveDown = [9, 15];
          for (let idx of interpolatedPointsToMoveDown) {
            adjustedPoints[idx][1] += 5;
          }

          // Filtra os pontos selecionados
          const selectedPoints = adjustedPoints.filter(
            (_, idx) => idx !== 3 && idx !== 5 && idx !== 11 && idx !== 13
          );
          setMouthPoints(selectedPoints); // Atualiza os pontos da boca
        }

        setProcessingComplete(true); // Atualiza o estado indicando que o processamento foi concluído
      };

      image.onerror = () => {
        console.error("Ocorreu um erro ao carregar a imagem base64.");
      };
    }


    detectFaces(); // Chama a função de detecção
  }, [modelsLoaded, globalFaceImage]);

  // Retorna os resultados e funções de configuração relacionadas
  return {
    stageDimensions,
    mouthPoints,
    setMouthPoints,
    eyePoints,
    setEyePoints,
    eyeCenterPoints,
    setEyeCenterPoints,
    processingComplete,
  };
}

export default useFaceDetection;
