import { useMemo } from 'react';
import type { Board, PieceType } from '../types/chess';
import { generateFEN } from '../utils/notation';

interface UseChessDrawParams {
  board: Board;
  turn: 'white' | 'black';
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } };
  enPassantTarget: string | null;
  halfmoveClock: number;
  positionHistory: string[];
}

export function useChessDraw({
  board,
  turn,
  castlingRights,
  enPassantTarget,
  halfmoveClock,
  positionHistory,
}: UseChessDrawParams) {
  const drawStatus = useMemo(() => {
    // 50-move rule
    const is50MoveRule = halfmoveClock >= 50;
    
    // 3-fold repetition
    const currentFEN = generateFEN(board, turn, castlingRights, enPassantTarget, halfmoveClock, 1);
    const positionFEN = currentFEN.split(' ').slice(0, 4).join(' '); // Exclude move counters
    const repetitionCount = positionHistory.filter(fen => {
      const pos = fen.split(' ').slice(0, 4).join(' ');
      return pos === positionFEN;
    }).length;
    const isThreeFoldRepetition = repetitionCount >= 2; // Current position + 2 previous = 3 total
    
    // Insufficient material
    const whitePieces: PieceType[] = [];
    const blackPieces: PieceType[] = [];
    
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const piece = board[rank][file];
        if (piece.type && piece.color === 'w') {
          whitePieces.push(piece.type);
        } else if (piece.type && piece.color === 'b') {
          blackPieces.push(piece.type);
        }
      }
    }
    
    const isInsufficientMaterial = checkInsufficientMaterial(whitePieces, blackPieces);
    
    return {
      is50MoveRule,
      isThreeFoldRepetition,
      isInsufficientMaterial,
      isDraw: is50MoveRule || isThreeFoldRepetition || isInsufficientMaterial,
    };
  }, [board, turn, castlingRights, enPassantTarget, halfmoveClock, positionHistory]);

  return drawStatus;
}

function checkInsufficientMaterial(whitePieces: PieceType[], blackPieces: PieceType[]): boolean {
  // King vs King
  if (whitePieces.length === 1 && blackPieces.length === 1) {
    return true;
  }
  
  // King + Knight vs King
  if (whitePieces.length === 2 && whitePieces.includes('n') && blackPieces.length === 1) {
    return true;
  }
  if (blackPieces.length === 2 && blackPieces.includes('n') && whitePieces.length === 1) {
    return true;
  }
  
  // King + Bishop vs King
  if (whitePieces.length === 2 && whitePieces.includes('b') && blackPieces.length === 1) {
    return true;
  }
  if (blackPieces.length === 2 && blackPieces.includes('b') && whitePieces.length === 1) {
    return true;
  }
  
  // King + Bishop vs King + Bishop (same color bishops)
  // This is more complex and would require checking bishop colors
  // For simplicity, we'll consider it insufficient if both sides only have bishops
  
  return false;
}

