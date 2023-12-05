import React from "react";
// style
import { AppBar, Toolbar } from "@mui/material";
import "./style.css";
// icons
import { Logo_SSAA, Export, Checked } from "../../../static";
import { useNavigate } from "react-router-dom";

const Header = ({ props }) => {
  const { saveImage, globalPatient } = props;
  const navigate = useNavigate();

  const handleNextPage = async () => {
    try {
      await saveImage();
      navigate("/mypage");
    } catch (error) {
      console.error("Erro ao salvar a imagem:", error);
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
          <>
            <h5>
              {globalPatient.name}
              <br />
              {globalPatient.docs.docName}
            </h5>
            <div className="line-detail" />
          </>
        </div>

        <div className="buttons">
          <>
            <button
              onClick={() => handleNextPage()}
              className="feature-button active"
            >
              <img src={Checked} />
            </button>
            <button className="feature-button">
              <img src={Export} />
            </button>
          </>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
