'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { GRID_SIZE } from '@/lib/constants';
import type { Coordinates, PowerUp } from '@/lib/types';
import { GlassWater, Leaf, ScrollText } from 'lucide-react';

interface GameBoardProps {
  snake: Coordinates[];
  food: { letter: string; position: Coordinates } | null;
  wrongLetters: { letter: string; position: Coordinates }[];
  obstacles: Coordinates[];
  powerUps: PowerUp[];
  isImmune: boolean;
  flash: 'success' | 'danger' | null;
  boardSize: number;
  onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchMove: (e: React.TouchEvent<HTMLDivElement>) => void;
}

const PowerUpIcon = ({ type }: { type: PowerUp['type'] }) => {
  const iconProps = { className: 'w-4 h-4 text-background' };
  if (type === 'ouzo') return <GlassWater {...iconProps} />;
  if (type === 'olive') return <Leaf {...iconProps} />;
  if (type === 'scroll') return <ScrollText {...iconProps} />;
  return null;
};

export function GameBoard({ snake, food, wrongLetters, obstacles, powerUps, isImmune, flash, boardSize, onTouchStart, onTouchMove }: GameBoardProps) {
  const cellSize = boardSize / GRID_SIZE;
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const boardElement = boardRef.current;
    if (!boardElement) return;

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };
    
    // Add event listener with passive: false to allow preventDefault
    boardElement.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      boardElement.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return (
    <div
      ref={boardRef}
      className="relative bg-background border-2 border-primary/20 rounded-lg shadow-inner overflow-hidden"
      style={{ width: boardSize, height: boardSize }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
    >
      {/* Flash Effect */}
      {flash && (
        <div
          className={cn(
            'absolute inset-0 z-20 animate-fade-out',
            flash === 'success' && 'bg-green-500/50',
            flash === 'danger' && 'bg-destructive/50'
          )}
        />
      )}

      {/* Snake */}
      {snake.map((segment, index) => (
        <div
          key={index}
          className={cn(
            'absolute bg-white rounded-sm transition-colors duration-500',
            isImmune && index === 0 && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
            index === 0 ? 'z-10' : 'opacity-90'
          )}
          style={{
            width: cellSize - 2,
            height: cellSize - 2,
            margin: 1,
            left: segment.x * cellSize,
            top: segment.y * cellSize,
          }}
        />
      ))}

      {/* Food */}
      {food && (
        <div
          className="absolute flex items-center justify-center font-headline font-bold text-primary-foreground bg-primary rounded-full shadow-lg"
          style={{
            width: cellSize,
            height: cellSize,
            fontSize: `${cellSize * 0.75}px`,
            left: food.position.x * cellSize,
            top: food.position.y * cellSize,
          }}
        >
          {food.letter}
        </div>
      )}

      {/* Wrong Letters */}
      {wrongLetters.map((wrongLetter, index) => (
        <div
          key={index}
          className="absolute flex items-center justify-center font-headline font-bold text-primary-foreground bg-primary rounded-full shadow-lg"
          style={{
            width: cellSize,
            height: cellSize,
            fontSize: `${cellSize * 0.75}px`,
            left: wrongLetter.position.x * cellSize,
            top: wrongLetter.position.y * cellSize,
          }}
        >
          {wrongLetter.letter}
        </div>
      ))}

      {/* Obstacles */}
      {obstacles.map((obstacle, index) => (
        <div
          key={index}
          className="absolute flex items-center justify-center text-destructive"
          style={{
            width: cellSize,
            height: cellSize,
            left: obstacle.x * cellSize,
            top: obstacle.y * cellSize,
          }}
        >
          <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
      ))}

      {/* Power-ups */}
      {powerUps.map((powerUp, index) => (
        <div
          key={index}
          className="absolute flex items-center justify-center bg-primary rounded-full animate-pulse shadow-lg"
          style={{
            width: cellSize,
            height: cellSize,
            left: powerUp.position.x * cellSize,
            top: powerUp.position.y * cellSize,
          }}
        >
          <PowerUpIcon type={powerUp.type} />
        </div>
      ))}
    </div>
  );
}
