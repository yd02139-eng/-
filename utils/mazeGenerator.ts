
import { Position } from '../types';

export const generateMaze = (width: number, height: number): number[][] => {
  // 1 is wall, 0 is path
  const maze: number[][] = Array.from({ length: height }, () => Array(width).fill(1));

  const stack: Position[] = [];
  const start: Position = { x: 1, y: 1 };
  maze[start.y][start.x] = 0;
  stack.push(start);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(current, maze, width, height);

    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      // Remove wall between current and next
      maze[current.y + (next.y - current.y) / 2][current.x + (next.x - current.x) / 2] = 0;
      maze[next.y][next.x] = 0;
      stack.push(next);
    } else {
      stack.pop();
    }
  }

  return maze;
};

const getUnvisitedNeighbors = (pos: Position, maze: number[][], w: number, h: number): Position[] => {
  const neighbors: Position[] = [];
  const directions = [
    { x: 0, y: -2 }, // Up
    { x: 0, y: 2 },  // Down
    { x: -2, y: 0 }, // Left
    { x: 2, y: 0 },  // Right
  ];

  for (const dir of directions) {
    const nx = pos.x + dir.x;
    const ny = pos.y + dir.y;
    if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && maze[ny][nx] === 1) {
      neighbors.push({ x: nx, y: ny });
    }
  }

  return neighbors;
};
