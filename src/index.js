import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { PatientProvider } from "./context/patients";
import { LoginProvider } from "./context/isLogin";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <LoginProvider>
      <PatientProvider>
        <App />
      </PatientProvider>
    </LoginProvider>
  </React.StrictMode>
);

reportWebVitals();
