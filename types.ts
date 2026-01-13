
export enum EntityType {
  PLAYER = 'PLAYER',
  GOOMBA = 'GOOMBA',
  FIREBALL = 'FIREBALL',
  COIN = 'COIN',
  POWERUP = 'POWERUP'
}

export enum TileType {
  EMPTY = 0,
  GROUND = 1,
  BRICK = 2,
  QUESTION = 3,
  PIPE_TOP_LEFT = 4,
  PIPE_TOP_RIGHT = 5,
  PIPE_LEFT = 6,
  PIPE_RIGHT = 7,
  FLAG_POLE = 8
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  type: EntityType;
  pos: Vector2D;
  vel: Vector2D;
  width: number;
  height: number;
  dead?: boolean;
  facingRight: boolean;
  onGround?: boolean;
}

export interface GameState {
  score: number;
  coins: number;
  lives: number;
  gameOver: boolean;
  win: boolean;
  marioStatus: 'small' | 'big' | 'fire';
}
