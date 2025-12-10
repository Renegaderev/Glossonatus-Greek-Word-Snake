'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Difficulty } from "@/lib/types";
import { Key, Move } from "lucide-react";

interface StartScreenProps {
  onStart: (difficulty: Difficulty) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const isMobile = useIsMobile();

  return (
    <Card className="w-full max-w-md animate-fade-in shadow-2xl">
      <CardHeader className="text-center pb-4">
        <CardTitle className="font-headline text-4xl text-primary">Greek Word Snake</CardTitle>
        <CardDescription className="text-lg pt-2">Consume letters to forge ancient words.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <p className="font-body text-muted-foreground">Choose your challenge:</p>
        <div className="flex flex-col sm:flex-row gap-4 w-full px-8">
          <Button onClick={() => onStart('EASY')} variant="outline" className="flex-1">Easy</Button>
          <Button onClick={() => onStart('NORMAL')} className="flex-1">Normal</Button>
          <Button onClick={() => onStart('HARD')} variant="destructive" className="flex-1">Hard</Button>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 text-center text-muted-foreground text-sm pt-4">
        {isMobile ? (
          <div className="flex items-center gap-2">
            <span className="font-mono bg-muted p-1 rounded-md flex items-center gap-1"><Move size={12}/> Swipe on the board</span> to move.
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
                Use <span className="font-mono bg-muted p-1 rounded-md flex items-center gap-1"><Key size={12}/> Arrow Keys</span> to move.
            </div>
            <div className="flex items-center gap-2">
                Press <span className="font-mono bg-muted p-1 rounded-md">P</span> to pause.
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
