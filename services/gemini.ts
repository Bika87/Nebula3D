
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SceneObject } from "../types";

// Define the schema for the Gemini response to ensure strict JSON structure
const sceneSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    objects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A descriptive name for the object" },
          type: { 
            type: Type.STRING, 
            enum: ["box", "sphere", "cylinder", "torus", "cone", "capsule", "torusKnot", "ring", "tetrahedron", "icosahedron", "pointLight", "spotLight"], 
            description: "The geometric primitive type or light" 
          },
          position: { 
            type: Type.ARRAY, 
            items: { type: Type.NUMBER },
            description: "X, Y, Z position coordinates"
          },
          rotation: { 
            type: Type.ARRAY, 
            items: { type: Type.NUMBER },
            description: "X, Y, Z rotation in radians"
          },
          scale: { 
            type: Type.ARRAY, 
            items: { type: Type.NUMBER },
            description: "X, Y, Z scale factors"
          },
          color: { type: Type.STRING, description: "Hex color code (e.g., #FF0000)" },
          roughness: { type: Type.NUMBER, description: "Material roughness (0-1)" },
          metalness: { type: Type.NUMBER, description: "Material metalness (0-1)" },
          intensity: { type: Type.NUMBER, description: "Light intensity (if light)" },
        },
        required: ["name", "type", "position", "rotation", "scale", "color"]
      }
    }
  },
  required: ["objects"]
};

export const generateSceneFromPrompt = async (prompt: string): Promise<Partial<SceneObject>[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a 3D scene composition based on this description: "${prompt}". 
      Ensure the objects are arranged logically in 3D space. 
      Use a variety of primitives (capsule, torusKnot, etc) if complex shapes are needed.
      If the user mentions lighting, add pointLight or spotLight.
      The floor is at Y=0, so place objects on or above it.
      Return the data strictly conforming to the schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: sceneSchema,
        systemInstruction: "You are an expert 3D modeler. You create scenes using primitives and lights.",
      },
    });

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text);
    
    // Post-process to ensure IDs and types match exactly
    return data.objects.map((obj: any) => ({
      ...obj,
      id: crypto.randomUUID(), // Assign new IDs
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
