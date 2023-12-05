import "./App.css";
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import MyHomePage from "./pages/MyHomePage";
import FaceEditor from "./pages/FaceEditor";
import PointRecongnitionPage from "./pages/PointRecognitionPage";
import useIsLogin from "./context/isLogin";
import Login from "./pages/Login";
import ImageEditor from "./pages/ImageEditor";
import MouthCropping from "./pages/MouthCropping";

function App() {
  const [isLogin, setIsLogin] = useIsLogin();

  const Redirect = isLogin ? <MyHomePage /> : <Login />;

  return (
    <Router>
      <Routes>
        <Route path="/" element={Redirect} />
        <Route path="/image-editor" element={<ImageEditor />} />
        <Route path="/face-editor" element={<FaceEditor />} />
        <Route path="/point-recognition" element={<PointRecongnitionPage />} />
        <Route path="/mouth-cropping" element={<MouthCropping />} />
      </Routes>
    </Router>
  );
}

export default App;
