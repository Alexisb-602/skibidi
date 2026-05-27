"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const CANVAS_WIDTH = 320;
const CANVAS_HEIGHT = 480;
const BIRD_SIZE = 24;
const PIPE_WIDTH = 50;
const PIPE_GAP = 140;
const GRAVITY = 0.5;
const JUMP_FORCE = -8;
const PIPE_SPEED = 3;

export function FlappyGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const birdRef = useRef({ y: CANVAS_HEIGHT / 2, velocity: 0 });
  const pipesRef = useRef<{ x: number; topHeight: number; passed: boolean }[]>([]);
  const animationRef = useRef<number | null>(null);

  const addPipe = useCallback(() => {
    const topHeight = Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 100) + 50;
    pipesRef.current.push({ x: CANVAS_WIDTH, topHeight, passed: false });
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, "#1a1a25");
    gradient.addColorStop(1, "#0a0a0f");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#2a2a35";
    ctx.fillRect(0, CANVAS_HEIGHT - 40, CANVAS_WIDTH, 40);

    pipesRef.current.forEach((pipe) => {
      ctx.fillStyle = "#66ff00";
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
      ctx.fillRect(pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - pipe.topHeight - PIPE_GAP);

      ctx.fillStyle = "#55dd00";
      ctx.fillRect(pipe.x - 3, pipe.topHeight - 20, PIPE_WIDTH + 6, 20);
      ctx.fillRect(pipe.x - 3, pipe.topHeight + PIPE_GAP, PIPE_WIDTH + 6, 20);
    });

    ctx.fillStyle = "#ffaa00";
    ctx.beginPath();
    ctx.arc(80, birdRef.current.y, BIRD_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(86, birdRef.current.y - 4, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(88, birdRef.current.y - 4, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff6600";
    ctx.beginPath();
    ctx.moveTo(92, birdRef.current.y);
    ctx.lineTo(102, birdRef.current.y + 3);
    ctx.lineTo(92, birdRef.current.y + 6);
    ctx.closePath();
    ctx.fill();
  }, []);

  const gameLoop = useCallback(() => {
    const bird = birdRef.current;
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;

    if (bird.y < BIRD_SIZE / 2) {
      bird.y = BIRD_SIZE / 2;
      bird.velocity = 0;
    }

    if (bird.y > CANVAS_HEIGHT - 40 - BIRD_SIZE / 2) {
      setGameOver(true);
      return;
    }

    pipesRef.current.forEach((pipe) => {
      pipe.x -= PIPE_SPEED;

      if (
        80 + BIRD_SIZE / 2 > pipe.x &&
        80 - BIRD_SIZE / 2 < pipe.x + PIPE_WIDTH
      ) {
        if (bird.y - BIRD_SIZE / 2 < pipe.topHeight || bird.y + BIRD_SIZE / 2 > pipe.topHeight + PIPE_GAP) {
          setGameOver(true);
          return;
        }
      }

      if (!pipe.passed && pipe.x + PIPE_WIDTH < 80) {
        pipe.passed = true;
        setScore((s) => s + 1);
      }
    });

    pipesRef.current = pipesRef.current.filter((pipe) => pipe.x > -PIPE_WIDTH);

    if (pipesRef.current.length === 0 || pipesRef.current[pipesRef.current.length - 1].x < CANVAS_WIDTH - 200) {
      addPipe();
    }

    draw();
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [draw, addPipe]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameStarted, gameOver, gameLoop]);

  useEffect(() => {
    const handleInput = (e: KeyboardEvent | MouseEvent) => {
      if (!gameStarted || gameOver) return;
      if (e instanceof KeyboardEvent && e.key !== " " && e.key !== "ArrowUp" && e.key !== "w") return;
      birdRef.current.velocity = JUMP_FORCE;
    };

    window.addEventListener("keydown", handleInput);
    window.addEventListener("mousedown", handleInput);
    return () => {
      window.removeEventListener("keydown", handleInput);
      window.removeEventListener("mousedown", handleInput);
    };
  }, [gameStarted, gameOver]);

  useEffect(() => {
    draw();
  }, [draw]);

  const startGame = () => {
    birdRef.current = { y: CANVAS_HEIGHT / 2, velocity: 0 };
    pipesRef.current = [];
    addPipe();
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-lg font-semibold text-foreground">
        Puntuacion: <span style={{ color: "#66ff00" }}>{score}</span>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-border rounded-lg"
      />

      {!gameStarted || gameOver ? (
        <div className="flex flex-col items-center gap-2">
          {gameOver && <p className="text-lg font-semibold text-accent">Game Over</p>}
          <button
            onClick={startGame}
            className="px-6 py-3 font-semibold rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#66ff00", color: "#0a0a0f" }}
          >
            {gameStarted ? "Jugar de Nuevo" : "Iniciar Juego"}
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Espacio, click o flecha arriba para saltar
        </p>
      )}
    </div>
  );
}
