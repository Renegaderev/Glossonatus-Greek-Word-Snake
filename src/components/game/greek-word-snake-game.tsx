'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInterval } from '@/hooks/use-interval';
import { useToast } from '@/hooks/use-toast';
import { StartScreen } from './start-screen';
import { GameScreen } from './game-screen';
import { GameOverDialog } from './game-over-dialog';
import { GREEK_LETTER_FREQUENCIES, GREEK_WORDS, ALL_GREEK_LETTERS } from '@/lib/words';
import { GAME_SPEEDS, GRID_SIZE, INITIAL_DIRECTION, INITIAL_SNAKE_POSITION } from '@/lib/constants';
import type { Coordinates, Difficulty, Direction, GameState, PowerUp, PowerUpType } from '@/lib/types';
import { adjustScore } from '@/ai/flows/dynamic-score-adjustment';
import { CongratulationsDialog } from './congratulations-dialog';

const POWERUP_DURATION = 5000; // 5 seconds in ms

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function GreekWordSnakeGame() {
  const [gameState, setGameState] = useState<GameState>('PRE_GAME');
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [snake, setSnake] = useState<Coordinates[]>(INITIAL_SNAKE_POSITION);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const directionRef = useRef(direction); // Ref to get latest direction in game loop
  const [food, setFood] = useState<{ letter: string; position: Coordinates } | null>(null);
  const [wrongLetters, setWrongLetters] = useState<{ letter: string; position: Coordinates }[]>([]);
  const [wordList, setWordList] = useState<string[]>([]);
  const [targetWord, setTargetWord] = useState('');
  const [targetWordIndex, setTargetWordIndex] = useState(0);
  const [currentWord, setCurrentWord] = useState('');
  const [score, setScore] = useState(0);
  const [obstacles, setObstacles] = useState<Coordinates[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [activePowerUps, setActivePowerUps] = useState({ ouzo: 0, olive: 0 });
  const [flash, setFlash] = useState<'success' | 'danger' | null>(null);
  const touchStartRef = useRef<{ x: number, y: number } | null>(null);


  const { toast } = useToast();

  const getRandomCoords = useCallback((currentSnake = snake, currentObstacles = obstacles): Coordinates => {
    const isOccupied = (coords: Coordinates) => {
      if (currentSnake.some(segment => segment.x === coords.x && segment.y === coords.y)) return true;
      if (currentObstacles.some(obs => obs.x === coords.x && obs.y === coords.y)) return true;
      if (powerUps.some(p => p.position.x === coords.x && p.position.y === coords.y)) return true;
      if (food && food.position.x === coords.x && food.position.y === coords.y) return true;
      if (wrongLetters.some(wl => wl.position.x === coords.x && wl.position.y === coords.y)) return true;
      return false;
    };
    let newCoords: Coordinates;
    do {
      newCoords = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (isOccupied(newCoords));
    return newCoords;
  }, [snake, obstacles, powerUps, food, wrongLetters]);
  
  const spawnWrongLetters = useCallback((nextLetter: string) => {
    const wrongLetterCount = difficulty === 'HARD' ? 3 : difficulty === 'NORMAL' ? 2 : 1;
    const newWrongLetters: { letter: string; position: Coordinates }[] = [];
    
    const occupiedCoords = new Set<string>();

    for (let i = 0; i < wrongLetterCount; i++) {
      let randomLetter;
      do {
        randomLetter = ALL_GREEK_LETTERS[Math.floor(Math.random() * ALL_GREEK_LETTERS.length)];
      } while (randomLetter === nextLetter || newWrongLetters.some(wl => wl.letter === randomLetter));
      
      let newCoords;
      do {
        newCoords = getRandomCoords();
      } while (occupiedCoords.has(`${newCoords.x},${newCoords.y}`));
      
      occupiedCoords.add(`${newCoords.x},${newCoords.y}`);
      newWrongLetters.push({ letter: randomLetter, position: newCoords });
    }
    setWrongLetters(newWrongLetters);
  }, [difficulty, getRandomCoords]);

  const spawnFood = useCallback((word: string, cWord: string, currentSnake = snake, currentObstacles = obstacles) => {
    if (cWord.length < word.length) {
      const nextLetter = word[cWord.length];
      setFood({ letter: nextLetter, position: getRandomCoords(currentSnake, currentObstacles) });
      spawnWrongLetters(nextLetter);
    } else {
      setFood(null);
      setWrongLetters([]);
    }
  }, [getRandomCoords, spawnWrongLetters]);

  const resetGame = useCallback((selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    const initialSnake = INITIAL_SNAKE_POSITION;
    setSnake(initialSnake);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setCurrentWord('');
    setScore(0);
    setActivePowerUps({ ouzo: 0, olive: 0 });
    setWrongLetters([]);
    
    const shuffledWords = shuffleArray(GREEK_WORDS[selectedDifficulty]);
    setWordList(shuffledWords);

    const newTargetWord = shuffledWords[0];
    setTargetWord(newTargetWord);
    setTargetWordIndex(0);

    const newObstacles: Coordinates[] = [];
    const obstacleCount = selectedDifficulty === 'HARD' ? 10 : selectedDifficulty === 'NORMAL' ? 5 : 0;
    for (let i = 0; i < obstacleCount; i++) {
        let obsPos;
        do {
            obsPos = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
        } while (initialSnake.some(seg => seg.x === obsPos.x && seg.y === obsPos.y) || newObstacles.some(o => o.x === obsPos.x && o.y === obsPos.y));
        newObstacles.push(obsPos);
    }
    setObstacles(newObstacles);
    
    setPowerUps([]);
    spawnFood(newTargetWord, '', initialSnake, newObstacles);
    setGameState('RUNNING');
  }, [spawnFood]);
  
  const spawnPowerUp = useCallback(() => {
    if (Math.random() < 0.2 && powerUps.length < 2) {
      const powerUpTypes: PowerUpType[] = ['ouzo', 'olive', 'scroll'];
      const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
      setPowerUps(prev => [...prev, { type, position: getRandomCoords() }]);
    }
  }, [powerUps.length, getRandomCoords]);
  
  const handleWordCompletion = useCallback(async () => {
    setFlash('success');
    setTimeout(() => setFlash(null), 500);
    
    const word = targetWord;
    const letterFrequencies: Record<string, number> = {};
    for (const letter of word) {
        letterFrequencies[letter] = GREEK_LETTER_FREQUENCIES[letter] || 0;
    }

    try {
        const result = await adjustScore({
            difficulty,
            wordLength: word.length,
            letterFrequencies
        });
        setScore(prev => prev + result.adjustedScore);
        toast({
            title: `Word "${word}" completed!`,
            description: `${result.rarityFeedback} (+${result.adjustedScore} points)`,
        });
    } catch (error) {
        console.error("AI score adjustment failed:", error);
        setScore(prev => prev + word.length * 10);
        toast({ title: `Word "${word}" completed!`, description: `+${word.length * 10} points` });
    }

    const nextWordIndex = targetWordIndex + 1;

    if (nextWordIndex >= wordList.length) {
      setGameState('ALL_WORDS_COMPLETED');
    } else {
      const newTargetWord = wordList[nextWordIndex];
      setTargetWordIndex(nextWordIndex);
      setTargetWord(newTargetWord);
      setCurrentWord('');
      spawnFood(newTargetWord, '');
    }
  }, [targetWord, difficulty, targetWordIndex, toast, spawnFood, wordList]);

  const gameOver = useCallback(() => {
    setGameState('GAME_OVER');
    setFlash('danger');
    setTimeout(() => setFlash(null), 500);
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'RUNNING') return;

    let newSnake = [...snake];
    const head = { ...newSnake[0] };

    switch (directionRef.current) {
      case 'UP': head.y -= 1; break;
      case 'DOWN': head.y += 1; break;
      case 'LEFT': head.x -= 1; break;
      case 'RIGHT': head.x += 1; break;
    }

    const isImmune = activePowerUps.ouzo > 0;

    // Wall collision
    if (!isImmune && (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE)) {
      return gameOver();
    } else if (isImmune) {
        if (head.x < 0) head.x = GRID_SIZE - 1;
        if (head.x >= GRID_SIZE) head.x = 0;
        if (head.y < 0) head.y = GRID_SIZE - 1;
        if (head.y >= GRID_SIZE) head.y = 0;
    }

    // Wrong letter collision
    const wrongLetterCollision = wrongLetters.find(wl => wl.position.x === head.x && wl.position.y === head.y);
    if (wrongLetterCollision && !isImmune) {
        return gameOver();
    }

    // Self and obstacle collision
    if (!isImmune) {
      if (newSnake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)) return gameOver();
      if (obstacles.some(obs => obs.x === head.x && obs.y === head.y)) return gameOver();
    }

    let ateFood = false;
    if (food && head.x === food.position.x && head.y === food.position.y) {
      ateFood = true;
      const newCurrentWord = currentWord + food.letter;
      setCurrentWord(newCurrentWord);
      setScore(prev => prev + 10);
      setFlash('success');
      setTimeout(() => setFlash(null), 200);

       if (newCurrentWord.length === targetWord.length) {
        handleWordCompletion();
      } else {
        spawnFood(targetWord, newCurrentWord);
      }
      spawnPowerUp();

    } else {
      newSnake.pop();
    }
    
    newSnake.unshift(head);
    setSnake(newSnake);

    // Power-up collision
    const powerUpIndex = powerUps.findIndex(p => p.position.x === head.x && p.position.y === head.y);
    if (powerUpIndex > -1) {
        const powerUp = powerUps[powerUpIndex];
        switch (powerUp.type) {
            case 'ouzo':
                setActivePowerUps(prev => ({ ...prev, ouzo: POWERUP_DURATION }));
                toast({ title: 'Ouzo Shot!', description: 'Immunity for 5 seconds! You can pass through walls!' });
                break;
            case 'olive':
                setActivePowerUps(prev => ({ ...prev, olive: POWERUP_DURATION }));
                toast({ title: 'Olive Oil!', description: 'Slowed down for 5 seconds!' });
                break;
            case 'scroll':
                const nextWordIndex = (targetWordIndex + 1) % wordList.length;
                const newTargetWord = wordList[nextWordIndex];
                setTargetWordIndex(nextWordIndex);
                setTargetWord(newTargetWord);
                setCurrentWord('');
                spawnFood(newTargetWord, '');
                toast({ title: 'Alphabet Scroll!', description: 'New word target!' });
                break;
        }
        setPowerUps(prev => prev.filter((_, i) => i !== powerUpIndex));
    }

    const speed = activePowerUps.olive > 0 ? GAME_SPEEDS[difficulty] * 1.5 : GAME_SPEEDS[difficulty];
    setActivePowerUps(prev => ({
        ouzo: Math.max(0, prev.ouzo - speed),
        olive: Math.max(0, prev.olive - speed)
    }));

  }, [gameState, snake, food, obstacles, powerUps, activePowerUps.ouzo, activePowerUps.olive, currentWord, targetWord, difficulty, targetWordIndex, gameOver, spawnFood, spawnPowerUp, handleWordCompletion, wrongLetters, wordList, toast]);

  const speed = activePowerUps.olive > 0 ? GAME_SPEEDS[difficulty] * 1.5 : GAME_SPEEDS[difficulty];
  useInterval(gameLoop, gameState === 'RUNNING' ? speed : null);
  
  const handleDirectionChange = (newDirection: Direction) => {
    if (
      (newDirection === 'UP' && directionRef.current === 'DOWN') ||
      (newDirection === 'DOWN' && directionRef.current === 'UP') ||
      (newDirection === 'LEFT' && directionRef.current === 'RIGHT') ||
      (newDirection === 'RIGHT' && directionRef.current === 'LEFT')
    ) {
      return;
    }
    directionRef.current = newDirection;
    setDirection(newDirection);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;

    const touch = e.touches[0];
    const diffX = touch.clientX - touchStartRef.current.x;
    const diffY = touch.clientY - touchStartRef.current.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);
    
    const swipeThreshold = 10;

    if (absDiffX > swipeThreshold || absDiffY > swipeThreshold) {
      let newDirection: Direction | null = null;
      if (absDiffX > absDiffY) {
        newDirection = diffX > 0 ? 'RIGHT' : 'LEFT';
      } else {
        newDirection = diffY > 0 ? 'DOWN' : 'UP';
      }
      
      if (newDirection) {
        handleDirectionChange(newDirection);
      }
      
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    let newDirection: Direction | null = null;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        newDirection = 'UP';
        break;
      case 'ArrowDown':
      case 's':
        newDirection = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a':
        newDirection = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd':
        newDirection = 'RIGHT';
        break;
      case 'p':
      case 'P':
        setGameState(prev => (prev === 'RUNNING' ? 'PAUSED' : prev === 'PAUSED' ? 'RUNNING' : prev));
        return;
      default:
        return;
    }
    e.preventDefault();
    if(newDirection) {
        handleDirectionChange(newDirection);
    }
  }, []);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  const onStart = (selectedDifficulty: Difficulty) => {
    resetGame(selectedDifficulty);
  };
  
  const onRestart = () => {
    setGameState('PRE_GAME');
  };

  const onTogglePause = () => {
    setGameState(prev => (prev === 'RUNNING' ? 'PAUSED' : 'RUNNING'));
  }

  if (gameState === 'PRE_GAME') {
    return <StartScreen onStart={onStart} />;
  }

  return (
    <>
      <GameScreen
        score={score}
        targetWord={targetWord}
        currentWord={currentWord}
        snake={snake}
        food={food}
        wrongLetters={wrongLetters}
        obstacles={obstacles}
        powerUps={powerUps}
        activePowerUps={activePowerUps}
        isPaused={gameState === 'PAUSED'}
        onTogglePause={onTogglePause}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        flash={flash}
      />
      <GameOverDialog score={score} onRestart={onRestart} open={gameState === 'GAME_OVER'} />
      <CongratulationsDialog score={score} onRestart={onRestart} open={gameState === 'ALL_WORDS_COMPLETED'} />
    </>
  );
}

    