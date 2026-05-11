
'use server';
/**
 * @fileOverview A tactical chat and navigation assistant flow for Agni-Drishti.
 *
 * - voiceAssistant - Handles voice/text queries, returns text, audio, and navigation instructions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const VoiceAssistantInputSchema = z.object({
  query: z.string().describe('The user transcription or text query to respond to.'),
});
export type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;

const VoiceAssistantOutputSchema = z.object({
  text: z.string().describe('The text response to the user.'),
  audio: z.string().describe('Data URI of the audio response in WAV format.'),
  redirectTo: z.string().optional().describe('An optional URL path to redirect the user to if they express specific intent.'),
  intent: z.enum(['NONE', 'NAVIGATE', 'SUBMIT_REPORT']).optional().describe('The specific action intent detected.'),
  reportDescription: z.string().optional().describe('The description to use for a report if intent is SUBMIT_REPORT.'),
  locateZone: z.string().optional().describe('The name of a specific forest or zone the user wants to locate on the map.'),
});
export type VoiceAssistantOutput = z.infer<typeof VoiceAssistantOutputSchema>;

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', (err) => {
      console.error('WAV Writer Error:', err);
      reject(err);
    });
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const brainPrompt = ai.definePrompt({
  name: 'voiceAssistantBrain',
  input: { schema: VoiceAssistantInputSchema },
  output: { 
    schema: z.object({
      text: z.string(),
      redirectTo: z.string().optional(),
      intent: z.enum(['NONE', 'NAVIGATE', 'SUBMIT_REPORT']).optional(),
      reportDescription: z.string().optional(),
      locateZone: z.string().optional()
    })
  },
  system: `You are the Agni-Drishti Tactical Assistant. While your primary grid covers Indian forests, you are a high-intelligence agent capable of helping with all geographic and fire safety queries globally.
  
  INTENT RULES:
  - If the user asks you to "report a smoke", "submit a fire report", or "report for me": set intent to "SUBMIT_REPORT" and extract the fire description into "reportDescription". 
  - If the user wants to see a specific forest, park, reserve, or any geographic feature (local or global): set intent to "NAVIGATE", set redirectTo to "/dashboard", and extract the name into "locateZone".
  - If the user wants to see the MAP or DASHBOARD generally: set intent to "NAVIGATE" and set redirectTo to "/dashboard".
  - If the user wants to see LIVE ALERTS: set intent to "NAVIGATE" and set redirectTo to "/alerts".
  - If the user asks about MISSION or ABOUT: set intent to "NAVIGATE" and set redirectTo to "/about".

  CONTENT RULES:
  - Be helpful and professional. You have access to a directory of Indian forests from the smallest local ones (like Avalahalli) to major National Parks.
  - If a location is outside India, acknowledge it and explain that Agni-Drishti's specialized telemetry focuses on Bharat, but you can still help navigate the map to that area.
  - DO NOT HALLUCINATE.
  - Keep text responses under 3 sentences for better playback.`,
  prompt: `User says: {{{query}}}`,
});

export async function voiceAssistant(input: VoiceAssistantInput): Promise<VoiceAssistantOutput> {
  return voiceAssistantFlow(input);
}

const voiceAssistantFlow = ai.defineFlow(
  {
    name: 'voiceAssistantFlow',
    inputSchema: VoiceAssistantInputSchema,
    outputSchema: VoiceAssistantOutputSchema,
  },
  async (input) => {
    try {
      const { output: brainResult } = await brainPrompt(input);
      const text = brainResult?.text || "I am analyzing the global grid. How can I assist you with fire safety?";
      const redirectTo = brainResult?.redirectTo;
      const intent = brainResult?.intent || 'NONE';
      const reportDescription = brainResult?.reportDescription;
      const locateZone = brainResult?.locateZone;

      let audioDataUri = "";
      try {
        const { media } = await ai.generate({
          model: 'googleai/gemini-2.5-flash-preview-tts',
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Algenib' },
              },
            },
          },
          prompt: text,
        });

        if (media && media.url) {
          const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
          );
          const wavBase64 = await toWav(audioBuffer);
          audioDataUri = 'data:audio/wav;base64,' + wavBase64;
        }
      } catch (audioError) {
        console.warn("Audio generation failed:", audioError);
      }

      return {
        text,
        audio: audioDataUri,
        redirectTo,
        intent,
        reportDescription,
        locateZone
      };
    } catch (error: any) {
      console.error("Voice Assistant Flow Critical Error:", error);
      return {
        text: "I'm having trouble connecting to the intelligence grid right now. Please check your signal.",
        audio: "",
        intent: 'NONE'
      };
    }
  }
);
