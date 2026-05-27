import type { Game } from "@/app/page";

interface GameCardProps {
  game: Game;
  onClick: () => void;
}

export function GameCard({ game, onClick }: GameCardProps) {
  return (
    <button
      onClick={onClick}
      className="group relative bg-card border border-border rounded-2xl p-4 md:p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1 text-left"
    >
      <div
        className="w-12 h-12 md:w-16 md:h-16 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
        style={{ backgroundColor: `${game.color}20` }}
      >
        <span
          className="text-2xl md:text-3xl font-bold"
          style={{ color: game.color }}
        >
          {game.icon}
        </span>
      </div>
      
      <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
        {game.title}
      </h3>
      <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">
        {game.description}
      </p>
      
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${game.color}10 0%, transparent 70%)`,
        }}
      />
    </button>
  );
}
