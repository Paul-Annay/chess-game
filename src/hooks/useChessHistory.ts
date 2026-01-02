import { useState, useCallback } from 'react';
import type { Move, Board, PieceType } from '../types/chess';
import { generateSAN, generateFEN } from '../utils/notation';

interface UseChessHistoryParams {
  board: Board;
  turn: 'white' | 'black';
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } };
  enPassantTarget: string | null;
  halfmoveClock: number;
}

export function useChessHistory({
  board,
  turn,
  castlingRights,
  enPassantTarget,
  halfmoveClock,
}: UseChessHistoryParams) {
  const [history, setHistory] = useState<Move[]>([]);
  const [fullmoveNumber, setFullmoveNumber] = useState(1);

  const addMove = useCallback((
    from: string,
    to: string,
    piece: PieceType,
    color: 'w' | 'b',
    captured: PieceType | null,
    promotion?: PieceType
  ) => {
    const notation = generateSAN(board, from, to, promotion);
    const fen = generateFEN(board, turn, castlingRights, enPassantTarget, halfmoveClock, fullmoveNumber);
    
    const move: Move = {
      from,
      to,
      piece: piece || null,
      color,
      captured,
      notation,
      fen,
      promotion,
    };
    
    setHistory(prev => [...prev, move]);
    
    if (color === 'b') {
      setFullmoveNumber(prev => prev + 1);
    }
  }, [board, turn, castlingRights, enPassantTarget, halfmoveClock, fullmoveNumber]);

  const undoMove = useCallback((): Move | null => {
    if (history.length === 0) return null;
    
    const lastMove = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    
    if (lastMove.color === 'b') {
      setFullmoveNumber(prev => Math.max(1, prev - 1));
    }
    
    return lastMove;
  }, [history]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setFullmoveNumber(1);
  }, []);

  return {
    history,
    fullmoveNumber,
    addMove,
    undoMove,
    clearHistory,
  };
}

