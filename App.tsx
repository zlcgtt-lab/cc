
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  EntityType, 
  TileType, 
  Entity, 
  GameState, 
  Vector2D 
} from './types';
import { 
  TILE_SIZE, 
  GRAVITY, 
  JUMP_FORCE, 
  MOVE_SPEED, 
  FIREBALL_SPEED, 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT,
  // Fixed: Imported COLORS which was missing in this file
  COLORS
} from './constants';
import { drawTile, drawEntity } from './components/SpriteRenderer';
import { getMarioTip } from './services/geminiService';

// Initial Level Map (Simple 1-1 Fragment)
const INITIAL_MAP: TileType[][] = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,2,3,2,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,5,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    coins: 0,
    lives: 3,
    gameOver: false,
    win: false,
    marioStatus: 'fire'
  });
  const [tip, setTip] = useState("Press Arrow keys to Move, Space to Shoot!");
  const [cameraX, setCameraX] = useState(0);

  // Use refs for engine values to avoid React re-render overhead
  const playerRef = useRef<Entity>({
    id: 'mario',
    type: EntityType.PLAYER,
    pos: { x: 50, y: 300 },
    vel: { x: 0, y: 0 },
    width: 32,
    height: 32,
    facingRight: true,
    onGround: false
  });

  const entitiesRef = useRef<Entity[]>([
    { id: 'g1', type: EntityType.GOOMBA, pos: { x: 400, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
    { id: 'g2', type: EntityType.GOOMBA, pos: { x: 600, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
    { id: 'g3', type: EntityType.GOOMBA, pos: { x: 800, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
    { id: 'c1', type: EntityType.COIN, pos: { x: 300, y: 300 }, vel: { x: 0, y: 0 }, width: 16, height: 16, facingRight: true },
  ]);

  const keys = useRef<{ [key: string]: boolean }>({});
  const frameRef = useRef(0);

  // Tip Refresher
  useEffect(() => {
    const interval = setInterval(async () => {
      const newTip = await getMarioTip(gameState.score, gameState.coins);
      setTip(newTip);
    }, 15000);
    return () => clearInterval(interval);
  }, [gameState.score, gameState.coins]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keys.current[e.code] = true;
    if (e.code === 'Space' && gameState.marioStatus === 'fire') {
      const p = playerRef.current;
      entitiesRef.current.push({
        id: `fire-${Date.now()}`,
        type: EntityType.FIREBALL,
        pos: { x: p.pos.x + (p.facingRight ? 32 : -16), y: p.pos.y + 10 },
        vel: { x: p.facingRight ? FIREBALL_SPEED : -FIREBALL_SPEED, y: 2 },
        width: 12,
        height: 12,
        facingRight: p.facingRight
      });
    }
  }, [gameState.marioStatus]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keys.current[e.code] = false;
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Main Game Loop
  useEffect(() => {
    const loop = () => {
      if (gameState.gameOver || gameState.win) return;

      const player = playerRef.current;
      const map = INITIAL_MAP;

      // Input handling
      if (keys.current['ArrowRight']) {
        player.vel.x = MOVE_SPEED;
        player.facingRight = true;
      } else if (keys.current['ArrowLeft']) {
        player.vel.x = -MOVE_SPEED;
        player.facingRight = false;
      } else {
        player.vel.x = 0;
      }

      if (keys.current['ArrowUp'] && player.onGround) {
        player.vel.y = JUMP_FORCE;
        player.onGround = false;
      }

      // Gravity
      player.vel.y += GRAVITY;

      // Update positions
      player.pos.x += player.vel.x;
      player.pos.y += player.vel.y;

      // Collision Detection: Tiles
      const checkTileCollision = (p: Entity) => {
        const left = Math.floor(p.pos.x / TILE_SIZE);
        const right = Math.floor((p.pos.x + p.width - 1) / TILE_SIZE);
        const top = Math.floor(p.pos.y / TILE_SIZE);
        const bottom = Math.floor((p.pos.y + p.height - 1) / TILE_SIZE);

        p.onGround = false;

        // Simple bounding box checks
        for (let r = top; r <= bottom; r++) {
          for (let c = left; c <= right; c++) {
            const tile = map[r]?.[c];
            // Fixed: Removed tile truthiness check that overlapped with TileType.EMPTY (0) 
            // and removed non-existent TileType.COIN check.
            if (tile !== undefined && tile !== TileType.EMPTY) {
              // Resolve vertical
              if (p.vel.y > 0) {
                p.pos.y = r * TILE_SIZE - p.height;
                p.vel.y = 0;
                p.onGround = true;
              } else if (p.vel.y < 0) {
                p.pos.y = (r + 1) * TILE_SIZE;
                p.vel.y = 0;
              }
              // Resolve horizontal
              if (p.vel.x > 0) {
                p.pos.x = c * TILE_SIZE - p.width;
              } else if (p.vel.x < 0) {
                p.pos.x = (c + 1) * TILE_SIZE;
              }
              
              if (tile === TileType.FLAG_POLE) {
                setGameState(prev => ({ ...prev, win: true }));
              }
            }
          }
        }
      };

      checkTileCollision(player);

      // Camera Follow
      if (player.pos.x > CANVAS_WIDTH / 2) {
        setCameraX(player.pos.x - CANVAS_WIDTH / 2);
      }

      // Update other entities
      const nextEntities = entitiesRef.current.filter(e => !e.dead).map(e => {
        if (e.type === EntityType.GOOMBA) {
          e.pos.x += e.vel.x;
          // Simple reverse on boundary (placeholder logic)
          if (e.pos.x < 0 || e.pos.x > 3000) e.vel.x *= -1;
        } else if (e.type === EntityType.FIREBALL) {
          e.pos.x += e.vel.x;
          e.pos.y += e.vel.y;
          e.vel.y += GRAVITY * 0.5;
          if (e.pos.y > 384) e.vel.y = -4; // Bounce
          if (e.pos.x > player.pos.x + 800 || e.pos.x < player.pos.x - 800) e.dead = true;
        }
        return e;
      });

      // Collision: Player vs Entities
      nextEntities.forEach(e => {
        const collision = (
          player.pos.x < e.pos.x + e.width &&
          player.pos.x + player.width > e.pos.x &&
          player.pos.y < e.pos.y + e.height &&
          player.pos.y + player.height > e.pos.y
        );

        if (collision) {
          if (e.type === EntityType.GOOMBA) {
            if (player.vel.y > 0 && player.pos.y < e.pos.y) {
              e.dead = true;
              player.vel.y = -8;
              setGameState(prev => ({ ...prev, score: prev.score + 100 }));
            } else {
              setGameState(prev => ({ ...prev, gameOver: true }));
            }
          } else if (e.type === EntityType.COIN) {
            e.dead = true;
            setGameState(prev => ({ ...prev, coins: prev.coins + 1, score: prev.score + 200 }));
          }
        }

        // Fireball vs Goomba
        if (e.type === EntityType.FIREBALL) {
          nextEntities.forEach(target => {
            if (target.type === EntityType.GOOMBA) {
              if (
                e.pos.x < target.pos.x + target.width &&
                e.pos.x + e.width > target.pos.x &&
                e.pos.y < target.pos.y + target.height &&
                e.pos.y + e.height > target.pos.y
              ) {
                target.dead = true;
                e.dead = true;
                setGameState(prev => ({ ...prev, score: prev.score + 100 }));
              }
            }
          });
        }
      });

      entitiesRef.current = nextEntities;

      // Death by falling
      if (player.pos.y > CANVAS_HEIGHT) {
        setGameState(prev => ({ ...prev, gameOver: true }));
      }

      // Draw
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.save();
        ctx.translate(-cameraX, 0);

        // Draw Background
        ctx.fillStyle = COLORS.SKY;
        ctx.fillRect(cameraX, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw Tiles
        map.forEach((row, r) => {
          row.forEach((tile, c) => {
            if (tile !== TileType.EMPTY) {
              drawTile(ctx, tile, c * TILE_SIZE, r * TILE_SIZE);
            }
          });
        });

        // Draw Entities
        drawEntity(ctx, player, gameState.marioStatus, frameRef.current);
        entitiesRef.current.forEach(e => {
          drawEntity(ctx, e, '', frameRef.current);
        });

        ctx.restore();
      }

      frameRef.current++;
      requestAnimationFrame(loop);
    };

    const requestId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestId);
  }, [gameState.gameOver, gameState.win, cameraX, gameState.marioStatus]);

  const restart = () => {
    setGameState({
      score: 0,
      coins: 0,
      lives: 3,
      gameOver: false,
      win: false,
      marioStatus: 'fire'
    });
    playerRef.current = {
      id: 'mario',
      type: EntityType.PLAYER,
      pos: { x: 50, y: 300 },
      vel: { x: 0, y: 0 },
      width: 32,
      height: 32,
      facingRight: true,
      onGround: false
    };
    entitiesRef.current = [
      { id: 'g1', type: EntityType.GOOMBA, pos: { x: 400, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
      { id: 'g2', type: EntityType.GOOMBA, pos: { x: 600, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
      { id: 'g3', type: EntityType.GOOMBA, pos: { x: 800, y: 352 }, vel: { x: -1, y: 0 }, width: 32, height: 32, facingRight: false },
      { id: 'c1', type: EntityType.COIN, pos: { x: 300, y: 300 }, vel: { x: 0, y: 0 }, width: 16, height: 16, facingRight: true },
    ];
    setCameraX(0);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-900 text-white p-4">
      {/* HUD */}
      <div className="w-full max-w-[800px] flex justify-between mb-4 text-sm md:text-xl font-bold tracking-wider">
        <div>
          <p>MARIO</p>
          <p>{String(gameState.score).padStart(6, '0')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-6 bg-yellow-400 border-2 border-white rounded-full"></div>
          <p>x {String(gameState.coins).padStart(2, '0')}</p>
        </div>
        <div>
          <p>WORLD</p>
          <p>1-1</p>
        </div>
        <div>
          <p>TIME</p>
          <p>400</p>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative border-4 border-white rounded-lg shadow-2xl overflow-hidden bg-sky-400">
        <canvas 
          ref={canvasRef} 
          width={CANVAS_WIDTH} 
          height={CANVAS_HEIGHT}
          className="block"
        />

        {/* Game Over Overlay */}
        {gameState.gameOver && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center animate-in fade-in duration-500">
            <h1 className="text-4xl font-bold mb-6 text-red-500">GAME OVER</h1>
            <button 
              onClick={restart}
              className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-neutral-200 transition-colors"
            >
              PLAY AGAIN
            </button>
          </div>
        )}

        {/* Win Overlay */}
        {gameState.win && (
          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center animate-in zoom-in duration-500">
            <h1 className="text-4xl font-bold mb-6 text-yellow-400">COURSE CLEAR!</h1>
            <p className="mb-4">Score: {gameState.score}</p>
            <button 
              onClick={restart}
              className="px-8 py-3 bg-yellow-400 text-black font-bold rounded-full hover:bg-yellow-300 transition-colors"
            >
              NEXT WORLD
            </button>
          </div>
        )}
      </div>

      {/* Gemini Tip Box */}
      <div className="mt-6 p-4 max-w-[800px] w-full bg-neutral-800 border-l-4 border-yellow-500 rounded-r-lg shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex-shrink-0 bg-red-500 rounded-full border-2 border-white animate-bounce"></div>
          <div>
            <p className="text-xs text-neutral-400 uppercase font-bold mb-1">Mushroom Kingdom Insight</p>
            <p className="text-sm italic">"{tip}"</p>
          </div>
        </div>
      </div>

      {/* Controls Hint */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs opacity-50">
        <div className="flex flex-col items-center">
          <kbd className="px-2 py-1 bg-neutral-700 rounded border border-neutral-600 mb-1">↑</kbd>
          <span>JUMP</span>
        </div>
        <div className="flex flex-col items-center">
          <kbd className="px-2 py-1 bg-neutral-700 rounded border border-neutral-600 mb-1">← →</kbd>
          <span>MOVE</span>
        </div>
        <div className="flex flex-col items-center">
          <kbd className="px-2 py-1 bg-neutral-700 rounded border border-neutral-600 mb-1">SPACE</kbd>
          <span>FIREBALL</span>
        </div>
        <div className="flex flex-col items-center">
          <kbd className="px-2 py-1 bg-neutral-700 rounded border border-neutral-600 mb-1">ESC</kbd>
          <span>PAUSE</span>
        </div>
      </div>
    </div>
  );
};

export default App;
