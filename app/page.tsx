"use client";

import { useState } from "react";
import { GameCard } from "@/components/game-card";
import { GameModal } from "@/components/game-modal";
import { Header } from "@/components/header";

export interface Game {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const games: Game[] = [
  {
    id: "snake",
    title: "Snake",
    description: "El clasico juego de la serpiente. Come y crece!",
    icon: "S",
    color: "#00ff88",
  },
  {
    id: "tetris",
    title: "Tetris",
    description: "Encaja las piezas y completa lineas",
    icon: "T",
    color: "#ff3366",
  },
  {
    id: "2048",
    title: "2048",
    description: "Combina numeros hasta llegar a 2048",
    icon: "2",
    color: "#ffaa00",
  },
  {
    id: "pong",
    title: "Pong",
    description: "El clasico juego de ping pong arcade",
    icon: "P",
    color: "#00aaff",
  },
  {
    id: "memory",
    title: "Memory",
    description: "Encuentra las parejas de cartas",
    icon: "M",
    color: "#aa66ff",
  },
  {
    id: "breakout",
    title: "Breakout",
    description: "Rompe todos los ladrillos con la pelota",
    icon: "B",
    color: "#ff6600",
  },
  {
    id: "flappy",
    title: "Flappy Bird",
    description: "Vuela entre los tubos sin chocar",
    icon: "F",
    color: "#66ff00",
  },
  {
    id: "runner",
    title: "Dino Runner",
    description: "Salta los obstaculos y sobrevive",
    icon: "D",
    color: "#ff00aa",
  },
];

export default function Home() {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  return (
    <main className="flex-1 flex flex-col">
      <Header />
      
      <div className="flex-1 px-4 py-8 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Juegos Disponibles
            </h2>
            <p className="text-muted-foreground">
              Selecciona un juego para empezar a jugar
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                onClick={() => setSelectedGame(game)}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedGame && (
        <GameModal
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
        />
      )}
    </main>
  );
}
