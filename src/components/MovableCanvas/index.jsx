import React, { useState, useEffect } from "react";
import paper from "paper";

function MovableCanvas({ canvasRef, children }) {
  const [dragging, setDragging] = useState(false);
  const [lastPosition, setLastPosition] = useState(null);

  const handleMouseDown = (e) => {
    if (e.button === 1) {
      setDragging(true);
      setLastPosition(new paper.Point(e.clientX, e.clientY));
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
    setLastPosition(null);
  };

  const handleMouseMove = (e) => {
    if (dragging && lastPosition) {
      const currentPosition = new paper.Point(e.clientX, e.clientY);
      const delta = new paper.Point(
        lastPosition.x - currentPosition.x,
        lastPosition.y - currentPosition.y
      );

      paper.view.scrollBy(delta);
      setLastPosition(currentPosition);
    }
  };

  useEffect(() => {
    const canvasElem = canvasRef.current;

    if (canvasElem) {
      canvasElem.addEventListener("mousedown", handleMouseDown);
      canvasElem.addEventListener("mouseup", handleMouseUp);
      canvasElem.addEventListener("mousemove", handleMouseMove);
    }

    return () => {
      if (canvasElem) {
        canvasElem.removeEventListener("mousedown", handleMouseDown);
        canvasElem.removeEventListener("mouseup", handleMouseUp);
        canvasElem.removeEventListener("mousemove", handleMouseMove);
      }
    };
  }, [canvasRef, dragging, lastPosition]);

  return <>{children}</>; // Renderiza as crianças
}

export default MovableCanvas;
