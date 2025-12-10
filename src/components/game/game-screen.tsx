'use client';

import { GameBoard } from './game-board';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Coordinates, Direction, PowerUp } from '@/lib/types';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, GlassWater, Leaf, Pause, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useWindowSize } from 'react-use';
import React from 'react';
import { GRID_SIZE } from '@/lib/constants';
import { cn } from '@/lib/utils';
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
  onDirectionChange: (direction: Direction) => void;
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

const TouchControls = ({ onDirectionChange }: { onDirectionChange: (direction: Direction) => void }) => {
    return (
        <div className="grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48 mx-auto">
            <div className="col-start-2 row-start-1 flex justify-center items-center">
                <Button size="icon" className="w-14 h-14" onMouseDown={() => onDirectionChange('UP')}><ArrowUp /></Button>
            </div>
            <div className="col-start-1 row-start-2 flex justify-center items-center">
                <Button size="icon" className="w-14 h-14" onMouseDown={() => onDirectionChange('LEFT')}><ArrowLeft /></Button>
            </div>
            <div className="col-start-3 row-start-2 flex justify-center items-center">
                <Button size="icon" className="w-14 h-14" onMouseDown={() => onDirectionChange('RIGHT')}><ArrowRight /></Button>
            </div>
            <div className="col-start-2 row-start-3 flex justify-center items-center">
                <Button size="icon" className="w-14 h-14" onMouseDown={() => onDirectionChange('DOWN')}><ArrowDown /></Button>
            </div>
        </div>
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
  onDirectionChange,
  flash,
}: GameScreenProps) {
  const progress = (currentWord.length / targetWord.length) * 100;
  const { width, height } = useWindowSize();
  const isMobile = useIsMobile();
  
  const getBoardSize = () => {
    if (typeof window === 'undefined') return 480; // Default for SSR
    if (isMobile) {
      // Use about 60% of width for the board on mobile
      return Math.floor((width * 0.55) / GRID_SIZE) * GRID_SIZE;
    }
    // For larger screens, base it on height
    const availableHeight = height * 0.7;
    return Math.min(600, Math.floor(availableHeight / GRID_SIZE) * GRID_SIZE);
  };
  
  const boardSize = getBoardSize();

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-2 animate-fade-in w-full">
      <div className="flex flex-col lg:flex-row items-start justify-center gap-4 w-full">
        {/* Game Board Side */}
        <div className="relative mx-auto lg:mx-0">
          <GameBoard
            snake={snake}
            food={food}
            wrongLetters={wrongLetters}
            obstacles={obstacles}
            powerUps={powerUps}
            isImmune={activePowerUps.ouzo > 0}
            flash={flash}
            boardSize={boardSize}
          />
          {isPaused && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
              <Pause className="h-16 w-16 text-white" />
              <span className="text-white text-2xl font-headline mt-2">Paused</span>
              <Button variant="outline" size="sm" className="mt-4 bg-transparent text-white" onClick={onTogglePause}>
                <Play className="mr-2 h-4 w-4" /> Resume
              </Button>
            </div>
          )}
        </div>

        {/* Info Cards Side */}
        <div className="flex flex-col gap-4 w-full lg:w-80 flex-shrink-0">
          <Card>
            <CardHeader className="py-2">
              <CardTitle className="font-headline text-accent text-lg">Score</CardTitle>
            </CardHeader>
            <CardContent className="py-2">
              <p className="text-4xl font-mono font-bold text-center text-foreground">{score}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-2">
              <CardTitle className="font-headline text-accent text-lg">Target</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 py-2">
              <p className="text-3xl font-headline tracking-widest text-center text-primary">{targetWord}</p>
              <Progress value={progress} />
              <div className="mt-1 h-8 border-2 border-dashed border-border rounded-lg flex items-center justify-center bg-background/50">
                <p className="text-xl font-headline tracking-widest text-center text-muted-foreground">{currentWord || '...'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="py-2">
              <CardTitle className="font-headline text-accent text-lg">Power-ups</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center gap-2 min-h-[38px] py-2">
              <PowerUpIndicator icon={GlassWater} timeLeft={activePowerUps.ouzo} variant="default" name="Immunity" />
              <PowerUpIndicator icon={Leaf} timeLeft={activePowerUps.olive} variant="secondary" name="Slowdown" />
              {activePowerUps.ouzo <= 0 && activePowerUps.olive <= 0 && (
                <p className="text-muted-foreground text-sm">None active</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Controls below */}
      {isMobile && (
        <div className="mt-4">
          <TouchControls onDirectionChange={onDirectionChange} />
        </div>
      )}
    </div>
  );
}
