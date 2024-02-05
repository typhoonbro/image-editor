import React, { useRef, useEffect, useState } from "react";
import * as paper from "paper";
import MovableCanvas from "../MovableCanvas";
import ZoomableCanvas from "../ZoomableCanvas";
import { Button } from "@mui/material";


function transformImage(raster, transformation) {
  const { translateX, translateY, scale, rotation, verticalScale, horizontalScale, alignment } = transformation;

  if (translateX || translateY) {
    raster.translate(new paper.Point(translateX, translateY));
  }

  if (scale) {
    raster.scale(scale);
  }

  if (rotation) {
    raster.rotate(rotation);
  }

  if (verticalScale || horizontalScale) {
    raster.scale(horizontalScale , verticalScale);
  }

  if (alignment) {
    // TODO paperjs function to change smile alignment
    // topCenter value and bottomCenter * newValue
    // get topCenter and bottomCenter and * by the new value
    let topX = raster.matrix._owner.bounds.topCenter.x;
    let topY = raster.matrix._owner.bounds.topCenter.y;
    let bottomX = raster.matrix._owner.bounds.bottomCenter.x;
    let bottomY = raster.matrix._owner.bounds.bottomCenter.y;
    // let bottom = raster.Rectangle().bottomCenter;
    // console.log(topX);
    // console.log(topY);
    // console.log(bottomX);
    // console.log(bottomY);
  }
}

function IndividualMaskCanvasCreator({
  dimensions,
  images,
  onFacePointAdd,
  onMouthPointAdd,
  facePoints,
  mouthPoints,
  transformations,
}) {
  const canvasRef = useRef(null);
  const proj = useRef(new paper.Project());
  const imageLayers = useRef([]);
  const pointsLayer = useRef(new paper.Layer());
  const maskLayer =  useRef(new paper.Layer());
  const [showSingleMask, setShowSingleMask] = useState(false);

 
  useEffect(() => {
    console.log("useEffect add image");
    if (canvasRef.current) {
      proj.current = new paper.Project(canvasRef.current);
      proj.current.clear();

      pointsLayer.current = new paper.Layer();
      proj.current.addLayer(pointsLayer.current);
      // just render both images considering the existing position math
      images.forEach((image, index) => {
        const raster = new paper.Raster(image);
        const imageLayer = new paper.Layer();
        imageLayer.applyMatrix = false; // Important!
        proj.current.addLayer(imageLayer);
        imageLayer.addChild(raster);

        imageLayers.current.push(imageLayer);

        const canvasWidth = dimensions.width;
        const canvasHeight = dimensions.height;
        const imageWidth = raster.width;
        const imageHeight = raster.height;
        const xPos = (canvasWidth - imageWidth) / 2;
        const yPos = (canvasHeight - imageHeight) / 2;
        

        raster.position = new paper.Point(
          xPos + imageWidth / 2,
          yPos + imageHeight / 2
        );
        
        if (index === 1 ) {
          transformImage(raster, transformations);
          raster.opacity = transformations.opacity;
          // TODO change to global patient mouth or face points
          // raster.position = facePoints;
          
        }
      });

      proj.current.view.on("click", function (event) {
        if (event.event.button !== 0) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (facePoints.length >= 2 && mouthPoints.length >= 2) {
          return
          // setShowSingleMask(true);
        };

        if (facePoints.length < 2) {
          onFacePointAdd({ x: event.point.x, y: event.point.y });
        } else if (mouthPoints.length < 2) {
          onMouthPointAdd({ x: event.point.x, y: event.point.y });
        }
        if (mouthPoints.length >= 2) {
          setShowSingleMask(true);
        };
      });
      
      pointsLayer.current.bringToFront();
      
    }

    return () => {
      proj.current && proj.current.remove();
      imageLayers.current = [];
      
    
    };
  }, [dimensions, images, transformations]);
  useEffect(() => {
    // const rect = canvasRef.current.getBoundingClientRect();
    const posX = dimensions.width / 2;
    const posY = dimensions.height / 2; 
    console.log(posX, posY);
    maskLayer.current = new paper.Layer();
    proj.current.addLayer(maskLayer.current);
    var path = new paper.Path();
    const point = new paper.Point(posX, posY);
    path.strokeColor = 'black';
    const size = new paper.Size(500, 550);
    
    const rec = new paper.Shape.Rectangle(point, size) 
    // path.add(rec);

    //TODO put this list in a different file to call it as a single tooth default points
    path.add(new paper.Point(30, 75)); 
    path.add(new paper.Point(30, 25)); 
    path.add(new paper.Point(80, 25));
    path.add(new paper.Point(80, 75));
    path.add(new paper.Point(75, 105));
    path.add(new paper.Point(45, 105));

    path.closed = true;

    // Select the path, so we can see its handles:
    path.fullySelected = false;
    path.smooth();
    // Add the path to the layer
    maskLayer.current.addChild(path);
    console.log(paper.projects)
  },[showSingleMask])
  useEffect(() => {
    console.log("Render points", facePoints, mouthPoints);

    if (proj.current && pointsLayer.current) {
      pointsLayer.current.removeChildren();

      const renderPoints = (points, color) => {
        points.forEach((pt) => {
          const point = new paper.Path.Circle({
            center: new paper.Point(pt.x, pt.y),
            radius: 5,
            fillColor: color,
          });
          pointsLayer.current.addChild(point);
        });
      };

      if (facePoints.length < 2) {
        renderPoints(facePoints, "red");
      }

      if (mouthPoints.length < 2) {
        renderPoints(mouthPoints, "blue");
      }

      pointsLayer.current.bringToFront();
    }
  }, [facePoints, mouthPoints]);


  return (
    <>
    <Button onClick={()=>{setShowSingleMask(!showSingleMask)}}>Mascara</Button>
    <MovableCanvas canvasRef={canvasRef}>
      <canvas ref={canvasRef} {...dimensions} />
      <ZoomableCanvas canvasRef={canvasRef} />
    </MovableCanvas>
    </>
  );
}

export default IndividualMaskCanvasCreator;
