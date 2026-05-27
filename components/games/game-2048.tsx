"use client";

import { useState, useCallback, useEffect } from "react";

const GRID_SIZE = 4;

const getInitialGrid = () => {
  const grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));
  return addRandomTile(addRandomTile(grid));
};

const addRandomTile = (grid: number[][]) => {
  const empty: [number, number][] = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) empty.push([i, j]);
    }
  }
  if (empty.length === 0) return grid;
  const [row, col] = empty[Math.floor(Math.random() * empty.length)];
  const newGrid = grid.map((r) => [...r]);
  newGrid[row][col] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
};

const moveGrid = (grid: number[][], direction: "up" | "down" | "left" | "right") => {
  let newGrid = grid.map((r) => [...r]);
  let moved = false;
  let addedScore = 0;

  const rotate = (g: number[][]) => g[0].map((_, i) => g.map((row) => row[i]).reverse());

  if (direction === "up") newGrid = rotate(rotate(rotate(newGrid)));
  else if (direction === "down") newGrid = rotate(newGrid);
  else if (direction === "left") newGrid = rotate(rotate(newGrid));

  for (let i = 0; i < GRID_SIZE; i++) {
    const row = newGrid[i].filter((x) => x !== 0);
    const merged: number[] = [];
    for (let j = 0; j < row.length; j++) {
      if (row[j] === row[j + 1]) {
        merged.push(row[j] * 2);
        addedScore += row[j] * 2;
        j++;
      } else {
        merged.push(row[j]);
      }
    }
    const newRow = [...merged, ...Array(GRID_SIZE - merged.length).fill(0)];
    if (newRow.join(",") !== newGrid[i].join(",")) moved = true;
    newGrid[i] = newRow;
  }

  if (direction === "up") newGrid = rotate(newGrid);
  else if (direction === "down") newGrid = rotate(rotate(rotate(newGrid)));
  else if (direction === "left") newGrid = rotate(rotate(newGrid));

  return { grid: moved ? addRandomTile(newGrid) : newGrid, moved, addedScore };
};

const isGameOver = (grid: number[][]) => {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) return false;
      if (i < GRID_SIZE - 1 && grid[i][j] === grid[i + 1][j]) return false;
      if (j < GRID_SIZE - 1 && grid[i][j] === grid[i][j + 1]) return false;
    }
  }
  return true;
};

const getTileColor = (value: number) => {
  const colors: Record<number, string> = {
    0: "#1a1a25",
    2: "#2a2a35",
    4: "#3a3a45",
    8: "#ff6600",
    16: "#ff4400",
    32: "#ff3366",
    64: "#ff0044",
    128: "#ffaa00",
    256: "#ffcc00",
    512: "#ffdd00",
    1024: "#ffee00",
    2048: "#00ff88",
  };
  return colors[value] || "#00ff88";
};

export function Game2048() {
  const [grid, setGrid] = useState<number[][]>(getInitialGrid);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const handleMove = useCallback(
    (direction: "up" | "down" | "left" | "right") => {
      if (gameOver) return;
      const result = moveGrid(grid, direction);
      if (result.moved) {
        setGrid(result.grid);
        setScore((s) => s + result.addedScore);
        if (isGameOver(result.grid)) {
          setGameOver(true);
        }
      }
    },
    [grid, gameOver]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, "up" | "down" | "left" | "right"> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
      };
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleMove]);

  const resetGame = () => {
    setGrid(getInitialGrid());
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-lg font-semibold text-foreground">
        Puntuacion: <span style={{ color: "#ffaa00" }}>{score}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 p-3 bg-secondary rounded-xl">
        {grid.flat().map((value, index) => (
          <div
            key={index}
            className="w-16 h-16 md:w-20 md:h-20 rounded-lg flex items-center justify-center font-bold text-lg md:text-xl transition-all"
            style={{
              backgroundColor: getTileColor(value),
              color: value > 4 ? "#fff" : "#a0a0b0",
            }}
          >
            {value > 0 ? value : ""}
          </div>
        ))}
      </div>

      {gameOver ? (
        <button
          onClick={resetGame}
          className="px-6 py-3 font-semibold rounded-lg hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#ffaa00", color: "#0a0a0f" }}
        >
          Jugar de Nuevo
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">
          Usa las flechas o WASD para mover
        </p>
      )}
    </div>
  );
}
