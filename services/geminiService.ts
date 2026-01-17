import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedTask } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTaskSuggestions = async (topic: string): Promise<GeneratedTask[]> => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found, returning mock data");
    return [];
  }

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "A short, actionable task title in Chinese."
        },
        duration: {
          type: Type.INTEGER,
          description: "Estimated duration in minutes (between 5 and 60)."
        }
      },
      required: ["title", "duration"],
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `为以下目标或主题生成 5 个具体的、可执行的子任务："${topic}"。保持简洁。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "你是一位效率专家，擅长将目标分解为易于管理的小任务。请始终使用中文回复。",
      },
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as GeneratedTask[];
  } catch (error) {
    console.error("Gemini generation error:", error);
    return [];
  }
};