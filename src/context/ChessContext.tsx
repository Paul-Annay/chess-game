import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { ChessContextValue } from '../types/chess';
import { useChessGame } from '../hooks/useChessGame';

const ChessContext = createContext<ChessContextValue | undefined>(undefined);

export function ChessProvider({ children }: { children: ReactNode }) {
  const { 
    gameState, 
    makeMove, 
    selectSquare, 
    resetGame, 
    undoMove, 
    drawStatus,
    gameMode,
    playerColor,
    setGameMode,
    setPlayerColor,
    isAITurn,
  } = useChessGame();
  const [isBoardFlipped, setIsBoardFlipped] = useState(false);

  const flipBoard = () => {
    setIsBoardFlipped(prev => !prev);
  };

  const value: ChessContextValue = {
    gameState: { ...gameState, drawStatus },
    makeMove,
    selectSquare,
    resetGame,
    undoMove,
    flipBoard,
    isBoardFlipped,
    gameMode,
    playerColor,
    setGameMode,
    setPlayerColor,
    isAITurn,
  };

  return (
    <ChessContext.Provider value={value}>
      {children}
    </ChessContext.Provider>
  );
}

export function useChessContext() {
  const context = useContext(ChessContext);
  if (context === undefined) {
    throw new Error('useChessContext must be used within a ChessProvider');
  }
  return context;
}

