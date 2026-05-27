"use client";

import { useState, useEffect } from "react";

const SYMBOLS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLORS = ["#00ff88", "#ff3366", "#ffaa00", "#00aaff", "#aa66ff", "#ff6600", "#66ff00", "#ff00aa"];

interface Card {
  id: number;
  symbol: string;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const createCards = (): Card[] => {
  const cards: Card[] = [];
  for (let i = 0; i < SYMBOLS.length; i++) {
    cards.push({ id: i * 2, symbol: SYMBOLS[i], color: COLORS[i], isFlipped: false, isMatched: false });
    cards.push({ id: i * 2 + 1, symbol: SYMBOLS[i], color: COLORS[i], isFlipped: false, isMatched: false });
  }
  return cards.sort(() => Math.random() - 0.5);
};

export function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(createCards);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  const handleCardClick = (id: number) => {
    if (isChecking) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;
    if (flippedIds.length >= 2) return;

    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isFlipped: true } : c))
    );
    setFlippedIds((prev) => [...prev, id]);
  };

  useEffect(() => {
    if (flippedIds.length === 2) {
      setIsChecking(true);
      setMoves((m) => m + 1);

      const [first, second] = flippedIds;
      const firstCard = cards.find((c) => c.id === first);
      const secondCard = cards.find((c) => c.id === second);

      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === first || c.id === second ? { ...c, isMatched: true } : c
          )
        );
        setFlippedIds([]);
        setIsChecking(false);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first || c.id === second ? { ...c, isFlipped: false } : c
            )
          );
          setFlippedIds([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  }, [flippedIds, cards]);

  const isWon = cards.every((c) => c.isMatched);

  const resetGame = () => {
    setCards(createCards());
    setFlippedIds([]);
    setMoves(0);
    setIsChecking(false);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-lg font-semibold text-foreground">
        Movimientos: <span style={{ color: "#aa66ff" }}>{moves}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 md:gap-3">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className="w-14 h-14 md:w-16 md:h-16 rounded-lg font-bold text-xl transition-all duration-300"
            style={{
              backgroundColor: card.isFlipped || card.isMatched ? card.color + "30" : "#1a1a25",
              color: card.isFlipped || card.isMatched ? card.color : "transparent",
              borderWidth: 2,
              borderColor: card.isMatched ? card.color : "#2a2a35",
              transform: card.isFlipped || card.isMatched ? "rotateY(0deg)" : "rotateY(180deg)",
            }}
            disabled={card.isMatched}
          >
            {card.isFlipped || card.isMatched ? card.symbol : "?"}
          </button>
        ))}
      </div>

      {isWon ? (
        <div className="flex flex-col items-center gap-2">
          <p className="text-lg font-semibold" style={{ color: "#aa66ff" }}>
            Ganaste en {moves} movimientos!
          </p>
          <button
            onClick={resetGame}
            className="px-6 py-3 font-semibold rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#aa66ff", color: "#0a0a0f" }}
          >
            Jugar de Nuevo
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Encuentra todas las parejas
        </p>
      )}
    </div>
  );
}
