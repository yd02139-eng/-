
import React from 'react';
import { Position } from '../types';

interface MazeProps {
  maze: number[][];
  playerPosition: Position;
  endPosition: Position;
  hintPath: Position[];
}

const Maze: React.FC<MazeProps> = ({ maze, playerPosition, endPosition, hintPath }) => {
  return (
    <div 
      className="grid gap-0 bg-slate-800 border-4 border-slate-700 shadow-2xl rounded-lg overflow-hidden"
      style={{
        gridTemplateColumns: `repeat(${maze[0].length}, minmax(0, 1fr))`,
        width: 'min(90vw, 500px)',
        aspectRatio: '1/1'
      }}
    >
      {maze.map((row, y) =>
        row.map((cell, x) => {
          const isPlayer = playerPosition.x === x && playerPosition.y === y;
          const isEnd = endPosition.x === x && endPosition.y === y;
          const isHint = hintPath.some(p => p.x === x && p.y === y);
          const isWall = cell === 1;

          let bgColor = 'bg-slate-800';
          if (isWall) bgColor = 'bg-slate-700';
          if (isEnd) bgColor = 'bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.7)]';
          if (isHint && !isPlayer && !isEnd) bgColor = 'bg-cyan-500/30';
          if (isPlayer) bgColor = 'bg-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.8)] z-10';

          return (
            <div
              key={`${x}-${y}`}
              className={`w-full h-full transition-colors duration-200 ${bgColor} relative flex items-center justify-center`}
            >
              {isPlayer && (
                 <div className="w-3/4 h-3/4 bg-yellow-400 rounded-sm"></div>
              )}
              {isEnd && (
                <div className="text-[10px] font-bold text-white uppercase text-center">EXIT</div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default Maze;
