import { useState, useEffect } from "react";
import { loadModels } from "./../../utils/modelLoader";
import { resizeImage } from "./../../utils/resizeImage";

export const useFaceInitialization = (imageUrl: string) => {
  const [modelsLoaded, setModelsLoaded] = useState<boolean>(false);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    async function initialize() {
      await loadModels();
      const resizedImg = await resizeImage(imageUrl, 500);
      setImage(resizedImg);
      setModelsLoaded(true);
    }

    initialize();
  }, [imageUrl]);

  return { modelsLoaded, image };
};
