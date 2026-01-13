
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getMarioTip(score: number, coins: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Mario has a score of ${score} and ${coins} coins. Provide a short, fun, 1-sentence tip or encouragement in the style of a friendly Mushroom Kingdom resident. Keep it under 15 words.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Keep jumping, Mario!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The Princess is in another castle!";
  }
}
