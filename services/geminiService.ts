
import { GoogleGenAI, Type } from "@google/genai";
import { Trade, MarketData, LogEntry } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getTradingAdvice = async (market: MarketData, history: Trade[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Current BTC Market: Price $${market.price}, 24h Change ${market.change24h}%. 
      Recent History: ${JSON.stringify(history.slice(-5))}.
      Provide a brief 2-sentence trading recommendation (Buy, Sell, or Hold) and a risk assessment.`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "Unable to get AI advice at this moment.";
  }
};

export const analyzeLogs = async (logs: LogEntry[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these trading backend logs and identify any recurring issues or anomalies: ${JSON.stringify(logs)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            riskLevel: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "riskLevel", "suggestions"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Log Analysis Error:", error);
    return null;
  }
};
