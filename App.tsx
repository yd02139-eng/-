
import React, { useState, useEffect, useCallback, useRef } from 'react';
import SplitText from './components/SplitText';
import Maze from './components/Maze';
import { generateMaze } from './utils/mazeGenerator';
import { getAIHint } from './services/geminiService';
import { Position, GameState, AIAdvice } from './types';

const GRID_SIZE = 19; 

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    maze: [],
    playerPosition: { x: 1, y: 1 },
    startPosition: { x: 1, y: 1 },
    endPosition: { x: GRID_SIZE - 2, y: GRID_SIZE - 2 },
    difficulty: 'HARD',
    moves: 0,
    timer: 0,
    status: 'IDLE',
    hintPath: [],
  });

  const [aiAdvice, setAIAdvice] = useState<string>("");
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleAnimationComplete = () => {
    console.log('Title animation sequence finished.');
  };

  const initGame = useCallback(() => {
    const maze = generateMaze(GRID_SIZE, GRID_SIZE);
    setGameState(prev => ({
      ...prev,
      maze,
      playerPosition: { x: 1, y: 1 },
      moves: 0,
      timer: 0,
      status: 'PLAYING',
      hintPath: [],
    }));
    setAIAdvice("");
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setGameState(prev => ({ ...prev, timer: prev.timer + 1 }));
    }, 1000);
  }, []);

  const handleWin = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState(prev => ({ ...prev, status: 'WON' }));
  }, []);

  const movePlayer = useCallback((dx: number, dy: number) => {
    setGameState(prev => {
      if (prev.status !== 'PLAYING') return prev;

      const newX = prev.playerPosition.x + dx;
      const newY = prev.playerPosition.y + dy;

      if (
        newX >= 0 && newX < GRID_SIZE &&
        newY >= 0 && newY < GRID_SIZE &&
        prev.maze[newY][newX] === 0
      ) {
        const newState = {
          ...prev,
          playerPosition: { x: newX, y: newY },
          moves: prev.moves + 1
        };

        if (newX === prev.endPosition.x && newY === prev.endPosition.y) {
          setTimeout(handleWin, 0);
        }

        return newState;
      }
      return prev;
    });
  }, [handleWin]);

  const requestAIHint = async () => {
    if (gameState.status !== 'PLAYING' || isLoadingAI) return;
    setIsLoadingAI(true);
    try {
      const advice: AIAdvice = await getAIHint(
        gameState.maze, 
        gameState.playerPosition, 
        gameState.endPosition
      );
      setGameState(prev => ({ ...prev, hintPath: advice.path }));
      setAIAdvice(advice.reasoning);
    } catch (e) {
      setAIAdvice("AI 연결 실패. 직감을 믿으세요.");
    } finally {
      setIsLoadingAI(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': movePlayer(0, -1); break;
        case 'ArrowDown': case 's': case 'S': movePlayer(0, 1); break;
        case 'ArrowLeft': case 'a': case 'A': movePlayer(-1, 0); break;
        case 'ArrowRight': case 'd': case 'D': movePlayer(1, 0); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-blue-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-yellow-600 rounded-full blur-[150px]"></div>
      </div>

      <div className="mb-8 text-center z-10">
        {gameState.status === 'IDLE' ? (
          <SplitText
            text="미로 러너 : AI"
            className="text-5xl md:text-7xl font-black text-yellow-400 tracking-tighter"
            delay={100}
            duration={0.8}
            from={{ opacity: 0, y: 50 }}
            to={{ opacity: 1, y: 0 }}
            onLetterAnimationComplete={handleAnimationComplete}
          />
        ) : (
          <h1 className="text-5xl md:text-7xl font-black text-yellow-400 tracking-tighter">
            미로 러너 : AI
          </h1>
        )}
        <p className="text-slate-400 mt-3 font-medium text-lg">
          최단 경로를 찾아 탈출하세요.
        </p>
      </div>

      <div className="relative z-10">
        {gameState.status === 'IDLE' ? (
          <div className="w-80 h-80 bg-slate-800/60 backdrop-blur-xl border-4 border-slate-700 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-8 text-center transition-all hover:border-yellow-500/50">
            <div className="mb-8">
              <div className="w-20 h-20 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto shadow-[0_0_15px_rgba(234,179,8,0.3)]"></div>
              <p className="text-slate-400 font-mono tracking-widest text-xs uppercase">System Ready</p>
            </div>
            <button 
              onClick={initGame}
              className="px-10 py-4 bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-black rounded-full transition-all transform hover:scale-110 active:scale-95 shadow-xl shadow-yellow-500/30"
            >
              게임 시작하기
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6">
            <Maze 
              maze={gameState.maze} 
              playerPosition={gameState.playerPosition} 
              endPosition={gameState.endPosition}
              hintPath={gameState.hintPath}
            />

            {gameState.status === 'WON' && (
              <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center z-50 p-8 rounded-2xl animate-in fade-in zoom-in duration-500">
                <h2 className="text-6xl font-black text-green-400 mb-2 drop-shadow-sm">탈출 성공</h2>
                <p className="text-slate-300 mb-8 font-mono text-lg">임무 완료 시간: {formatTime(gameState.timer)}</p>
                <button 
                  onClick={initGame}
                  className="px-10 py-4 bg-green-500 hover:bg-green-400 text-slate-900 font-black rounded-full transition-all transform hover:scale-110 shadow-lg"
                >
                  새로운 임무 시작
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-4 md:gap-12 z-10 w-full max-w-2xl px-4">
        <div className="text-center bg-slate-800/40 backdrop-blur-sm p-4 rounded-xl border border-slate-700 min-w-[120px]">
          <p className="text-[10px] text-slate-500 uppercase font-black mb-1 tracking-widest">이동 횟수</p>
          <p className="text-3xl font-mono text-white">{gameState.moves.toString().padStart(3, '0')}</p>
        </div>
        <div className="text-center bg-slate-800/40 backdrop-blur-sm p-4 rounded-xl border border-slate-700 min-w-[120px]">
          <p className="text-[10px] text-slate-500 uppercase font-black mb-1 tracking-widest">경과 시간</p>
          <p className="text-3xl font-mono text-cyan-400">{formatTime(gameState.timer)}</p>
        </div>
        <div className="text-center bg-slate-800/40 backdrop-blur-sm p-4 rounded-xl border border-slate-700 min-w-[120px]">
          <p className="text-[10px] text-slate-500 uppercase font-black mb-1 tracking-widest">난이도</p>
          <p className="text-3xl font-mono text-red-500">{gameState.difficulty}</p>
        </div>
      </div>

      <div className="mt-8 w-full max-w-xl z-10">
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-5 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
              <h3 className="text-xs font-black tracking-widest text-cyan-400 uppercase">만든사람: 유진</h3>
            </div>
            <button 
              onClick={requestAIHint}
              disabled={gameState.status !== 'PLAYING' || isLoadingAI}
              className="text-[11px] font-black px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-lg uppercase transition-all hover:scale-105 disabled:opacity-30 disabled:hover:scale-100"
            >
              {isLoadingAI ? '분석 중...' : '경로 통찰 요청'}
            </button>
          </div>
          <div className="min-h-[70px] flex items-center justify-center border-t border-slate-700/50 pt-4">
            {isLoadingAI ? (
               <div className="flex gap-3">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
            ) : (
              <p className="text-sm text-slate-300 font-medium text-center leading-relaxed">
                {aiAdvice || "전술 스캔 준비 완료. 명령을 대기 중입니다."}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 text-slate-500 text-[11px] font-black tracking-[0.2em] flex gap-6 uppercase">
        <span className="hover:text-slate-400 transition-colors cursor-default">WASD / 방향키 이동</span>
        <span className="opacity-30">•</span>
        <span className="hover:text-slate-400 transition-colors cursor-default">ESC 일시정지</span>
      </div>
    </div>
  );
};

export default App;
