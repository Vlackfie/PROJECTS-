import { GoogleGenAI, Type } from "@google/genai";
import { Point3D } from "../types";

const createClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateShapePoints = async (prompt: string): Promise<Point3D[]> => {
  const ai = createClient();
  if (!ai) return [];

  try {
    const model = "gemini-2.5-flash";
    const systemInstruction = `
      You are a 3D geometry generator. 
      Your task is to generate a JSON array of 3D coordinates (x, y, z) that form the shape of the object described by the user.
      - Coordinates must be normalized between -1.5 and 1.5.
      - Return exactly 150 representative points. These will be used as a seed for a larger particle system.
      - The output must be valid JSON.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: `Generate a 3D point cloud for a shape shaped like: ${prompt}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"],
          },
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    const points = JSON.parse(jsonText) as Point3D[];
    return points;
  } catch (error) {
    console.error("Failed to generate shape with Gemini:", error);
    return [];
  }
};
