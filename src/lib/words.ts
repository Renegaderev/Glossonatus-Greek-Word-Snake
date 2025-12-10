// All words are in uppercase to match the letter frequency map.
export const GREEK_WORDS: { EASY: string[], NORMAL: string[], HARD: string[] } = {
  EASY: [
    "ΝΕΡΟ", // WATER
    "ΗΛΙΟΣ", // SUN
    "ΓΑΤΑ", // CAT
    "ΣΠΙΤΙ", // HOUSE
    "ΦΩΣ",   // LIGHT
  ],
  NORMAL: [
    "ΜΟΥΣΙΚΗ", // MUSIC
    "ΠΑΡΑΛΙΑ", // BEACH
    "ΒΙΒΛΙΟ", // BOOK
    "ΑΓΑΠΗ", // LOVE
    "ΘΑΛΑΣΣΑ", // SEA
  ],
  HARD: [
    "ΦΙΛΟΣΟΦΙΑ", // PHILOSOPHY
    "ΔΗΜΟΚΡΑΤΙΑ", // DEMOCRACY
    "ΠΟΛΙΤΙΣΜΟΣ", // CULTURE
    "ΕΥΔΑΙΜΟΝΙΑ", // EUDAIMONIA
    "ΣΥΝΕΙΔΗΣΗ", // CONSCIOUSNESS
  ],
};

// Based on a quick search for Greek letter frequency (percentage)
export const GREEK_LETTER_FREQUENCIES: Record<string, number> = {
  'Α': 12.2, 'Β': 0.9, 'Γ': 2.0, 'Δ': 1.5, 'Ε': 8.5, 'Ζ': 0.7,
  'Η': 2.5, 'Θ': 0.9, 'Ι': 8.0, 'Κ': 4.5, 'Λ': 3.5, 'Μ': 4.0,
  'Ν': 6.5, 'Ξ': 0.1, 'Ο': 9.5, 'Π': 5.5, 'Ρ': 5.0, 'Σ': 7.0,
  'Τ': 9.0, 'Υ': 4.5, 'Φ': 0.9, 'Χ': 1.2, 'Ψ': 0.2, 'Ω': 1.0
};

export const ALL_GREEK_LETTERS = Object.keys(GREEK_LETTER_FREQUENCIES);
