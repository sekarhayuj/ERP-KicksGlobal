import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateAnomalyReport = async (transactionData: any): Promise<string> => {
  if (!apiKey) return "API Key missing. Cannot generate report.";

  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      Act as a Financial Controller AI. Analyze the following summary of transaction anomalies for a Trading Company:
      ${JSON.stringify(transactionData)}
      
      Provide a concise, executive summary (max 3 bullet points) focusing on risk and recommended actions.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate anomaly report due to API error.";
  }
};

export const chatWithERP = async (userQuery: string, contextData: any) => {
  if (!apiKey) return "API Key missing.";

  try {
    const model = "gemini-2.5-flash";
    const systemInstruction = `
      You are an ERP Copilot for a Trading Company.
      Your goal is to assist the user with Sales Orders, Inventory, and Accounting data.
      You have access to the following current context: ${JSON.stringify(contextData)}.
      
      If the user asks to add an item, return a JSON string specifically with this format: {"action": "ADD_ITEM", "sku": "guessed_sku", "qty": number}.
      If the user asks for information, answer normally in plain text.
      Keep answers short and professional.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: userQuery,
      config: {
        systemInstruction,
      }
    });

    return response.text || "I didn't understand that.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "System is currently offline.";
  }
};