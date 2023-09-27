import createGlobalState from "react-create-global-state";

const [useGlobalImage, ImageProvider] = createGlobalState(null);

export { useGlobalImage, ImageProvider };
