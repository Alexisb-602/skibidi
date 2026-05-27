"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const CELL_SIZE = 25;

const TETROMINOS = {
  I: { shape: [[1, 1, 1, 1]], color: "#00ffff" },
  O: { shape: [[1, 1], [1, 1]], color: "#ffff00" },
  T: { shape: [[0, 1, 0], [1, 1, 1]], color: "#aa66ff" },
  S: { shape: [[0, 1, 1], [1, 1, 0]], color: "#00ff88" },
  Z: { shape: [[1, 1, 0], [0, 1, 1]], color: "#ff3366" },
  J: { shape: [[1, 0, 0], [1, 1, 1]], color: "#0066ff" },
  L: { shape: [[0, 0, 1], [1, 1, 1]], color: "#ff6600" },
};

type TetrominoKey = keyof typeof TETROMINOS;

export function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  const boardRef = useRef<(string | null)[][]>(
    Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null))
  );
  const currentPieceRef = useRef<{ shape: number[][]; color: string; x: number; y: number } | null>(null);
  const gameLoopRef = useRef<number | null>(null);

  const getRandomTetromino = useCallback(() => {
    const keys = Object.keys(TETROMINOS) as TetrominoKey[];
    const key = keys[Math.floor(Math.random() * keys.length)];
    const tetromino = TETROMINOS[key];
    return {
      shape: tetromino.shape.map((row) => [...row]),
      color: tetromino.color,
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(tetromino.shape[0].length / 2),
      y: 0,
    };
  }, []);

  const isValidMove = useCallback((piece: typeof currentPieceRef.current, offsetX = 0, offsetY = 0) => {
    if (!piece) return false;
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = piece.x + x + offsetX;
          const newY = piece.y + y + offsetY;
          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) return false;
          if (newY >= 0 && boardRef.current[newY][newX]) return false;
        }
      }
    }
    return true;
  }, []);

  const mergePiece = useCallback(() => {
    const piece = currentPieceRef.current;
    if (!piece) return;
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardY = piece.y + y;
          const boardX = piece.x + x;
          if (boardY >= 0) {
            boardRef.current[boardY][boardX] = piece.color;
          }
        }
      }
    }
  }, []);

  const clearLines = useCallback(() => {
    let linesCleared = 0;
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      if (boardRef.current[y].every((cell) => cell !== null)) {
        boardRef.current.splice(y, 1);
        boardRef.current.unshift(Array(BOARD_WIDTH).fill(null));
        linesCleared++;
        y++;
      }
    }
    if (linesCleared > 0) {
      setScore((s) => s + linesCleared * 100);
    }
  }, []);

  const rotatePiece = useCallback(() => {
    const piece = currentPieceRef.current;
    if (!piece) return;
    const rotated = piece.shape[0].map((_, i) =>
      piece.shape.map((row) => row[i]).reverse()
    );
    const oldShape = piece.shape;
    piece.shape = rotated;
    if (!isValidMove(piece)) {
      piece.shape = oldShape;
    }
  }, [isValidMove]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#12121a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (boardRef.current[y][x]) {
          ctx.fillStyle = boardRef.current[y][x]!;
          ctx.fillRect(x * CELL_SIZE + 1, y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        } else {
          ctx.strokeStyle = "#2a2a35";
          ctx.strokeRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }

    const piece = currentPieceRef.current;
    if (piece) {
      ctx.fillStyle = piece.color;
      for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
          if (piece.shape[y][x]) {
            ctx.fillRect(
              (piece.x + x) * CELL_SIZE + 1,
              (piece.y + y) * CELL_SIZE + 1,
              CELL_SIZE - 2,
              CELL_SIZE - 2
            );
          }
        }
      }
    }
  }, []);

  const gameLoop = useCallback(() => {
    if (!currentPieceRef.current) {
      currentPieceRef.current = getRandomTetromino();
      if (!isValidMove(currentPieceRef.current)) {
        setGameOver(true);
        return;
      }
    }

    if (isValidMove(currentPieceRef.current, 0, 1)) {
      currentPieceRef.current.y++;
    } else {
      mergePiece();
      clearLines();
      currentPieceRef.current = getRandomTetromino();
      if (!isValidMove(currentPieceRef.current)) {
        setGameOver(true);
        return;
      }
    }

    draw();
  }, [draw, getRandomTetromino, isValidMove, mergePiece, clearLines]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      gameLoopRef.current = window.setInterval(gameLoop, 500);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameStarted, gameOver, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted || gameOver) return;
      const piece = currentPieceRef.current;
      if (!piece) return;

      switch (e.key) {
        case "ArrowLeft":
        case "a":
          if (isValidMove(piece, -1, 0)) piece.x--;
          break;
        case "ArrowRight":
        case "d":
          if (isValidMove(piece, 1, 0)) piece.x++;
          break;
        case "ArrowDown":
        case "s":
          if (isValidMove(piece, 0, 1)) piece.y++;
          break;
        case "ArrowUp":
        case "w":
          rotatePiece();
          break;
        case " ":
          while (isValidMove(piece, 0, 1)) piece.y++;
          break;
      }
      draw();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameStarted, gameOver, isValidMove, rotatePiece, draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  const startGame = () => {
    boardRef.current = Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
    currentPieceRef.current = null;
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-lg font-semibold text-foreground">
        Puntuacion: <span className="text-accent">{score}</span>
      </div>
      
      <canvas
        ref={canvasRef}
        width={BOARD_WIDTH * CELL_SIZE}
        height={BOARD_HEIGHT * CELL_SIZE}
        className="border-2 border-border rounded-lg game-canvas"
      />
      
      {!gameStarted || gameOver ? (
        <button
          onClick={startGame}
          className="px-6 py-3 bg-accent text-accent-foreground font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          {gameOver ? "Jugar de Nuevo" : "Iniciar Juego"}
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">
          Flechas: mover | Espacio: caer
        </p>
      )}
    </div>
  );
}
