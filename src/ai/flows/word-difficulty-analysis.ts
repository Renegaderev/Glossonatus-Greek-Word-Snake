'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing and classifying the difficulty level of a given Greek word.
 *
 * The flow takes a Greek word as input and returns its difficulty level (easy, medium, hard) based on its length,
 * letter frequency, and complexity.
 *
 * - analyzeWordDifficulty - The function that triggers the word difficulty analysis flow.
 * - WordDifficultyAnalysisInput - The input type for the analyzeWordDifficulty function.
 * - WordDifficultyAnalysisOutput - The output type for the analyzeWordDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WordDifficultyAnalysisInputSchema = z.object({
  word: z.string().describe('The Greek word to analyze.'),
});
export type WordDifficultyAnalysisInput = z.infer<typeof WordDifficultyAnalysisInputSchema>;

const WordDifficultyAnalysisOutputSchema = z.object({
  difficultyLevel: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the word.'),
});
export type WordDifficultyAnalysisOutput = z.infer<typeof WordDifficultyAnalysisOutputSchema>;

export async function analyzeWordDifficulty(input: WordDifficultyAnalysisInput): Promise<WordDifficultyAnalysisOutput> {
  return wordDifficultyAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'wordDifficultyAnalysisPrompt',
  input: {schema: WordDifficultyAnalysisInputSchema},
  output: {schema: WordDifficultyAnalysisOutputSchema},
  prompt: `You are an expert in Greek linguistics and game design. Given a Greek word, your task is to classify its difficulty level for a word game.

  Consider the following factors:
  - Length: Longer words are generally more difficult.
  - Letter Frequency: Words with less common letters are more difficult.
  - Complexity: Words with unusual combinations of letters or complex morphology are more difficult.

  The word to analyze is: {{{word}}}

  Based on these factors, classify the word's difficulty level as "easy", "medium", or "hard". Think step by step, then set the difficultyLevel output field accordingly.
  Difficulty level: `,
});

const wordDifficultyAnalysisFlow = ai.defineFlow(
  {
    name: 'wordDifficultyAnalysisFlow',
    inputSchema: WordDifficultyAnalysisInputSchema,
    outputSchema: WordDifficultyAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
