import { useState, useCallback } from 'react';
import type { Board } from '../types/chess';
import { parseFEN, INITIAL_FEN } from '../constants/chess';

export function useChessBoard(initialFEN?: string) {
  const [board, setBoard] = useState<Board>(() => parseFEN(initialFEN || INITIAL_FEN));

  const initializeBoard = useCallback((fen: string) => {
    setBoard(parseFEN(fen));
  }, []);

  const updateBoard = useCallback((newBoard: Board) => {
    setBoard(newBoard);
  }, []);

  return {
    board,
    initializeBoard,
    updateBoard,
  };
}

