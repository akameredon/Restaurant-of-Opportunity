import { GoogleGenAI } from '@google/genai';
import { buildTranscribeTagPrompt, PROMPT_VERSION } from './prompts/transcribe-and-tag.js';

// Initialize the Google Gen AI SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TranscribeTagContract {
  audioBuffer: Buffer;
  mimeType: string;
  existingCategories: string[];
  maxTokens: number;
  timeoutMs: number;
}

export type TranscribeTagResult = {
  transcript: string;
  tags: string[];
  confidence: 'high' | 'low';
}

export type AIError =
  | { type: 'rate_limited'; retryAfterMs: number }
  | { type: 'model_unavailable'; fallback?: string }
  | { type: 'timeout'; elapsedMs: number }
  | { type: 'parse_failed'; raw: string }
  | { type: 'unknown_error'; message: string };

function safeJsonParse(text: string) {
  try {
    // Attempt to strip out any markdown code blocks
    let cleaned = text.trim();
    if (cleaned.startsWith('\`\`\`json')) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith('\`\`\`')) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith('\`\`\`')) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    return JSON.parse(cleaned.trim());
  } catch (e) {
    return null;
  }
}

export async function callTranscribeTag(
  contract: TranscribeTagContract
): Promise<{ ok?: TranscribeTagResult; error?: AIError }> {
  
  const startedAt = Date.now();
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<{ error: AIError }>((resolve) => {
    timeoutId = setTimeout(() => {
      resolve({ error: { type: 'timeout', elapsedMs: Date.now() - startedAt } });
    }, contract.timeoutMs);
  });

  const apiCallPromise = async (): Promise<{ ok?: TranscribeTagResult; error?: AIError }> => {
    try {
      const prompt = buildTranscribeTagPrompt({ existingCategories: contract.existingCategories });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          prompt.system,
          {
            inlineData: {
              data: contract.audioBuffer.toString('base64'),
              mimeType: contract.mimeType
            }
          }
        ],
        config: {
          responseMimeType: 'application/json',
          maxOutputTokens: contract.maxTokens,
        }
      });

      const responseText = response.text;
      if (!responseText) {
          return { error: { type: 'parse_failed', raw: 'empty response' } };
      }
      
      const parsed = safeJsonParse(responseText);
      const validated = prompt.schema.safeParse(parsed);
      
      if (!validated.success) {
        return { error: { type: 'parse_failed', raw: responseText } };
      }
      
      return { ok: validated.data };
    } catch (err: any) {
      if (err.status === 429) {
        return { error: { type: 'rate_limited', retryAfterMs: 5000 } };
      }
      return { error: { type: 'unknown_error', message: err.message || 'Unknown error' } };
    }
  };

  const result = await Promise.race([apiCallPromise(), timeoutPromise]);
  clearTimeout(timeoutId!);
  return result;
}
