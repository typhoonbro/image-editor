import React, { useEffect, useState } from "react";
import { CssBaseline } from "@mui/material";
import { useGlobalPatient } from "../../context/patients";
import { Header, NewPatient } from "../../components/MyHomePage";
import "./style.css";

export default function MyHomePage() {
  const [globalPatient, setGlobalPatient] = useGlobalPatient();

  const [hasPatient, setHasPatient] = useState(false);

  return (
    <>
      <Header props={{ hasPatient, setHasPatient, globalPatient }} />
      <div className="container">
        <CssBaseline />
        {hasPatient ? (
          <NewPatient
            globalImages={{
              globalPatient,
              setGlobalPatient,
            }}
          />
        ) : (
          <span className="add-message">
            Clique no botão “+” acima para cadastrar um paciente.
          </span>
        )}
      </div>
    </>
  );
}
