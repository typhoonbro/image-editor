import createGlobalState from "react-create-global-state";

const initialState = [
  {
    name: "",
    docs: {
      docName: "",
      faceImage: "",
      mounthImage: "",
    },

    facialPoints: {
      mouthPoints: [],
      eyePoints: [],
      eyeCenterPoints: [],
    },

    maskPosition: {
      mouthPoints: [],
    },

    teeth: {
      PM2D: { x: "", y: "", width: "", height: " " },
      PM2E: { x: "", y: "", width: "", height: " " },
      PM1D: { x: "", y: "", width: "", height: " " },
      PM1E: { x: "", y: "", width: "", height: " " },
      CD: { x: "", y: "", width: "", height: " " },
      CE: { x: "", y: "", width: "", height: " " },
      ILD: { x: "", y: "", width: "", height: " " },
      ILE: { x: "", y: "", width: "", height: " " },
      ICD: { x: "", y: "", width: "", height: " " },
      ICE: { x: "", y: "", width: "", height: " " },
    },
  },
];

const [useGlobalPatient, PatientProvider] = createGlobalState(initialState);
export { useGlobalPatient, PatientProvider };
