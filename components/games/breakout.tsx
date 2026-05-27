"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 300;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 12;
const BALL_SIZE = 8;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_WIDTH = 45;
const BRICK_HEIGHT = 15;
const BRICK_PADDING = 4;

const COLORS = ["#ff3366", "#ff6600", "#ffaa00", "#00ff88", "#00aaff"];

export function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const paddleXRef = useRef(CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2);
  const ballRef = useRef({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 40, vx: 4, vy: -4 });
  const bricksRef = useRef<{ x: number; y: number; alive: boolean; color: string }[]>([]);
  const animationRef = useRef<number | null>(null);

  const initBricks = useCallback(() => {
    const bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
    const startX = (CANVAS_WIDTH - BRICK_COLS * (BRICK_WIDTH + BRICK_PADDING)) / 2;
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        bricks.push({
          x: startX + col * (BRICK_WIDTH + BRICK_PADDING),
          y: 30 + row * (BRICK_HEIGHT + BRICK_PADDING),
          alive: true,
          color: COLORS[row % COLORS.length],
        });
      }
    }
    bricksRef.current = bricks;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#12121a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    bricksRef.current.forEach((brick) => {
      if (brick.alive) {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
      }
    });

    ctx.fillStyle = "#ff6600";
    ctx.fillRect(paddleXRef.current, CANVAS_HEIGHT - 20, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ballRef.current.x, ballRef.current.y, BALL_SIZE, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const gameLoop = useCallback(() => {
    const ball = ballRef.current;
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x <= BALL_SIZE || ball.x >= CANVAS_WIDTH - BALL_SIZE) {
      ball.vx = -ball.vx;
    }
    if (ball.y <= BALL_SIZE) {
      ball.vy = -ball.vy;
    }

    if (
      ball.y >= CANVAS_HEIGHT - 20 - BALL_SIZE &&
      ball.x >= paddleXRef.current &&
      ball.x <= paddleXRef.current + PADDLE_WIDTH
    ) {
      ball.vy = -Math.abs(ball.vy);
      const hitPos = (ball.x - paddleXRef.current) / PADDLE_WIDTH;
      ball.vx = (hitPos - 0.5) * 8;
    }

    if (ball.y > CANVAS_HEIGHT) {
      setGameOver(true);
      return;
    }

    let allDestroyed = true;
    bricksRef.current.forEach((brick) => {
      if (brick.alive) {
        allDestroyed = false;
        if (
          ball.x >= brick.x &&
          ball.x <= brick.x + BRICK_WIDTH &&
          ball.y >= brick.y &&
          ball.y <= brick.y + BRICK_HEIGHT
        ) {
          brick.alive = false;
          ball.vy = -ball.vy;
          setScore((s) => s + 10);
        }
      }
    });

    if (allDestroyed) {
      setGameWon(true);
      return;
    }

    draw();
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [draw]);

  useEffect(() => {
    if (gameStarted && !gameOver && !gameWon) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameStarted, gameOver, gameWon, gameLoop]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      paddleXRef.current = Math.max(0, Math.min(CANVAS_WIDTH - PADDLE_WIDTH, x - PADDLE_WIDTH / 2));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") {
        paddleXRef.current = Math.max(0, paddleXRef.current - 20);
      }
      if (e.key === "ArrowRight" || e.key === "d") {
        paddleXRef.current = Math.min(CANVAS_WIDTH - PADDLE_WIDTH, paddleXRef.current + 20);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    initBricks();
    draw();
  }, [initBricks, draw]);

  const startGame = () => {
    initBricks();
    paddleXRef.current = CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2;
    ballRef.current = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 40, vx: 4, vy: -4 };
    setScore(0);
    setGameOver(false);
    setGameWon(false);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-lg font-semibold text-foreground">
        Puntuacion: <span style={{ color: "#ff6600" }}>{score}</span>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-border rounded-lg cursor-none"
      />

      {!gameStarted || gameOver || gameWon ? (
        <div className="flex flex-col items-center gap-2">
          {gameWon && <p className="text-lg font-semibold" style={{ color: "#ff6600" }}>Ganaste!</p>}
          {gameOver && <p className="text-lg font-semibold text-accent">Game Over</p>}
          <button
            onClick={startGame}
            className="px-6 py-3 font-semibold rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#ff6600", color: "#0a0a0f" }}
          >
            {gameStarted ? "Jugar de Nuevo" : "Iniciar Juego"}
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Mueve el mouse o usa las flechas
        </p>
      )}
    </div>
  );
}
