import { GoogleGenAI } from "@google/genai";
import { Song } from '../types';

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }
  return genAI;
};

export const generatePlaylistDescription = async (mood: string): Promise<string> => {
  try {
    const ai = getGenAI();
    const model = 'gemini-2.5-flash';
    const prompt = `You are a cool music DJ. Generate a short, catchy, 1-sentence playlist description for a user feeling: "${mood}". Do not use quotes.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Music for the soul.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "A curated selection of tracks.";
  }
};

export const chatWithAIDJ = async (message: string, currentSong?: Song | null): Promise<string> => {
  try {
    const ai = getGenAI();
    const model = 'gemini-2.5-flash';
    
    let context = "You are 'Gemini Vibe', a helpful and knowledgeable AI Music Assistant. Keep answers brief and fun.";
    if (currentSong) {
      context += ` The user is currently listening to "${currentSong.title}" by ${currentSong.artist} (${currentSong.genre}).`;
    }

    const prompt = `${context}\nUser says: ${message}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    
    return response.text || "I'm vibing to the music right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to the musical ether right now.";
  }
};
