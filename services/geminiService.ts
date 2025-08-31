import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { ImageFile, AspectRatio } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fileToBase64 = (file: File): Promise<ImageFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const mimeType = result.substring(5, result.indexOf(';'));
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType });
    };
    reader.onerror = error => reject(error);
  });
};

const detectModelInImage = async (image: ImageFile): Promise<boolean> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: image.mimeType, data: image.base64 } },
          { text: "Analyze the image. Does it primarily feature a person (model) or a mannequin wearing apparel? Answer with only the single word 'yes' or 'no'." }
        ]
      },
    });
    const resultText = response.text.trim().toLowerCase();
    return resultText.includes('yes');
  } catch (error) {
    console.error("Error detecting model in image:", error);
    return false;
  }
};


const analyzeProductImage = async (productImage: ImageFile): Promise<{ productName: string; isWearable: boolean }> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: productImage.mimeType, data: productImage.base64 } },
                    { text: "Analyze this image and identify the main product. Is this product something that can be worn by a person (e.g., clothing, backpack, watch)? Respond in JSON format." }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        productName: { type: Type.STRING },
                        isWearable: { type: Type.BOOLEAN }
                    }
                }
            }
        });

        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error analyzing product image:", error);
        // Default to generic values if analysis fails
        return { productName: "the product", isWearable: false };
    }
};


export const generateDisplayImage = async (
  productImage: ImageFile,
  styleImage: ImageFile | null,
  prompt: string,
  aspectRatio: AspectRatio,
  keepStyleStrong: boolean,
  cleanImage: boolean,
  setLoadingMessage: (message: string) => void
): Promise<string> => {
    setLoadingMessage('Analyzing product...');
    const productInfo = await analyzeProductImage(productImage);

    let containsModel = false;
    if (styleImage) {
      setLoadingMessage('Analyzing reference...');
      containsModel = await detectModelInImage(styleImage);
    }

    setLoadingMessage('Generating your masterpiece...');

    const parts: any[] = [
      { inlineData: { mimeType: productImage.mimeType, data: productImage.base64 }},
    ];

    if (styleImage) {
        parts.push({ inlineData: { mimeType: styleImage.mimeType, data: styleImage.base64 }});
    }

    let styleInstructions = '';
    if (styleImage) {
        if (keepStyleStrong) {
            styleInstructions = 'Strictly adhere to the style, composition, and lighting of the reference image (the second image provided).';
        } else {
            styleInstructions = 'The overall mood and style should be inspired by the second image.';
        }

        if (cleanImage) {
            styleInstructions += ' If the style reference image contains any text, watermarks, logos, or icons, do not include them in the final generated image. The result must be clean of any such artifacts.';
        }
    }

    let placementInstructions = '';
    if (productInfo.isWearable && containsModel) {
        placementInstructions = `The product, ${productInfo.productName}, from the first image should be realistically worn by a model. The model should have a similar pose, body type, and overall style to the person in the reference image (the second image). The final result should look like a professional fashion photoshoot.`;
    } else {
        placementInstructions = `Place ${productInfo.productName} from the first image into the scene in a smart, context-aware, and realistic way. Ensure the product is the clear focus, well-lit, and naturally integrated into the environment.`;
    }

    const fullPrompt = `You are an expert commercial photographer. Your task is to create a professional, scroll-stopping product display image in stunning high-definition (HD) or 4K quality. ${placementInstructions} Even if the original image is low quality, enhance it and generate a photorealistic, high-resolution final image. Create a visually stunning scene around it. ${styleInstructions} Use the following creative direction: '${prompt || 'a clean, minimalist studio background'}'. The final image must have a ${aspectRatio} aspect ratio. Do not show any brand logos unless they are on the original product.`;
    parts.push({ text: fullPrompt });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated by the model.");
};

export const editImage = async (
  image: ImageFile,
  prompt: string
): Promise<string> => {
    const parts = [
        { inlineData: { mimeType: image.mimeType, data: image.base64 } },
        { text: `You are an expert photo editor. The user has provided an image and a request. Edit the image according to this request: '${prompt}'. The final output should be a high-definition (HD) or 4K quality, photorealistic image. Enhance the quality and detail, even if the original is not perfect. Maintain the original subject's realism.` }
    ];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No edited image generated by the model.");
};

export const dataUrlToImageFile = (dataUrl: string): ImageFile => {
    const mimeType = dataUrl.substring(5, dataUrl.indexOf(';'));
    const base64 = dataUrl.split(',')[1];
    return { base64, mimeType };
};