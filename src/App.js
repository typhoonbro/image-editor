import "./App.css";
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import MyHomePage from "./pages/MyHomePage";
import MyPage from "./pages/MyPage";
import PointRecongnitionPage from "./pages/PointRecognitionPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MyHomePage />} />
        <Route path="/point-recognition" element={<PointRecongnitionPage />} />
        <Route path="/mypage" element={<MyPage />} />
      </Routes>
    </Router>
  );
}

export default App;
