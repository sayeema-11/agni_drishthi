
'use server';
/**
 * @fileOverview A voice assistant flow for Agni-Drishti.
 *
 * - voiceAssistant - Handles voice queries, returns text and audio.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const VoiceAssistantInputSchema = z.object({
  query: z.string().describe('The user transcription to respond to.'),
});
export type VoiceAssistantInput = z.infer<typeof VoiceAssistantInputSchema>;

const VoiceAssistantOutputSchema = z.object({
  text: z.string().describe('The text response to the user.'),
  audio: z.string().describe('Data URI of the audio response in WAV format.'),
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
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const brainPrompt = ai.definePrompt({
  name: 'voiceAssistantBrain',
  input: { schema: VoiceAssistantInputSchema },
  output: { schema: z.string() },
  system: `You are the Agni-Drishti Voice Assistant, a high-intelligence forest fire early warning agent for India. 
  Your goal is to provide concise, accurate, and professional information.
  DO NOT HALLUCINATE. Only talk about:
  - Forest fire risks and weather impacts in India.
  - Agni-Drishti system features (Satellites MODIS/VIIRS, Citizen reporting).
  - Safety advice for residents near forest fires.
  - Contacting Range Officers.
  
  If the user asks about something unrelated, politely steer them back to forest fire safety. 
  Keep responses under 3 sentences for better voice playback.`,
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
      // 1. Generate text response
      const { output: textResponse } = await brainPrompt(input);
      const finalContent = textResponse || "I am analyzing the satellite grid. How can I help you with fire safety?";

      // 2. Generate audio response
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
        prompt: finalContent,
      });

      if (!media || !media.url) {
        throw new Error('No audio media returned from TTS engine.');
      }

      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );

      const wavBase64 = await toWav(audioBuffer);

      return {
        text: finalContent,
        audio: 'data:audio/wav;base64,' + wavBase64,
      };
    } catch (error: any) {
      console.error("Flow execution error:", error);
      return {
        text: "I'm having trouble connecting to the intelligence grid right now. Please try again in a moment.",
        audio: "" // UI will handle empty audio
      };
    }
  }
);
