import OpenAI from "openai";
import { GoogleGenAI } from '@google/genai';
import { promptGenerateQuizAndFlashcard } from "./aiPrompt.js";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateText = async (prompt) => {
  if (!prompt || typeof prompt !== "string") {
    throw new Error("Prompt must be a non-empty string");
  }

  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
  });

  return response.output_text;
}

const ai = new GoogleGenAI({});

export async function generateTextGemini(propmt) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: propmt,
  });
  return response.text;
}

export async function generateQuizAndFlashcard(content) {
  const prompt = promptGenerateQuizAndFlashcard(content);
  const response = await generateTextGemini(prompt);
//   const response = `
//   {
// "flashcards": [
// {
// "id": "fc1",
// "question": "Apa isi lengkap dari teks dalam materi tersebut?",
// "answer": "Hello World"
// },
// {
// "id": "fc2",
// "question": "Apa kata pertama yang muncul pada materi?",
// "answer": "Hello"
// },
// {
// "id": "fc3",
// "question": "Apa kata kedua yang muncul pada materi?",
// "answer": "World"
// },
// {
// "id": "fc4",
// "question": "Berapa jumlah total kata yang menyusun materi tersebut?",
// "answer": "2 kata"
// },
// {
// "id": "fc5",
// "question": "Kata apa yang terletak tepat setelah kata 'Hello'?",
// "answer": "World"
// }
// ],
// "quiz": [
// {
// "id": "q1",
// "question": "Berdasarkan materi, frase manakah yang benar?",
// "options": [
// "World Hello",
// "Hello Hello",
// "Hello World",
// "World World"
// ],
// "answerIndex": 2
// },
// {
// "id": "q2",
// "question": "Apakah kata pertama yang terdapat di dalam sumber materi?",
// "options": [
// "World",
// "Hello",
// "Hello World",
// "Dunia"
// ],
// "answerIndex": 1
// },
// {
// "id": "q3",
// "question": "Kata apakah yang menjadi kata terakhir dalam materi tersebut?",
// "options": [
// "Hello",
// "World",
// "World Hello",
// "Materi"
// ],
// "answerIndex": 1
// },
// {
// "id": "q4",
// "question": "Berapakah jumlah kata yang dapat diidentifikasi dari materi?",
// "options": [
// "1",
// "2",
// "3",
// "4"
// ],
// "answerIndex": 1
// },
// {
// "id": "q5",
// "question": "Urutan kata yang benar sesuai materi adalah:",
// "options": [
// "World diikuti Hello",
// "Hanya kata Hello",
// "Hanya kata World",
// "Hello diikuti World"
// ],
// "answerIndex": 3
// }
// ]
// }
//   `
  try {
    console.log("Response", response);
    return JSON.parse(response);
  } catch (error) {
    throw new Error("Cannot convert serialise json");
  }
}