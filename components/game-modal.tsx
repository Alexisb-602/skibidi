"use client";

import { useEffect } from "react";
import type { Game } from "@/app/page";
import { SnakeGame } from "@/components/games/snake";
import { TetrisGame } from "@/components/games/tetris";
import { Game2048 } from "@/components/games/game-2048";
import { PongGame } from "@/components/games/pong";
import { MemoryGame } from "@/components/games/memory";
import { BreakoutGame } from "@/components/games/breakout";
import { FlappyGame } from "@/components/games/flappy";
import { RunnerGame } from "@/components/games/runner";

interface GameModalProps {
  game: Game;
  onClose: () => void;
}

const gameComponents: Record<string, React.ComponentType> = {
  snake: SnakeGame,
  tetris: TetrisGame,
  "2048": Game2048,
  pong: PongGame,
  memory: MemoryGame,
  breakout: BreakoutGame,
  flappy: FlappyGame,
  runner: RunnerGame,
};

export function GameModal({ game, onClose }: GameModalProps) {
  const GameComponent = gameComponents[game.id];

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/90 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
        <div
          className="flex items-center justify-between px-4 py-3 border-b border-border"
          style={{ backgroundColor: `${game.color}10` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${game.color}30` }}
            >
              <span className="font-bold" style={{ color: game.color }}>
                {game.icon}
              </span>
            </div>
            <h2 className="font-semibold text-foreground">{game.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 md:p-6 flex items-center justify-center min-h-[400px] md:min-h-[500px]">
          {GameComponent && <GameComponent />}
        </div>
        
        <div className="px-4 py-3 border-t border-border bg-secondary/30 text-center">
          <p className="text-xs text-muted-foreground">
            Presiona <kbd className="px-1.5 py-0.5 rounded bg-muted text-foreground text-xs">ESC</kbd> para cerrar
          </p>
        </div>
      </div>
    </div>
  );
}
