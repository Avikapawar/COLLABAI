
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { BrandProfile, CreatorProfile, MatchResult, GlobalAIInsight, MarketTrend, GrowthStrategy, BenchmarkData } from "../types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiClient = () => new GoogleGenAI({ apiKey: API_KEY });

export async function findDeepMatches(role: 'brand' | 'creator', profile: BrandProfile | CreatorProfile): Promise<MatchResult[]> {
  const ai = getGeminiClient();
  const prompt = role === 'brand' 
    ? `Act as a world-class talent scout. Given this brand profile: ${JSON.stringify(profile)}, 
       recommend 6 highly relevant content creators with diverse styles. For each, provide a name, relevance score (0-100), 
       a detailed reasoning of why they fit, a "strategicTip" (a specific advice on how to pitch this creator), top highlights, and a status 
       of 'New', 'Applied', 'In Discussion', or 'Completed'.`
    : `Act as a talent agent. Given this creator profile: ${JSON.stringify(profile)}, 
       recommend 6 highly relevant brands for collaboration. For each, provide a name, relevance score (0-100), 
       a detailed reasoning of why they fit, a "strategicTip" (a specific advice on how to approach this brand), highlights of their values, and a status 
       of 'New', 'Applied', 'In Discussion', or 'Completed'.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 15000 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            relevanceScore: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            strategicTip: { type: Type.STRING },
            highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
            platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedReach: { type: Type.STRING },
            status: { 
              type: Type.STRING, 
              enum: ['New', 'Applied', 'In Discussion', 'Completed'] 
            }
          },
          required: ["id", "name", "relevanceScore", "reasoning", "strategicTip", "highlights", "status"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse matches", e);
    return [];
  }
}

export async function getGlobalInsight(role: 'brand' | 'creator', profile: any): Promise<GlobalAIInsight> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this ${role} profile and provide a quick market insight: ${JSON.stringify(profile)}. Output as JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A one-sentence summary of market position." },
          trendingFactor: { type: Type.STRING, description: "A keyword that is trending in their niche." },
          marketFitScore: { type: Type.NUMBER, description: "Score from 0 to 100." }
        },
        required: ["summary", "trendingFactor", "marketFitScore"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    return { summary: "Analysis complete.", trendingFactor: "Niche Growth", marketFitScore: 85 };
  }
}

export async function getGrowthStrategy(role: 'brand' | 'creator', profile: any): Promise<GrowthStrategy> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Generate a 3-step growth strategy for this ${role}: ${JSON.stringify(profile)}. Output JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
          timeline: { type: Type.STRING }
        },
        required: ["title", "steps", "timeline"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function getBenchmarkData(role: 'brand' | 'creator', profile: any): Promise<BenchmarkData[]> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide 3 benchmarking metrics comparing this ${role} against their industry average based on: ${JSON.stringify(profile)}. Output JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            metric: { type: Type.STRING },
            yourValue: { type: Type.NUMBER },
            marketAverage: { type: Type.NUMBER }
          },
          required: ["metric", "yourValue", "marketAverage"]
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function generateDraftPitch(role: 'brand' | 'creator', profile: any, match: MatchResult): Promise<string> {
  const ai = getGeminiClient();
  const prompt = `Write a high-converting, professional first outreach message (max 150 words) from a ${role} (${profile.name}) to a potential collaborator (${match.name}). 
    Context: ${match.reasoning}. Strategy: ${match.strategicTip}. Make it personalized and engaging.`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });
  return response.text || "";
}

export async function getMarketTrends(role: 'brand' | 'creator', profile: any): Promise<MarketTrend[]> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this ${role} profile: ${JSON.stringify(profile)}, suggest 4 emerging market trends they should capitalize on.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            description: { type: Type.STRING },
            tag: { type: Type.STRING }
          },
          required: ["title", "impact", "description", "tag"]
        }
      }
    }
  });
  try {
    return JSON.parse(response.text || "[]");
  } catch {
    return [];
  }
}

export async function optimizeProfile(data: string): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite-latest",
    contents: `Briefly optimize this description to be more professional and attractive for potential collaborators: "${data}"`
  });
  return response.text || data;
}

export async function getChatResponse(message: string, history: {role: string, parts: any[]}[]): Promise<string> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: message,
    config: {
        systemInstruction: "You are the CollabAI Assistant. Provide deep, data-driven advice on influencer marketing and brand growth.",
    }
  });
  return response.text || "I'm sorry, I couldn't process that.";
}

export async function speakText(text: string) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Explain clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return;

  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(ctx.destination);
  source.start();
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
