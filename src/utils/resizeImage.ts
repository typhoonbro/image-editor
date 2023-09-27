export function resizeImage(
  imageUrl: string,
  targetWidth: number
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = function () {
      const originalWidth = img.width;
      const originalHeight = img.height;
      const originalRatio = originalWidth / originalHeight;
      const targetHeight = targetWidth / originalRatio;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx!.drawImage(img, 0, 0, targetWidth, targetHeight);

      const resizedImage = new Image();
      resizedImage.onload = function () {
        resolve(resizedImage);
      };
      resizedImage.onerror = function () {
        reject(new Error("Erro ao carregar a imagem redimensionada"));
      };
      resizedImage.src = canvas.toDataURL();
    };
    img.onerror = function () {
      reject(new Error("Erro ao carregar a imagem original"));
    };
    img.src = imageUrl;
  });
}
