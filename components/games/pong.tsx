"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 300;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 60;
const BALL_SIZE = 10;
const PADDLE_SPEED = 8;
const BALL_SPEED = 5;

export function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  const playerYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const aiYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const ballRef = useRef({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, vx: BALL_SPEED, vy: BALL_SPEED });
  const keysRef = useRef<Set<string>>(new Set());
  const animationRef = useRef<number | null>(null);

  const resetBall = useCallback((direction: number) => {
    ballRef.current = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      vx: BALL_SPEED * direction,
      vy: (Math.random() - 0.5) * BALL_SPEED * 2,
    };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#12121a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = "#2a2a35";
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#00aaff";
    ctx.fillRect(10, playerYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 20, aiYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.beginPath();
    ctx.arc(ballRef.current.x, ballRef.current.y, BALL_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const gameLoop = useCallback(() => {
    if (keysRef.current.has("ArrowUp") || keysRef.current.has("w")) {
      playerYRef.current = Math.max(0, playerYRef.current - PADDLE_SPEED);
    }
    if (keysRef.current.has("ArrowDown") || keysRef.current.has("s")) {
      playerYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, playerYRef.current + PADDLE_SPEED);
    }

    const aiCenter = aiYRef.current + PADDLE_HEIGHT / 2;
    if (aiCenter < ballRef.current.y - 10) {
      aiYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, aiYRef.current + PADDLE_SPEED * 0.7);
    } else if (aiCenter > ballRef.current.y + 10) {
      aiYRef.current = Math.max(0, aiYRef.current - PADDLE_SPEED * 0.7);
    }

    const ball = ballRef.current;
    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y <= BALL_SIZE / 2 || ball.y >= CANVAS_HEIGHT - BALL_SIZE / 2) {
      ball.vy = -ball.vy;
    }

    if (
      ball.x <= 20 + BALL_SIZE / 2 &&
      ball.y >= playerYRef.current &&
      ball.y <= playerYRef.current + PADDLE_HEIGHT
    ) {
      ball.vx = Math.abs(ball.vx);
      ball.vy += (ball.y - (playerYRef.current + PADDLE_HEIGHT / 2)) * 0.1;
    }

    if (
      ball.x >= CANVAS_WIDTH - 20 - BALL_SIZE / 2 &&
      ball.y >= aiYRef.current &&
      ball.y <= aiYRef.current + PADDLE_HEIGHT
    ) {
      ball.vx = -Math.abs(ball.vx);
      ball.vy += (ball.y - (aiYRef.current + PADDLE_HEIGHT / 2)) * 0.1;
    }

    if (ball.x < 0) {
      setAiScore((s) => s + 1);
      resetBall(1);
    }
    if (ball.x > CANVAS_WIDTH) {
      setPlayerScore((s) => s + 1);
      resetBall(-1);
    }

    draw();
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [draw, resetBall]);

  useEffect(() => {
    if (gameStarted) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameStarted, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  const startGame = () => {
    setPlayerScore(0);
    setAiScore(0);
    resetBall(1);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-8 text-lg font-semibold">
        <span className="text-foreground">
          Tu: <span style={{ color: "#00aaff" }}>{playerScore}</span>
        </span>
        <span className="text-foreground">
          CPU: <span className="text-muted-foreground">{aiScore}</span>
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-border rounded-lg"
      />

      {!gameStarted ? (
        <button
          onClick={startGame}
          className="px-6 py-3 font-semibold rounded-lg hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "#00aaff", color: "#0a0a0f" }}
        >
          Iniciar Juego
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">
          Usa las flechas arriba/abajo o W/S
        </p>
      )}
    </div>
  );
}
