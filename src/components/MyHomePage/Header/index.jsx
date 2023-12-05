import React from "react";
import { AppBar, Toolbar } from "@mui/material";
import "./style.css";
import {
  Logo_SSAA,
  Lupa,
  Edit,
  Duplicate,
  Plus,
  Trash,
  Export,
  Checked,
  Close,
} from "../../../static";
import { useNavigate } from "react-router-dom";

const Header = ({ props }) => {
  const { hasPatient, setHasPatient, globalPatient } = props;

  const navigate = useNavigate();

  const nextpage = () => {
    if (globalPatient.docs?.faceImage && globalPatient.docs?.mounthImage) {
      navigate("/image-editor");
    }
  };

  return (
    <AppBar
      position="fixed"
      style={{
        background: "#24293099",
        gap: "12px",
      }}
    >
      <Toolbar className="toolbar-header">
        <div className="infos">
          <img src={Logo_SSAA} alt="Official Logo" />
          {!hasPatient && (
            <>
              <h5>Documentos</h5>
              <div className="line-detail" />
              <button className="new-patient">Crie um novo paciente</button>
            </>
          )}
          {hasPatient && (
            <>
              <h5>
                {globalPatient.name ? globalPatient.name : "(Nome do paciente)"}
                <br />
                {globalPatient.docs && globalPatient.docs.docName
                  ? globalPatient.docs.docName
                  : "(Nome do documento)"}
              </h5>
              <div className="line-detail" />
              <button className="new-patient">
                Dê um nome para o paciente e para este documento
              </button>
            </>
          )}
        </div>

        <div className="buttons">
          {!hasPatient && (
            <>
              <button className="feature-button">
                <img src={Lupa} />
              </button>
              <div className="line-detail" />
              <button
                onClick={() => setHasPatient(true)}
                className="feature-button active"
              >
                <img src={Plus} />
              </button>
              <div className="line-detail" />
              <button className="feature-button">
                <img src={Duplicate} />
              </button>
              <button className="feature-button">
                <img src={Edit} />
              </button>
              <button className="feature-button">
                <img src={Trash} />
              </button>
              <button className="feature-button">
                <img src={Export} />
              </button>
            </>
          )}
          {hasPatient && (
            <>
              <button
                onClick={nextpage}
                className={`feature-button ${
                  globalPatient.docs?.faceImage &&
                  globalPatient.docs?.mounthImage &&
                  "active"
                }`}
              >
                <img src={Checked} />
              </button>
              <button
                onClick={() => setHasPatient(false)}
                className="feature-button active"
              >
                <img src={Close} />
              </button>
            </>
          )}
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
