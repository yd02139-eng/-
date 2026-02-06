
export type CellType = 'path' | 'wall' | 'start' | 'end' | 'player' | 'hint';

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  maze: number[][];
  playerPosition: Position;
  startPosition: Position;
  endPosition: Position;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  moves: number;
  timer: number;
  status: 'IDLE' | 'PLAYING' | 'WON' | 'LOST';
  hintPath: Position[];
}

export interface AIAdvice {
  path: Position[];
  reasoning: string;
}
