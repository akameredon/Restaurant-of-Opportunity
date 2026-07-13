import { z } from 'zod';

export const PROMPT_VERSION = 'transcribe-and-tag@v1';

export function buildTranscribeTagPrompt(input: { existingCategories: string[] }) {
  return {
    system: `Transcribe this voice note and extract 2-4 tags describing what the speaker needs or is skilled at.
Prefer tags from this list: ${input.existingCategories.join(', ')}.
If nothing fits well, you may propose at most 1 new tag alongside the closest existing ones.
If the audio is silent, unintelligible, or unrelated to work/opportunities, return tags: [] and confidence: "low".
Respond with valid JSON only, matching the schema. No text outside the JSON object.`,
    schema: z.object({
      transcript: z.string(),
      tags: z.array(z.string()).max(4),
      confidence: z.enum(['high', 'low']),
    }),
  };
}
