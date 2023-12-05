import { useState, useEffect } from "react";
import * as faceapi from "face-api.js";
import { loadModels } from "./../../utils/modelLoader";
import { interpolatePoints } from "./../../utils/interpolatePoints";
import { useGlobalPatient } from "../../context/patients";

function useFaceDetection() {
  const [globalPatient, setGlobalPatient] = useGlobalPatient();
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [stageDimensions, setStageDimensions] = useState({});
  const [processingComplete, setProcessingComplete] = useState(false);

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
    if (!modelsLoaded || !globalPatient.docs?.faceImage) return;

    // if (
    //   globalPatient.facialPoints &&
    //   globalPatient.facialPoints.mouthPoints &&
    //   globalPatient.facialPoints.mouthPoints.length > 0 &&
    //   globalPatient.facialPoints.eyePoints &&
    //   globalPatient.facialPoints.eyePoints.length > 0 &&
    //   globalPatient.facialPoints.eyeCenterPoints &&
    //   globalPatient.facialPoints.eyeCenterPoints.length > 0
    // ) {
    //   setProcessingComplete(true);
    //   return;
    // }

    setStageDimensions({
      width: globalPatient.docs.faceImage.naturalWidth,
      height: globalPatient.docs.faceImage.naturalHeight,
    });

    async function detectFaces() {
      const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

      const image = new Image();
      image.src = globalPatient.docs.faceImage;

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

          const leftEyeCenter = [
            (leftEyePoint[0].x + leftEyePoint[3].x) / 2,
            (leftEyePoint[0].y + leftEyePoint[3].y) / 2,
          ];
          const rightEyeCenter = [
            (rightEyePoint[0].x + rightEyePoint[3].x) / 2,
            (rightEyePoint[0].y + rightEyePoint[3].y) / 2,
          ];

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

          setGlobalPatient((prevPatient) => ({
            ...prevPatient,
            facialPoints: {
              mouthPoints: selectedPoints,
              eyePoints: [leftEye, rightEye, midFace],
              eyeCenterPoints: [leftEyeCenter, rightEyeCenter],
            },
          }));
        }

        setProcessingComplete(true);
      };

      image.onerror = () => {
        console.error("Ocorreu um erro ao carregar a imagem base64.");
      };
    }

    detectFaces();
  }, [modelsLoaded, globalPatient.docs.faceImage]);

  return {
    stageDimensions,
    processingComplete,
  };
}

export default useFaceDetection;
