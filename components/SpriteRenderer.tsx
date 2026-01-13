
import React from 'react';
import { Entity, EntityType, TileType } from '../types';
// Fixed: Imported TILE_SIZE and COLORS from constants.ts where they are defined
import { TILE_SIZE, COLORS } from '../constants';

export const drawTile = (ctx: CanvasRenderingContext2D, type: TileType, x: number, y: number) => {
  switch (type) {
    case TileType.GROUND:
      ctx.fillStyle = COLORS.GROUND;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
      break;
    case TileType.BRICK:
      ctx.fillStyle = COLORS.BRICK;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
      // Detail lines
      ctx.beginPath();
      ctx.moveTo(x, y + TILE_SIZE/2); ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE/2);
      ctx.moveTo(x + TILE_SIZE/2, y); ctx.lineTo(x + TILE_SIZE/2, y + TILE_SIZE/2);
      ctx.stroke();
      break;
    case TileType.QUESTION:
      ctx.fillStyle = COLORS.QUESTION;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px Arial';
      ctx.fillText('?', x + 8, y + 24);
      break;
    case TileType.PIPE_TOP_LEFT:
    case TileType.PIPE_TOP_RIGHT:
    case TileType.PIPE_LEFT:
    case TileType.PIPE_RIGHT:
      ctx.fillStyle = COLORS.PIPE;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = '#000';
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
      break;
    case TileType.FLAG_POLE:
      ctx.fillStyle = '#ccc';
      ctx.fillRect(x + 12, y, 8, TILE_SIZE);
      break;
  }
};

export const drawEntity = (ctx: CanvasRenderingContext2D, entity: Entity, marioStatus: string, frame: number) => {
  const { pos, width, height, type, facingRight } = entity;
  
  ctx.save();
  if (!facingRight) {
    ctx.scale(-1, 1);
    ctx.translate(-pos.x * 2 - width, 0);
  }

  if (type === EntityType.PLAYER) {
    // Basic Refined Mario Shape
    ctx.fillStyle = marioStatus === 'fire' ? '#fff' : '#f00'; // Hat/Shirt
    ctx.fillRect(pos.x, pos.y, width, height * 0.4);
    ctx.fillStyle = '#00f'; // Overalls
    ctx.fillRect(pos.x, pos.y + height * 0.4, width, height * 0.4);
    ctx.fillStyle = '#fb9'; // Face
    ctx.fillRect(pos.x + (facingRight ? width * 0.2 : 0), pos.y + height * 0.1, width * 0.6, height * 0.2);
    ctx.fillStyle = '#000'; // Eyes/Shoes
    ctx.fillRect(pos.x + 2, pos.y + height - 6, width - 4, 6);
  } else if (type === EntityType.GOOMBA) {
    ctx.fillStyle = '#8b4513'; // Mushroom body
    ctx.beginPath();
    ctx.arc(pos.x + width/2, pos.y + height/2, width/2, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d2b48c'; // Bottom
    ctx.fillRect(pos.x + 4, pos.y + height/2, width - 8, height/2);
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(pos.x + 8, pos.y + 10, 4, 4);
    ctx.fillRect(pos.x + 20, pos.y + 10, 4, 4);
  } else if (type === EntityType.FIREBALL) {
    ctx.fillStyle = '#ff4500';
    ctx.beginPath();
    ctx.arc(pos.x + width/2, pos.y + height/2, width/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(pos.x + width/2, pos.y + height/2, width/4, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === EntityType.COIN) {
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.ellipse(pos.x + width/2, pos.y + height/2, width/4, height/2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  ctx.restore();
};
