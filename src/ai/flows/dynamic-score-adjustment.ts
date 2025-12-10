'use server';

/**
 * @fileOverview Dynamically adjusts score based on difficulty, word length, and letter rarity.
 *
 * - adjustScore - Adjusts the score based on game parameters.
 * - AdjustScoreInput - The input type for the adjustScore function.
 * - AdjustScoreOutput - The return type for the adjustScore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustScoreInputSchema = z.object({
  difficulty: z
    .enum(['EASY', 'NORMAL', 'HARD'])
    .describe('The difficulty level of the game.'),
  wordLength: z.number().describe('The length of the word completed.'),
  letterFrequencies: z
    .record(z.number())
    .describe(
      'A map of letters used in the word and their frequencies in the Greek language.'
    ),
});
export type AdjustScoreInput = z.infer<typeof AdjustScoreInputSchema>;

const AdjustScoreOutputSchema = z.object({
  adjustedScore: z
    .number()
    .describe('The dynamically adjusted score for the word.'),
  rarityFeedback: z
    .string()
    .describe(
      'Feedback on the rarity of the letters used and their impact on the score.'
    ),
});
export type AdjustScoreOutput = z.infer<typeof AdjustScoreOutputSchema>;

export async function adjustScore(input: AdjustScoreInput): Promise<AdjustScoreOutput> {
  return adjustScoreFlow(input);
}

const adjustScorePrompt = ai.definePrompt({
  name: 'adjustScorePrompt',
  input: {schema: AdjustScoreInputSchema},
  output: {schema: AdjustScoreOutputSchema},
  prompt: `You are a game scoring expert. Given the difficulty level, word length, and letter frequencies, calculate an adjusted score and provide rarity feedback.

Difficulty: {{{difficulty}}}
Word Length: {{{wordLength}}}
Letter Frequencies: {{{letterFrequencies}}}

Consider these factors when adjusting the score and providing feedback:
- Higher difficulty should result in a higher score multiplier.
- Longer words should generally yield higher scores.
- Rarer letters should significantly increase the score. Provide engaging feedback on letter rarity.
`,
});

const adjustScoreFlow = ai.defineFlow(
  {
    name: 'adjustScoreFlow',
    inputSchema: AdjustScoreInputSchema,
    outputSchema: AdjustScoreOutputSchema,
  },
  async input => {
    const {output} = await adjustScorePrompt(input);
    return output!;
  }
);
