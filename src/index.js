import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { FaceImageProvider } from "./context/faceImage";
import { MouthImageProvider } from "./context/mouthImage";


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <FaceImageProvider>
      <MouthImageProvider>
        <App />
      </MouthImageProvider>
    </FaceImageProvider>
  </React.StrictMode>
);

reportWebVitals();
