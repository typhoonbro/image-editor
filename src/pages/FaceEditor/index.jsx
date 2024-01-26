import React, { useState, useEffect } from "react";
import CanvasImageCreator from "../../components/CanvasImageCreator";
import useFaceDetection from "../../services/FaceDetection";
import { useMouthPoints } from "../../hooks/useMouthPoints";
import { useEyePoints } from "../../hooks/useEyePoints";
import { useEyeCenterPoints } from "../../hooks/useEyeCenterPoints";
import { useGlobalPatient } from "../../context/patients";
import { useNavigate } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Button from "@mui/material/Button";
import Backdrop from "@mui/material/Backdrop";
import CircularProgress from "@mui/material/CircularProgress";

function FaceEditor() {
  const [globalPatient, setGlobalPatient] = useGlobalPatient();
  const navigate = useNavigate();
  const [imagePosition, setImagePosition] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const { processingComplete } = useFaceDetection();

  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize() {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener("resize", handleResize);

    return () => {
      if (window) {
        window.removeEventListener("resize", handleResize);
      }
    };
  }, []);

  console.log(
    "EyeCenterPoints  ",
    globalPatient.facialPoints &&
      globalPatient.facialPoints.eyeCenterPoints != undefined
      ? globalPatient.facialPoints.eyeCenterPoints
      : null
  );
  useEyePoints(
    globalPatient.facialPoints &&
      globalPatient.facialPoints.eyePoints != undefined
      ? globalPatient.facialPoints.eyePoints
      : null,
    imagePosition.x,
    imagePosition.y,
    setGlobalPatient
  );
  useMouthPoints(
    globalPatient,
    imagePosition.x,
    imagePosition.y,
    setGlobalPatient
  );

  useEyeCenterPoints(
    globalPatient.facialPoints &&
      globalPatient.facialPoints.eyeCenterPoints != undefined
      ? globalPatient.facialPoints.eyeCenterPoints
      : null,
    imagePosition.x,
    imagePosition.y,
    setGlobalPatient
  );

  return (
    <div>
      <AppBar
        position="static"
        style={{
          background: "rgba(36, 41, 48, 0.6)",
          height: "68px",
          padding: "16px",
          gap: "12px",
        }}
      >
        <Toolbar>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate("/point-recognition")}
          >
            Concluido
          </Button>
        </Toolbar>
      </AppBar>

      <div
        style={{
          width: "88px",
          height: "100vh",
          position: "absolute",
          top: "68px",
          left: "0",
          padding: "16px 16px 0 16px",
          gap: "12px",
          background: "rgba(36, 41, 48, 0.6)",
        }}
      >
      </div>

      <Backdrop open={!processingComplete} style={{ zIndex: 1, color: "#fff" }}>
        <CircularProgress color="inherit" />
      </Backdrop>

      <CanvasImageCreator
        image={globalPatient.docs.faceImage}
        dimensions={dimensions}
        onImagePositionChange={setImagePosition}
      />
    </div>
  );
}

export default FaceEditor;
