import { useCallback } from 'react';
import type { Board, PieceColor, GameState, PieceType } from '../types/chess';
import { selectBestMove } from '../utils/aiEngine';

interface UseChessAIParams {
  board: Board;
  gameState: GameState;
  makeMove: (from: string, to: string, promotion?: PieceType) => boolean;
}

export function useChessAI({ board, gameState, makeMove }: UseChessAIParams) {
  const makeAIMove = useCallback((aiColor: PieceColor): boolean => {
    if (!aiColor) return false;
    
    const bestMove = selectBestMove(board, aiColor, gameState, 3);
    
    if (!bestMove) return false;
    
    return makeMove(bestMove.from, bestMove.to, bestMove.promotion);
  }, [board, gameState, makeMove]);

  return {
    makeAIMove,
  };
}

