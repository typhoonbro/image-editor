import * as faceapi from "face-api.js";

export async function loadModels(): Promise<void> {
  await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
  await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
  await faceapi.nets.faceRecognitionNet.loadFromUri("/models"); // linha adicionada
  await faceapi.nets.faceLandmark68TinyNet.loadFromUri("/models");
  await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
}
