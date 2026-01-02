import { useCallback } from 'react';
import type { Board, PieceType } from '../types/chess';
import { getLegalMovesForPiece, filterLegalMoves, executeMove } from '../utils/chessLogic';
import { squareToIndices } from '../constants/chess';

interface UseChessMovesParams {
  board: Board;
  enPassantTarget: string | null;
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } };
  updateBoard: (board: Board) => void;
}

export function useChessMoves({ board, enPassantTarget, castlingRights, updateBoard }: UseChessMovesParams) {
  const getLegalMoves = useCallback((square: string): string[] => {
    const [rank, file] = squareToIndices(square);
    
    if (rank < 0 || rank >= 8 || file < 0 || file >= 8) return [];
    
    const piece = board[rank][file];
    if (!piece.type || !piece.color) return [];

    const possibleMoves = getLegalMovesForPiece(
      board,
      square,
      piece.type,
      piece.color,
      enPassantTarget,
      castlingRights
    );

    return filterLegalMoves(
      board,
      square,
      possibleMoves,
      piece.color,
      enPassantTarget,
      castlingRights
    );
  }, [board, enPassantTarget, castlingRights]);

  const makeMove = useCallback((from: string, to: string, promotion?: PieceType): { success: boolean; captured: PieceType | null } => {
    const legalMoves = getLegalMoves(from);
    if (!legalMoves.includes(to)) {
      return { success: false, captured: null };
    }

    const { newBoard, captured } = executeMove(board, from, to, promotion);
    updateBoard(newBoard);

    return { success: true, captured };
  }, [board, getLegalMoves, updateBoard]);

  return {
    getLegalMoves,
    makeMove,
  };
}

