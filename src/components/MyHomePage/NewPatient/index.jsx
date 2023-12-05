import React, { useState, useRef } from "react";
import { resizeImage } from "../../../utils/resizeImage";
import "./style.css";
import { Camera, Folder } from "../../../static";
import usePatient from "../../../context/patients";

const AddPatient = ({ globalImages }) => {
  const { globalPatient, setGlobalPatient } = globalImages;

  const [keepOriginalSize, setKeepOriginalSize] = useState(false);
  const inputFaceImageRef = useRef(null);
  const inputMouthImageRef = useRef(null);

  const openInputFaceImage = () => inputFaceImageRef.current?.click();
  const openInputMounthImage = () => inputMouthImageRef.current?.click();

  const handleImageUpload = async (setImage, event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        if (keepOriginalSize) {
          setImage(reader.result);
        } else {
          const resizedImg = await resizeImage(reader.result, 800);
          setImage(resizedImg.src);
        }
      } catch (error) {
        console.error("Erro ao redimensionar a imagem:", error);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSetFaceImage = (image) => {
    setGlobalPatient((prev) => ({
      ...prev,
      docs: {
        ...prev.docs,
        faceImage: image,
      },
    }));
  };

  const handleSetMouthImage = (image) => {
    setGlobalPatient((prev) => ({
      ...prev,
      docs: {
        ...prev.docs,
        mounthImage: image,
      },
    }));
  };

  const handleGetData = (e) => {
    const { value, id } = e.target;

    if (id === "name") {
      setGlobalPatient((prev) => ({
        ...prev,
        name: value,
      }));
    } else if (id === "docName") {
      setGlobalPatient((prev) => ({
        ...prev,
        docs: {
          ...prev.docs,
          docName: value,
        },
      }));
    }
  };

  return (
    <div className="container">

      <input
        id="name"
        onChange={handleGetData}
        type="text"
        className="patient-input"
        placeholder={globalPatient.name || "(Novo paciente)"}
      />

      <div style={{ display: "flex", flexDirection: "row", gap: 35 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            onClick={openInputFaceImage}
            className="input-container"
            style={{
              backgroundPosition: "center center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundImage: globalPatient.docs?.faceImage
                ? `url(${globalPatient.docs.faceImage})`
                : "#404040",
            }}
          >
            {!globalPatient.docs || !globalPatient.docs.faceImage ? (
              <>
                <img src={Camera} alt="Camera" />
                <div className="line-detail" />
                <img src={Folder} alt="Folder" />
              </>
            ) : null}
          </div>
          <h3 style={{ fontSize: "1rem", color: "white" }}>Rosto inteiro</h3>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            onClick={openInputMounthImage}
            className="input-container"
            style={{
              backgroundPosition: "center center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundImage: globalPatient.docs?.mounthImage
                ? `url(${globalPatient.docs.mounthImage})`
                : "#404040",
            }}
          >
            {!globalPatient.docs || !globalPatient.docs.mounthImage ? (
              <>
                <img src={Camera} alt="Camera" />
                <div className="line-detail" />
                <img src={Folder} alt="Folder" />
              </>
            ) : null}
          </div>
          <h3 style={{ fontSize: "1rem", color: "white" }}>Dentes</h3>
        </div>

        {/* Inputs */}

        <input
          ref={inputMouthImageRef}
          type="file"
          onChange={(e) => handleImageUpload(handleSetMouthImage, e)}
          style={{ display: "none" }}
        />
        <input
          ref={inputFaceImageRef}
          type="file"
          onChange={(e) => handleImageUpload(handleSetFaceImage, e)}
          style={{ display: "none" }}
        />
      </div>

      <input
        id="docName"
        onChange={handleGetData}
        type="text"
        className="doc-input"
        placeholder={globalPatient.docs?.docName || "(Novo documento)"}
      />
    </div>
  );
};

export default AddPatient;
