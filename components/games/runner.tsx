"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 200;
const GROUND_HEIGHT = 20;
const DINO_WIDTH = 40;
const DINO_HEIGHT = 44;
const GRAVITY = 0.8;
const JUMP_FORCE = -14;
const INITIAL_SPEED = 6;

interface Obstacle {
  x: number;
  width: number;
  height: number;
  type: "cactus" | "bird";
  y: number;
}

export function RunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const dinoRef = useRef({ y: CANVAS_HEIGHT - GROUND_HEIGHT - DINO_HEIGHT, velocity: 0, isJumping: false, isDucking: false });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const speedRef = useRef(INITIAL_SPEED);
  const frameCountRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  const addObstacle = useCallback(() => {
    const type = Math.random() > 0.8 ? "bird" : "cactus";
    const height = type === "cactus" ? 30 + Math.random() * 20 : 20;
    const y = type === "bird" 
      ? CANVAS_HEIGHT - GROUND_HEIGHT - 60 - Math.random() * 40
      : CANVAS_HEIGHT - GROUND_HEIGHT - height;
    
    obstaclesRef.current.push({
      x: CANVAS_WIDTH,
      width: type === "cactus" ? 20 : 30,
      height,
      type,
      y,
    });
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#12121a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#2a2a35";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, GROUND_HEIGHT);

    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
      ctx.fillStyle = "#1a1a25";
      ctx.fillRect(i + (frameCountRef.current % 20), CANVAS_HEIGHT - GROUND_HEIGHT + 5, 10, 2);
    }

    const dino = dinoRef.current;
    const dinoHeight = dino.isDucking ? DINO_HEIGHT * 0.6 : DINO_HEIGHT;
    const dinoY = dino.isDucking ? dino.y + DINO_HEIGHT * 0.4 : dino.y;

    ctx.fillStyle = "#ff00aa";
    ctx.fillRect(50, dinoY, DINO_WIDTH, dinoHeight);

    ctx.fillStyle = "#ff66cc";
    ctx.fillRect(50 + DINO_WIDTH - 15, dinoY + 5, 15, 10);
    
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(50 + DINO_WIDTH - 8, dinoY + 8, 4, 4);

    if (!dino.isDucking && !dino.isJumping) {
      const legOffset = Math.floor(frameCountRef.current / 5) % 2 === 0 ? 0 : 5;
      ctx.fillRect(55, dinoY + dinoHeight, 8, 10 - legOffset);
      ctx.fillRect(72, dinoY + dinoHeight, 8, 5 + legOffset);
    }

    obstaclesRef.current.forEach((obs) => {
      if (obs.type === "cactus") {
        ctx.fillStyle = "#00ff88";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.fillRect(obs.x - 5, obs.y + 10, 5, obs.height - 20);
        ctx.fillRect(obs.x + obs.width, obs.y + 15, 5, obs.height - 25);
      } else {
        ctx.fillStyle = "#ffaa00";
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.height / 2);
        ctx.lineTo(obs.x + obs.width, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
      }
    });
  }, []);

  const gameLoop = useCallback(() => {
    frameCountRef.current++;
    const dino = dinoRef.current;

    if (dino.isJumping) {
      dino.velocity += GRAVITY;
      dino.y += dino.velocity;

      if (dino.y >= CANVAS_HEIGHT - GROUND_HEIGHT - DINO_HEIGHT) {
        dino.y = CANVAS_HEIGHT - GROUND_HEIGHT - DINO_HEIGHT;
        dino.isJumping = false;
        dino.velocity = 0;
      }
    }

    obstaclesRef.current.forEach((obs) => {
      obs.x -= speedRef.current;
    });
    obstaclesRef.current = obstaclesRef.current.filter((obs) => obs.x > -obs.width);

    if (frameCountRef.current % Math.floor(100 / (speedRef.current / INITIAL_SPEED)) === 0) {
      if (obstaclesRef.current.length === 0 || obstaclesRef.current[obstaclesRef.current.length - 1].x < CANVAS_WIDTH - 300) {
        addObstacle();
      }
    }

    const dinoHeight = dino.isDucking ? DINO_HEIGHT * 0.6 : DINO_HEIGHT;
    const dinoY = dino.isDucking ? dino.y + DINO_HEIGHT * 0.4 : dino.y;

    for (const obs of obstaclesRef.current) {
      if (
        50 + DINO_WIDTH > obs.x &&
        50 < obs.x + obs.width &&
        dinoY + dinoHeight > obs.y &&
        dinoY < obs.y + obs.height
      ) {
        setGameOver(true);
        setHighScore((hs) => Math.max(hs, Math.floor(frameCountRef.current / 10)));
        return;
      }
    }

    if (frameCountRef.current % 500 === 0) {
      speedRef.current += 0.5;
    }

    setScore(Math.floor(frameCountRef.current / 10));
    draw();
    animationRef.current = requestAnimationFrame(gameLoop);
  }, [draw, addObstacle]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameStarted, gameOver, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted || gameOver) return;
      const dino = dinoRef.current;

      if ((e.key === " " || e.key === "ArrowUp" || e.key === "w") && !dino.isJumping) {
        dino.isJumping = true;
        dino.velocity = JUMP_FORCE;
      }

      if ((e.key === "ArrowDown" || e.key === "s") && !dino.isJumping) {
        dino.isDucking = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "s") {
        dinoRef.current.isDucking = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameStarted, gameOver]);

  useEffect(() => {
    draw();
  }, [draw]);

  const startGame = () => {
    dinoRef.current = { y: CANVAS_HEIGHT - GROUND_HEIGHT - DINO_HEIGHT, velocity: 0, isJumping: false, isDucking: false };
    obstaclesRef.current = [];
    speedRef.current = INITIAL_SPEED;
    frameCountRef.current = 0;
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-6 text-lg font-semibold">
        <span className="text-foreground">
          Puntos: <span style={{ color: "#ff00aa" }}>{score}</span>
        </span>
        <span className="text-foreground">
          Record: <span className="text-muted-foreground">{highScore}</span>
        </span>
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
            style={{ backgroundColor: "#ff00aa", color: "#ffffff" }}
          >
            {gameStarted ? "Jugar de Nuevo" : "Iniciar Juego"}
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Espacio/Arriba: saltar | Abajo: agacharse
        </p>
      )}
    </div>
  );
}
