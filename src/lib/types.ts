export type Coordinates = {
  x: number;
  y: number;
};

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export type PowerUpType = 'ouzo' | 'olive' | 'scroll';

export type PowerUp = {
  type: PowerUpType;
  position: Coordinates;
};

export type GameState = 'PRE_GAME' | 'RUNNING' | 'PAUSED' | 'GAME_OVER' | 'ALL_WORDS_COMPLETED';
