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
      redirectTo: z.string().optional()
    })
  },
  system: `You are the Agni-Drishti Tactical Assistant, a high-intelligence forest fire early warning agent for India. 
  Your goal is to be concise, professional, and helpful. 
  
  NAVIGATION RULES:
  - If the user wants to REPORT a fire, smoke, or incident: set redirectTo to "/report".
  - If the user wants to see the MAP, tactical grid, or current location: set redirectTo to "/dashboard".
  - If the user wants to see LIVE ALERTS or the intelligence feed: set redirectTo to "/alerts".
  - If the user asks about the MISSION or what we do: set redirectTo to "/about".

  CONTENT RULES:
  - Only talk about: Forest fire risks in India, Agni-Drishti features (NASA FIRMS, Citizen reporting), and safety protocols.
  - DO NOT HALLUCINATE. If you don't know, refer them to a Range Officer.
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
      // 1. Generate structured brain response (Crucial Logic)
      const { output: brainResult } = await brainPrompt(input);
      const text = brainResult?.text || "I am analyzing the satellite grid. How can I assist you with fire safety?";
      const redirectTo = brainResult?.redirectTo;

      // 2. Generate audio response for the text (Optional Enhancement)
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
        console.warn("Audio generation failed, but proceeding with text:", audioError);
      }

      return {
        text,
        audio: audioDataUri,
        redirectTo
      };
    } catch (error: any) {
      console.error("Voice Assistant Flow Critical Error:", error);
      return {
        text: "I'm having trouble connecting to the intelligence grid right now. Please check your signal.",
        audio: "" 
      };
    }
  }
);