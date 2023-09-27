import { useState, useEffect } from "react";
import * as faceapi from "face-api.js";
import { loadModels } from "./../../utils/modelLoader";
import { interpolatePoints } from "./../../utils/interpolatePoints";
import { useGlobalFaceImage } from "../../context/faceImage";

function useFaceDetection() {
  const [globalFaceImage, setGlobalFaceImage] = useGlobalFaceImage(); 
  const [modelsLoaded, setModelsLoaded] = useState(false); 
  const [stageDimensions, setStageDimensions] = useState({});
  const [mouthPoints, setMouthPoints] = useState([]); 
  const [eyePoints, setEyePoints] = useState([]);
  const [eyeCenterPoints, setEyeCenterPoints] = useState([]);
  const [processingComplete, setProcessingComplete] = useState(false);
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


  useEffect(() => {
    async function initModels() {
      try {
        await loadModels();
        setModelsLoaded(true);
      } catch (error) {
        console.error("Erro durante a inicialização:", error);
      }
    }

    initModels(); 
  }, []);

  useEffect(() => {
    if (!modelsLoaded || !globalFaceImage) return;

    setStageDimensions({
      width: globalFaceImage.naturalWidth,
      height: globalFaceImage.naturalHeight,
    });

    async function detectFaces() {
      const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

      const image = new Image();
      image.src = globalFaceImage;

      image.onload = async () => {
        const detections = await faceapi
          .detectAllFaces(image, options)
          .withFaceLandmarks()
          .withFaceDescriptors();

        if (detections && detections.length > 0) {
          const leftEyePoint = detections[0].landmarks.getLeftEye();
          const rightEyePoint = detections[0].landmarks.getRightEye();
          const leftEyeInnerPoint = detections[0].landmarks.getLeftEye()[3];
          const rightEyeInnerPoint = detections[0].landmarks.getRightEye()[0];
          const leftEye = [leftEyeInnerPoint._x, leftEyeInnerPoint._y];
          const rightEye = [rightEyeInnerPoint._x, rightEyeInnerPoint._y];
          const midFace = [(leftEye[0] + rightEye[0]) / 2, leftEye[1]];
          setEyePoints([leftEye, rightEye, midFace]);

          const leftEyeCenter = [
            (leftEyePoint[0].x + leftEyePoint[3].x) / 2,
            (leftEyePoint[0].y + leftEyePoint[3].y) / 2,
          ];
          const rightEyeCenter = [
            (rightEyePoint[0].x + rightEyePoint[3].x) / 2,
            (rightEyePoint[0].y + rightEyePoint[3].y) / 2,
          ];
          setEyeCenterPoints([leftEyeCenter, rightEyeCenter]);

          const innerPoints = detections[0].landmarks
            .getMouth()
            .slice(12, 20)
            .map((point) => [point._x, point._y]);

          const moveByPixels = 7;
          const originalPointsToMoveDown = [17, 18, 19];
          for (let idx of originalPointsToMoveDown) {
            if (idx >= 12 && idx <= 19) {
              innerPoints[idx - 12][1] += moveByPixels;
            }
          }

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

          const interpolatedPointsToMoveDown = [9, 15];
          for (let idx of interpolatedPointsToMoveDown) {
            adjustedPoints[idx][1] += 5;
          }

          const selectedPoints = adjustedPoints.filter(
            (_, idx) => idx !== 3 && idx !== 5 && idx !== 11 && idx !== 13
          );
          setMouthPoints(selectedPoints);
        }

        setProcessingComplete(true);
      };

      image.onerror = () => {
        console.error("Ocorreu um erro ao carregar a imagem base64.");
      };
    }


    detectFaces(); 
  }, [modelsLoaded, globalFaceImage]);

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
