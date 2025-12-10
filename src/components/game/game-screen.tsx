'use client';

import { GameBoard } from './game-board';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Coordinates, PowerUp } from '@/lib/types';
import { GlassWater, Leaf, Pause, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useWindowSize } from 'react-use';
import React from 'react';
import { GRID_SIZE } from '@/lib/constants';
import { useIsMobile } from '@/hooks/use-mobile';

interface GameScreenProps {
  score: number;
  targetWord: string;
  currentWord: string;
  snake: Coordinates[];
  food: { letter: string; position: Coordinates } | null;
  wrongLetters: { letter: string; position: Coordinates }[];
  obstacles: Coordinates[];
  powerUps: PowerUp[];
  activePowerUps: {
    ouzo: number;
    olive: number;
  };
  isPaused: boolean;
  onTogglePause: () => void;
  onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchMove: (e: React.TouchEvent<HTMLDivElement>) => void;
  flash: 'success' | 'danger' | null;
}

const PowerUpIndicator = ({ icon: Icon, timeLeft, variant, name }: any) => {
  if (timeLeft <= 0) return null;
  return (
    <Badge variant={variant} className="flex items-center gap-2 text-md py-1 px-3">
      <Icon className="h-4 w-4" />
      <span className="font-mono">{Math.ceil(timeLeft / 1000)}s</span>
    </Badge>
  );
};

export function GameScreen({
  score,
  targetWord,
  currentWord,
  snake,
  food,
  wrongLetters,
  obstacles,
  powerUps,
  activePowerUps,
  isPaused,
  onTogglePause,
  onTouchStart,
  onTouchMove,
  flash,
}: GameScreenProps) {
  const progress = (currentWord.length / targetWord.length) * 100;
  const { width, height } = useWindowSize();
  const isMobile = useIsMobile();
  
  const getBoardSize = () => {
    if (typeof window === 'undefined') return 480; // Default for SSR
    const smallerDim = Math.min(width, height);
    if (isMobile) {
      // Allocate space for info cards and controls
      const availableHeight = smallerDim * 0.9;
      return Math.floor(availableHeight / GRID_SIZE) * GRID_SIZE;
    }
    const availableHeight = height * 0.8; // A bit more space for desktop
    return Math.min(600, Math.floor(availableHeight / GRID_SIZE) * GRID_SIZE);
  };
  
  const boardSize = getBoardSize();

  const infoCards = (
    <div className="flex flex-col gap-4 w-full">
      <Card>
        <CardHeader className="p-2">
          <CardTitle className="font-headline text-accent text-md">Score</CardTitle>
        </CardHeader>
        <CardContent className="p-2">
          <p className="text-2xl font-mono font-bold text-center text-foreground">{score}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-2">
          <CardTitle className="font-headline text-accent text-md">Target</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 p-2">
          <p className="text-xl font-headline tracking-widest text-center text-primary">{targetWord}</p>
          <Progress value={progress} />
          <div className="mt-1 h-7 border-2 border-dashed border-border rounded-lg flex items-center justify-center bg-background/50">
            <p className="text-lg font-headline tracking-widest text-center text-muted-foreground">{currentWord || '...'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-2">
          <CardTitle className="font-headline text-accent text-md">Power-ups</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center gap-2 min-h-[38px] p-2">
          <PowerUpIndicator icon={GlassWater} timeLeft={activePowerUps.ouzo} variant="default" name="Immunity" />
          <PowerUpIndicator icon={Leaf} timeLeft={activePowerUps.olive} variant="secondary" name="Slowdown" />
          {activePowerUps.ouzo <= 0 && activePowerUps.olive <= 0 && (
            <p className="text-muted-foreground text-sm">None active</p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-4 animate-fade-in w-full">
       <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-4 w-full max-w-5xl">
        {isMobile && (
          <div className="w-full flex justify-between items-center px-4">
             <div className="w-3/4">
              <p className="font-headline text-2xl text-primary">Greek Word Snake</p>
            </div>
            <Button onClick={onTogglePause} size="icon" variant="outline">
              {isPaused ? <Play /> : <Pause />}
            </Button>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-4 w-full">
            <div className="relative flex justify-center">
                <GameBoard
                    snake={snake}
                    food={food}
                    wrongLetters={wrongLetters}
                    obstacles={obstacles}
                    powerUps={powerUps}
                    isImmune={activePowerUps.ouzo > 0}
                    flash={flash}
                    boardSize={boardSize}
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                />
                {isPaused && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm z-30">
                    <Pause className="h-16 w-16 text-white" />
                    <span className="text-white text-2xl font-headline mt-2">Paused</span>
                    <Button variant="outline" size="sm" className="mt-4 bg-transparent text-white" onClick={onTogglePause}>
                        <Play className="mr-2 h-4 w-4" /> Resume
                    </Button>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-4">
              {infoCards}
            </div>
        </div>
      </div>
    </div>
  );
}
