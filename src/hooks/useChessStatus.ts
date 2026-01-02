import { useMemo } from 'react';
import type { Board, PieceColor, CheckStatus } from '../types/chess';
import { isKingInCheck, getLegalMovesForPiece, filterLegalMoves } from '../utils/chessLogic';
import { indicesToSquare } from '../constants/chess';

interface UseChessStatusParams {
  board: Board;
  turn: 'white' | 'black';
  enPassantTarget: string | null;
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } };
}

export function useChessStatus({ board, turn, enPassantTarget, castlingRights }: UseChessStatusParams): CheckStatus {
  const checkStatus = useMemo(() => {
    const currentColor: PieceColor = turn === 'white' ? 'w' : 'b';
    const isCheck = isKingInCheck(board, currentColor);
    
    // Find king square
    let kingSquare: string | null = null;
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        if (piece.type === 'k' && piece.color === currentColor) {
          kingSquare = indicesToSquare(rank, file);
          break;
        }
      }
      if (kingSquare) break;
    }
    
    // Check for checkmate/stalemate by finding any legal move
    let hasLegalMove = false;
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        if (piece.type && piece.color === currentColor) {
          const square = indicesToSquare(rank, file);
          const possibleMoves = getLegalMovesForPiece(
            board,
            square,
            piece.type,
            piece.color,
            enPassantTarget,
            castlingRights
          );
          const legalMoves = filterLegalMoves(
            board,
            square,
            possibleMoves,
            piece.color,
            enPassantTarget,
            castlingRights
          );
          if (legalMoves.length > 0) {
            hasLegalMove = true;
            break;
          }
        }
      }
      if (hasLegalMove) break;
    }
    
    const isCheckmate = isCheck && !hasLegalMove;
    const isStalemate = !isCheck && !hasLegalMove;
    
    return {
      isCheck,
      isCheckmate,
      isStalemate,
      kingSquare,
    };
  }, [board, turn, enPassantTarget, castlingRights]);

  return checkStatus;
}

