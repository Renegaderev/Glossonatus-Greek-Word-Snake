'use client';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface CongratulationsDialogProps {
  score: number;
  onRestart: () => void;
  open: boolean;
}

export function CongratulationsDialog({ score, onRestart, open }: CongratulationsDialogProps) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-headline text-2xl text-primary">Congratulations!</AlertDialogTitle>
          <AlertDialogDescription>
            You have mastered the labyrinth of Greek words!
            <br />
            Your final score is: <span className="font-bold text-accent">{score}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button onClick={onRestart} className="w-full">
            Play Again
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
