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
import {
  computeTransformation,
  transformPoint,
} from "../../utils/matrixOperations";
import { useMouthContour } from "../../hooks/useMouthContour";
import fullMask from "../../static/images/fullMask.svg"
import { Point } from "paper/dist/paper-core";
import * as paper from 'paper';

function ImageProcessingPage() {
  const [globalPatient] = useGlobalPatient();

  const [facePoints, setFacePoints] = useState([globalPatient.facialPoints.mouthPoints]);
  const [mouthPoints, setMouthPoints] = useState([globalPatient.maskPosition.facePoints]);
  
  const [showImage, setShowImage] = useState("face");
  const [rotationExpanded, setRotationExpanded] = useState(false);
  const [horizontalExpanded, setHorizontalExpanded] = useState(false);
  const [verticalExpanded, setVerticalExpanded] = useState(false);
  const [scaleExpanded, setScaleExpanded] = useState(false);
  const [verticalScaleExpanded, setVerticalScaleExpanded] = useState(false);
  const [horizontalScaleExpanded, setHorizontalScaleExpanded] = useState(false);

  const [initialVerticalValue, setInitialVerticalValue] = useState(0);
  const [initialHorizontalValue, setInitialHorizontalValue] = useState(0);
  const [initialRotationValue, setInitialRotationValue] = useState(0);
  const [initialScaleValue, setInitialScaleValue] = useState(1);
  const [initialVerticalScaleValue, setInitialVerticalScaleValue] = useState(1);
  const [initialHorizontalScaleValue, setInitialHorizontalScaleValue] = useState(1);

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
  // function createPaths() {
  //   var radiusDelta = maskOutlineValues.maxRadius - maskOutlineValues.minRadius;
  //   var pointsDelta = maskOutlineValues.maxPoints - maskOutlineValues.minPoints;
  //   for (var i = 0; i < maskOutlineValues.paths; i++) {
  //     // var radius = maskOutlineValues.minRadius + Math.random() * radiusDelta;
  //     // var points = maskOutlineValues.minPoints + Math.floor(Math.random() * pointsDelta);
  //     var path = createBlob((dimensions.width / 2), 1, 4);
  //     //create a blob based on the image
  //     var hue = Math.random() * 360;
  //     path.fillColor = { hue: hue, saturation: 1 };
  //     path.strokeColor = 'black';
  //   };
  // }
  // function createBlob(center, maxRadius, points) {
  //   var path = new Path();
  //   path.closed = true;
  //   new Point({
  //     length: 10,
  //     angle: 0
  //   });
  //   new Point({
  //     length: 10,
  //     angle: 90
  //   });
  //   new Point({
  //     length: 10,
  //     angle: 180
  //   });
  //   new Point({
  //     length: 10,
  //     angle: 270
  //   });
    
  //   return path;
  // }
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

  // useEffect(() => {
  //   if (facePoints.length === 2 && showImage === "face") {
  //     setShowImage("mouth");
  //   }
  //   if (facePoints.length === 2 && mouthPoints.length === 2) {
  //     setShowImage("completed");
  //     // createPaths();
  //   }
  // }, [facePoints, mouthPoints, showImage]);

  useEffect(() => {
    let tempImages = [];
    
      tempImages.push(globalPatient.docs.faceImage);
      // tempImages.push(globalPatient.docs.mounthImage);
      tempImages.push(fullMask);
  
    setImagesToRender(tempImages);
  }, [showImage, globalPatient.docs.faceImage, fullMask]);

  useEffect(() => {
    console.log(facePoints);
    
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
      console.log(mouthPoints);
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
  // var values = {
  //   paths: 50,
  //   minPoints: 5,
  //   maxPoints: 15,
  //   minRadius: 30,
  //   maxRadius: 90
  // };
  
  // var hitOptions = {
  //   segments: true,
  //   stroke: true,
  //   fill: true,
  //   tolerance: 5
  // };
  
  // createPaths();
  
  // function createPaths() {
  //   var radiusDelta = values.maxRadius - values.minRadius;
  //   var pointsDelta = values.maxPoints - values.minPoints;
  //   for (var i = 0; i < values.paths; i++) {
  //     var radius = values.minRadius + Math.random() * radiusDelta;
  //     var points = values.minPoints + Math.floor(Math.random() * pointsDelta);
  //     var path = createBlob(50, radius, points);
  //     var lightness = (Math.random() - 0.5) * 0.4 + 0.4;
  //     var hue = Math.random() * 360;
  //     path.fillColor = { hue: hue, saturation: 1, lightness: lightness };
  //     path.strokeColor = 'black';
  //   };
  // }
  
  // function createBlob(center, maxRadius, points) {
  //   var path = new paper.Path();
  //   path.closed = true;
  //   for (var i = 0; i < points; i++) {
  //     var delta = new Point({
  //       length: (maxRadius * 0.5) + (Math.random() * maxRadius * 0.5),
  //       angle: (360 / points) * i
  //     });
  //     path.add(center + delta);
  //   }
  //   path.smooth();
  //   return path;
  // }
  
  // var segment, path;
  // var movePath = false;
  // function onMouseDown(event) {
  //   segment = path = null;
  //   var hitResult = project.hitTest(event.point, hitOptions);
  //   if (!hitResult)
  //     return;
  
  //   if (event.modifiers.shift) {
  //     if (hitResult.type == 'segment') {
  //       hitResult.segment.remove();
  //     };
  //     return;
  //   }
  
  //   if (hitResult) {
  //     path = hitResult.item;
  //     if (hitResult.type == 'segment') {
  //       segment = hitResult.segment;
  //     } else if (hitResult.type == 'stroke') {
  //       var location = hitResult.location;
  //       segment = path.insert(location.index + 1, event.point);
  //       path.smooth();
  //     }
  //   }
  //   movePath = hitResult.type == 'fill';
  //   if (movePath)
  //     project.activeLayer.addChild(hitResult.item);
  // }
  
  // function onMouseMove(event) {
  //   project.activeLayer.selected = false;
  //   if (event.item)
  //     event.item.selected = true;
  // }
  
  // function onMouseDrag(event) {
  //   if (segment) {
  //     segment.point += event.delta;
  //     path.smooth();
  //   } else if (path) {
  //     path.position += event.delta;
  //   }
  // }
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
        </Box>
        <Box flex="1" position="relative">
          <Box flex="1" position="relative" style={{ zIndex: 1 }}>
            <MaskCanvasCreator
              images={imagesToRender}
              dimensions={dimensions}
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
