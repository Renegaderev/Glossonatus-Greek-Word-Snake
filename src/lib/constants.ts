import type { Coordinates, Direction, Difficulty } from "./types";

export const GRID_SIZE = 20;
// export const CELL_SIZE = 24; // in pixels

export const GAME_SPEEDS: { [key in Difficulty]: number } = {
  EASY: 200,
  NORMAL: 150,
  HARD: 100,
};

export const INITIAL_SNAKE_POSITION: Coordinates[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

export const INITIAL_DIRECTION: Direction = 'RIGHT';

export const POINTS_PER_LETTER = 10;
