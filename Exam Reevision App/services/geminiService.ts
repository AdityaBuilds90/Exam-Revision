
import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const FLASHCARD_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING },
      answer: { type: Type.STRING },
    },
    required: ["question", "answer"],
  },
};

export async function generateDeckFromTopic(topic: string): Promise<Flashcard[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate 5 flashcards for the topic: "${topic}". Each card must have a concise question and a clear answer.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: FLASHCARD_SCHEMA,
    },
  });

  const rawData = JSON.parse(response.text || '[]');
  return rawData.map((item: any, index: number) => ({
    id: `ai-${Date.now()}-${index}`,
    question: item.question,
    answer: item.answer,
  }));
}

export async function generateDeckFromImage(base64Data: string, mimeType: string): Promise<Flashcard[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        {
          text: "Analyze this image (which could be notes, a textbook page, or a diagram) and generate 5 high-quality study flashcards based on its content. Provide a concise question and a clear answer for each.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: FLASHCARD_SCHEMA,
    },
  });

  const rawData = JSON.parse(response.text || '[]');
  return rawData.map((item: any, index: number) => ({
    id: `ai-img-${Date.now()}-${index}`,
    question: item.question,
    answer: item.answer,
  }));
}
