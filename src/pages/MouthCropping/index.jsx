import React, { useState, useEffect } from "react";
import { Box, IconButton, Slider } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SettingsBrightnessSharpIcon from "@mui/icons-material/SettingsBrightnessSharp";
import SwipeSharpIcon from "@mui/icons-material/SwipeSharp";
import SwapHorizSharpIcon from "@mui/icons-material/SwapHorizSharp";
import SwapVertSharpIcon from "@mui/icons-material/SwapVertSharp";
import CheckSharpIcon from "@mui/icons-material/CheckSharp";
import { ArrowUpward, ArrowBack } from "@mui/icons-material";
import { useGlobalPatient } from "../../context/patients";
import MaskCanvasCreator from "../../components/MaskCanvas";
// import OverlayPointsCanvasCreator from "../../components/OverlayPointsCanvasCreator";
import {
  computeTransformation,
  transformPoint,
} from "../../utils/matrixOperations";
import { useMouthContour } from "../../hooks/useMouthContour";
import fullMask from "../../static/images/fullMask.svg"
import { Point } from "paper/dist/paper-core";
import * as paper from 'paper';
import IndividualMaskCanvasCreator from "../../components/IndividualMaskCanvas";

function ImageProcessingPage() {
  const [globalPatient, setGlobalPatient] = useGlobalPatient();

  const [facePoints, setFacePoints] = useState([]);
  const [mouthPoints, setMouthPoints] = useState([]);
  
  const [showImage, setShowImage] = useState("face");
  const [rotationExpanded, setRotationExpanded] = useState(false);
  const [horizontalExpanded, setHorizontalExpanded] = useState(false);
  const [verticalExpanded, setVerticalExpanded] = useState(false);
  const [scaleExpanded, setScaleExpanded] = useState(false);
  const [verticalScaleExpanded, setVerticalScaleExpanded] = useState(false);
  const [horizontalScaleExpanded, setHorizontalScaleExpanded] = useState(false);
  const [smileAlignmentExpanded, setSmileAlignmentExpanded] = useState(false);
  
  const [initialVerticalValue, setInitialVerticalValue] = useState(0);
  const [initialHorizontalValue, setInitialHorizontalValue] = useState(0);
  const [initialRotationValue, setInitialRotationValue] = useState(0);
  const [initialScaleValue, setInitialScaleValue] = useState(1);
  const [initialVerticalScaleValue, setInitialVerticalScaleValue] = useState(1);
  const [initialHorizontalScaleValue, setInitialHorizontalScaleValue] = useState(1);
  const [initialSmileAlignmentValue, setInitialSmileAlignmentValue] = useState(1);

  const navigate = useNavigate();

  const [transformations, setTransformations] = useState({
    scale: 1,
    rotation: 0,
    translateX: 0,
    translateY: 0,
    opacity: 1,
    verticalScale: 1,
    horizontalScale: 1,
    alignment: 1
  });
  const [imagesToRender, setImagesToRender] = useState([]);

  const dimensions = {
    width: window.innerWidth,
    height: window.innerHeight,
  };
  const xOffset = dimensions.width / 2;
  const yOffset = dimensions.height / 2;
  const mouthContourRef = useMouthContour(xOffset, yOffset);

  const sliderStyle = {
    position: "absolute",
    zIndex: 2,
    left: "58px",
    top: "50%",
    transform: "translateY(-50%)",
    backgroundColor: "blue",
    padding: "10px",
    borderRadius: "5px",
    width: "250px",
  };

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "transformationMouth") {
        setTransformations(JSON.parse(e.newValue));
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "transformationMouth",
      JSON.stringify(transformations)
    );
  }, [transformations]);

  useEffect(() => {
    if (facePoints.length === 2 && showImage === "face") {
      setShowImage("mouth");
    }
    if (facePoints.length === 2 && mouthPoints.length === 2) {
      setShowImage("completed");
    }
  }, [facePoints, mouthPoints, showImage]);
  useEffect(() => {
    let tempImages = [];
    if (showImage === "face" || showImage === "completed") {
      tempImages.push(globalPatient.docs.faceImage);
    }
    if (showImage === "mouth" || showImage === "completed") {
      tempImages.push(fullMask);

    }
    setImagesToRender(tempImages);
  }, [showImage, globalPatient.docs.faceImage, fullMask]);

  useEffect(() => {
    console.log(facePoints);
    if (showImage === "completed") {
    // TODO use mouthPoints from global patient (maskPosition)
    
      const allPoints = [...facePoints, ...mouthPoints];
      const transformationMatrix = computeTransformation(allPoints);
      const originalMouthPoints = mouthPoints;
      const transformedMouthPoints = originalMouthPoints.map((p) =>
        transformPoint(transformationMatrix, p)
      );

      const distance1 = Math.sqrt(
        (facePoints[0].x - facePoints[1].x) ** 2 +
          (facePoints[0].y - facePoints[1].y) ** 2
      );
      const distance2 = Math.sqrt(
        (mouthPoints[0].x - mouthPoints[1].x) ** 2 +
          (mouthPoints[0].y - mouthPoints[1].y) ** 2
      );
      const scale = distance1 / distance2;
      const translateYCalc = facePoints[0].y - transformedMouthPoints[0].y;
      setTransformations((prev) => ({
        ...prev,
        scale: prev.scale * scale,
        translateY: prev.translateY - translateYCalc + 645,
      }));
      setInitialVerticalValue((prev) => prev - translateYCalc + 645);
      setInitialScaleValue((prev) => prev * scale);
    }
  }, [
    showImage,
    facePoints,
    mouthPoints,
    globalPatient.docs.faceImage,
    globalPatient.docs.mounthImage,
  ]);

  const adjustOpacity = () => {
    if (showImage === "completed") {
      const currentTransformations = JSON.parse(
        localStorage.getItem("transformationMouth")
      );
      setTransformations({
        ...currentTransformations,
        opacity: currentTransformations.opacity === 1 ? 0.5 : 1,
      });
    }
  };

  const handleRotationChange = (event, newValue) => {
    const currentTransformations = JSON.parse(
      localStorage.getItem("transformationMouth")
    );
    setTransformations({
      ...currentTransformations,
      rotation: newValue,
    });
  };

  const handleHorizontalTranslationChange = (event, newValue) => {
    const currentTransformations = JSON.parse(
      localStorage.getItem("transformationMouth")
    );
    setTransformations({
      ...currentTransformations,
      translateX: newValue,
    });
  };

  const handleVerticalTranslationChange = (event, newValue) => {
    const currentTransformations = JSON.parse(
      localStorage.getItem("transformationMouth")
    );
    setTransformations({
      ...currentTransformations,
      translateY: newValue,
    });
  };

  const handleScaleTranslationChange = (event, newValue) => {
    const storedValue = localStorage.getItem("transformationMouth");
    if (storedValue) {
      const currentTransformations = JSON.parse(storedValue);
      const newScale = Math.max(
        Math.min(newValue, initialScaleValue * 1.25),
        initialScaleValue * 0.75
      );
      setTransformations({
        ...currentTransformations,
        scale: newScale,
      });
    }
  };
  const handleVerticalScaleTranslationChange = (event, newValue) => {
    const storedValue = localStorage.getItem("transformationMouth");
    if (storedValue) {
      const currentTransformations = JSON.parse(storedValue);
      const newVerticalScale = newValue;
      setTransformations({
        ...currentTransformations,
        verticalScale: newVerticalScale,
      });
    }
  };
  const handleHorizontalScaleTranslationChange = (event, newValue) => {
    const storedValue = localStorage.getItem("transformationMouth");
    if (storedValue) {
      const currentTransformations = JSON.parse(storedValue);
      const newHorizontalScale = newValue;
      setTransformations({
        ...currentTransformations,
        horizontalScale: newHorizontalScale,
      });
    }
  };
  const handleSmileAlignmentChange = (event, newValue) => {
    const storedValue = localStorage.getItem("transformationMouth");
    if (storedValue) {
      const currentTransformations = JSON.parse(storedValue);
      const newAlignment = newValue;
      setTransformations({
        ...currentTransformations,
        alignment: newAlignment,
      });
    }
  }
  return (
    <Box display="flex" flexDirection="column" position="relative">
      <Box
        width="100%"
        height="68px"
        padding="16px"
        display="flex"
        justifyContent="center"
        alignItems="center"
        gap="12px"
        bgcolor="rgba(36, 41, 48, 0.6)"
      >
        <IconButton>
          <CheckSharpIcon />
        </IconButton>
      </Box>
      <Box display="flex" flexDirection="row" width="100%">
        <Box
          width="88px"
          height="calc(100vh - 68px)"
          padding="16px 16px 0 16px"
          display="flex"
          flexDirection="column"
          gap="12px"
          bgcolor="rgba(36, 41, 48, 0.6)"
        >
          <h4>Mask cropping</h4>
          <IconButton onClick={adjustOpacity}>
            <SettingsBrightnessSharpIcon />
          </IconButton>
          <IconButton
            onClick={() => setRotationExpanded(!rotationExpanded)}
            color="primary"
            aria-expanded={rotationExpanded}
          >
            <SwipeSharpIcon />
            {rotationExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.rotation}
                  onChange={handleRotationChange}
                  min={initialRotationValue - 25}
                  max={initialRotationValue + 25}
                  step={0.25}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>

          <IconButton
            onClick={() => setHorizontalExpanded(!horizontalExpanded)}
            color="primary"
            aria-expanded={horizontalExpanded}
          >
            <SwapHorizSharpIcon />
            {horizontalExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.translateX}
                  onChange={handleHorizontalTranslationChange}
                  min={initialHorizontalValue - 500}
                  max={initialHorizontalValue + 500}
                  step={0.5}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>

          <IconButton
            onClick={() => setVerticalExpanded(!verticalExpanded)}
            color="primary"
            aria-expanded={verticalExpanded}
          >
            <SwapVertSharpIcon />
            {verticalExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.translateY}
                  onChange={handleVerticalTranslationChange}
                  min={initialVerticalValue - 500}
                  max={initialVerticalValue + 500}
                  step={0.5}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>

          <IconButton
            onClick={() => setScaleExpanded(!scaleExpanded)}
            color="primary"
            aria-expanded={scaleExpanded}
          >
            <SwapVertSharpIcon />
            {scaleExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.scale}
                  onChange={handleScaleTranslationChange}
                  min={initialScaleValue * 0.75}
                  max={initialScaleValue * 1.25}
                  step={0.000000001}
                  // marks={scaleMarks}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>
          <IconButton
            onClick={() => setVerticalScaleExpanded(!verticalScaleExpanded)}
            color="primary"
            aria-expanded={verticalScaleExpanded}
          >
            <ArrowUpward />
            {verticalScaleExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.verticalScale}
                  onChange={handleVerticalScaleTranslationChange}
                  min={initialVerticalScaleValue * 0.50}
                  max={initialVerticalScaleValue * 1.50}
                  step={0.000000001}
                  // marks={scaleMarks}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>
          <IconButton
            onClick={() => setHorizontalScaleExpanded(!horizontalScaleExpanded)}
            color="primary"
            aria-expanded={horizontalScaleExpanded}
          >
            <ArrowBack />
            {horizontalScaleExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.horizontalScale}
                  onChange={handleHorizontalScaleTranslationChange}
                  min={initialHorizontalScaleValue * 0.50}
                  max={initialHorizontalScaleValue * 1.50}
                  step={0.000000001}
                  // marks={scaleMarks}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>
          <IconButton
            onClick={() => setSmileAlignmentExpanded(!smileAlignmentExpanded)}
            color="primary"
            aria-expanded={smileAlignmentExpanded}
          >
            <ArrowBack />
            {smileAlignmentExpanded && (
              <Box style={sliderStyle}>
                <Slider
                  value={transformations.alignment}
                  onChange={handleSmileAlignmentChange}
                  min={initialSmileAlignmentValue * 0.30}
                  max={initialSmileAlignmentValue * 2}
                  step={0.000000001}
                  valueLabelDisplay="auto"
                />
              </Box>
            )}
          </IconButton>
        </Box>
        <Box flex="1" position="relative">
          <Box flex="1" position="relative" style={{ zIndex: 1 }}>
            <IndividualMaskCanvasCreator
              images={imagesToRender}
              dimensions={dimensions}
              onFacePointAdd={(point) => 
                setFacePoints((prev) => [...prev, point])
              }
              onMouthPointAdd={(point) =>
                setMouthPoints((prev) => [...prev, point])
                
              }
              facePoints={facePoints}
              mouthPoints={mouthPoints}
              transformations={transformations}
              style={{
                position: "absolute",
                zIndex: 0,
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default ImageProcessingPage;
