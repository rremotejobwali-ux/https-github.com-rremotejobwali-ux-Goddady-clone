import { GoogleGenAI, Type } from "@google/genai";
import { Domain } from "../types";

// Initialize Gemini
// Note: In a real production app, you might proxy this through a backend to hide the key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getGeminiDomainSuggestions = async (keyword: string): Promise<Domain[]> => {
  try {
    const model = "gemini-2.5-flash";
    
    const response = await ai.models.generateContent({
      model: model,
      contents: `Suggest 5 creative, modern, and brandable domain names based on the keyword: "${keyword}". 
      Include a mix of TLDs like .com, .io, .ai, .app. 
      Provide a fictitious price between $10 and $5000.
      Assume they are available.
      Provide a short 'description' (max 6 words) why it's good.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              extension: { type: Type.STRING },
              price: { type: Type.NUMBER },
              description: { type: Type.STRING }
            },
            required: ["name", "extension", "price", "description"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];

    const rawData = JSON.parse(text);
    
    // Transform into our Domain interface
    return rawData.map((item: any) => ({
      name: item.name,
      extension: item.extension || item.name.split('.').pop(),
      price: item.price,
      isAvailable: true,
      isPremium: item.price > 50,
      aiSuggestion: true,
      description: item.description
    }));

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback if API fails or key is missing
    return [
      { name: `try-${keyword}.com`, extension: 'com', price: 12.99, isAvailable: true, aiSuggestion: true },
      { name: `get${keyword}.net`, extension: 'net', price: 9.99, isAvailable: true, aiSuggestion: true },
      { name: `${keyword}hq.io`, extension: 'io', price: 45.00, isAvailable: true, aiSuggestion: true },
    ];
  }
};
