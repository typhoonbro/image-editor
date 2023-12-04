import React, { useState } from "react";
import "./style.css";

function SliderDial({
  onChange,
  title,
  iconImage,
  min = 0.5,
  max = 1.5,
  value = 1,
  step = 0.01,
}) {
  const [expanded, setExpanded] = useState(false);
  // Se `value` for `undefined`, caíra no valor padrão `1`
  const [sliderValue, setSliderValue] = useState(value);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setSliderValue(newValue);
    if (onChange) {
      onChange(parseFloat(newValue)); // Certifique-se de que o valor é um número
    }
  };

  const displayValue = (value, min, max) => {
    return (((value - min) / (max - min)) * 100).toFixed(0);
  };

  return (
    <div className="dial-wrapper">
      <div className={`dial-container ${expanded ? "expanded" : ""}`}>
        {expanded ? (
          <div className="dial-slider">
            <b>{title}</b>
            <input
              type="range"
              min={min}
              max={max}
              value={sliderValue}
              step={step}
              onChange={handleChange}
            />
            <span>{displayValue(sliderValue, min, max)}%</span>{" "}
          </div>
        ) : null}
      </div>
      <div className="dial-circle" onClick={() => setExpanded(!expanded)}>
        {iconImage}
      </div>
    </div>
  );
}

export default SliderDial;
