import React, { useRef, useEffect, useState } from "react";
import * as paper from "paper";
import MovableCanvas from "../MovableCanvas";
import ZoomableCanvas from "../ZoomableCanvas";
import { Button } from "@mui/material";
import cdMaskCoordinates from "../TeethMasks/CD";
import ildMaskCoordinates from "../TeethMasks/ILD";
import icdMaskCoordinates from "../TeethMasks/ICD";
import pm1dMaskCoordinates from "../TeethMasks/PM1D";
import pm2dMaskCoordinates from "../TeethMasks/PM2D";
import ceMaskCoordinates from "../TeethMasks/CE";
import ileMaskCoordinates from "../TeethMasks/ILE";
import iceMaskCoordinates from "../TeethMasks/ICE";
import pm1eMaskCoordinates from "../TeethMasks/PM1E";
import pm2eMaskCoordinates from "../TeethMasks/PM2E";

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
    console.log(topX);
    console.log(topY);
    console.log(bottomX);
    console.log(bottomY);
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
        console.log(event.point.x, event.point.y)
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
    

    // const point = new paper.Point(posX, posY);
    // const size = new paper.Size(500, 550);
    // const rec = new paper.Shape.Rectangle(point, size) 
    // path.add(rec);

    //Dente PM2E
    var PM2E = new paper.Path();
    pm2eMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      PM2E.strokeColor = '#ebe4e480';
      PM2E.closed = true;
      PM2E.fillColor = '#ebe4e480';
      PM2E.add(new paper.Point(point.x, point.y)); 
      PM2E.fullySelected = false;
      PM2E.smooth();
    maskLayer.current.addChild(PM2E);
    });

    //Dente PM1E
    var PM1E = new paper.Path();
    pm1eMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      PM1E.strokeColor = 'black';
      PM1E.fillColor = '#ebe4e480';
      PM1E.closed = true;
      
      PM1E.add(new paper.Point(point.x, point.y)); 
      PM1E.fullySelected = false;
      PM1E.smooth();
    maskLayer.current.addChild(PM1E);
    });

    //Dente ICE
    var ICE = new paper.Path();
    iceMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      ICE.strokeColor = 'black';
      ICE.fillColor = '#ebe4e480';
      ICE.closed = true;
      
      ICE.add(new paper.Point(point.x, point.y)); 
      ICE.fullySelected = false;
      ICE.smooth();
    maskLayer.current.addChild(ICE);
    });

    //Dente ILE
    var ILE = new paper.Path();
    ileMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      ILE.strokeColor = 'black';
      ILE.fillColor = '#ebe4e480';
      ILE.closed = true;
      
      ILE.add(new paper.Point(point.x, point.y)); 
      ILE.fullySelected = false;
      ILE.smooth();
    maskLayer.current.addChild(ILE);
    });
    
    //Dente CE
    var CE = new paper.Path();
    ceMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      CE.strokeColor = 'black';
      CE.fillColor = '#ebe4e480';
      CE.closed = true;
      
      CE.add(new paper.Point(point.x, point.y)); 
      CE.fullySelected = false;
      CE.smooth();
    maskLayer.current.addChild(CE);
    });


    //Dente CD
    var CD = new paper.Path();
    cdMaskCoordinates.forEach(point => {  
      proj.current.addLayer(maskLayer.current);
      CD.strokeColor = 'black';
      CD.fillColor = '#ebe4e480';
      CD.closed = true;
      
      CD.add(new paper.Point(point.x, point.y)); 
      CD.fullySelected = false;
      CD.smooth();
    maskLayer.current.addChild(CD);
    });

    //Dente ILD
    var ILD = new paper.Path();
    ildMaskCoordinates.forEach(point => {
      proj.current.addLayer(maskLayer.current);
      ILD.strokeColor = 'black';
      ILD.fillColor = '#ebe4e480';
      ILD.closed = true;
      ILD.add(new paper.Point(point.x, point.y));
      ILD.fullySelected = false;
      ILD.smooth();
      maskLayer.current.addChild(ILD);
    })

    //Dente ICD
    var ICD = new paper.Path();
    icdMaskCoordinates.forEach(point => {
      proj.current.addLayer(maskLayer.current);
      ICD.strokeColor = 'black';
      ICD.fillColor = '#ebe4e480';
      ICD.closed = true;
      ICD.add(new paper.Point(point.x, point.y));
      ICD.fullySelected = false;
      ICD.smooth();
      maskLayer.current.addChild(ICD);
    })

    //Dente PM1D
    var PM1D = new paper.Path();
    pm1dMaskCoordinates.forEach(point => {
      proj.current.addLayer(maskLayer.current);
      PM1D.strokeColor = 'black';
      PM1D.fillColor = '#ebe4e480';
      PM1D.closed = true;
      PM1D.add(new paper.Point(point.x, point.y));
      PM1D.fullySelected = false;
      PM1D.smooth();
      maskLayer.current.addChild(PM1D);
    })

    //Dente PM2D
    var PM2D = new paper.Path();
    pm2dMaskCoordinates.forEach(point => {
      proj.current.addLayer(maskLayer.current);
      PM2D.strokeColor = 'black';
      PM2D.fillColor = '#ebe4e480';
      PM2D.closed = true;
      PM2D.add(new paper.Point(point.x, point.y));
      PM2D.fullySelected = false;
      PM2D.smooth();
      maskLayer.current.addChild(PM2D);
    })
   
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
