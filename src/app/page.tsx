import GreekWordSnakeGame from '@/components/game/greek-word-snake-game';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 overflow-hidden">
      <GreekWordSnakeGame />
    </main>
  );
}
