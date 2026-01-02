import type { PieceType, PieceColor, Board } from '../types/chess';

// Unicode chess symbols
export const PIECE_SYMBOLS: Record<string, string> = {
  'wp': '♙', // white pawn
  'wr': '♖', // white rook
  'wn': '♘', // white knight
  'wb': '♗', // white bishop
  'wq': '♕', // white queen
  'wk': '♔', // white king
  'bp': '♟', // black pawn
  'br': '♜', // black rook
  'bn': '♞', // black knight
  'bb': '♝', // black bishop
  'bq': '♛', // black queen
  'bk': '♚', // black king
};

// Initial FEN position
export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// Square coordinates (algebraic notation)
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Convert algebraic notation to array indices
export function squareToIndices(square: string): [number, number] {
  const file = square[0];
  const rank = square[1];
  const fileIndex = FILES.indexOf(file);
  const rankIndex = RANKS.indexOf(rank);
  return [rankIndex, fileIndex];
}

// Convert array indices to algebraic notation
export function indicesToSquare(rank: number, file: number): string {
  return FILES[file] + RANKS[rank];
}

// Parse FEN string to board
export function parseFEN(fen: string): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null).map(() => ({
    type: null,
    color: null,
    position: '',
  })));

  const parts = fen.split(' ');
  const position = parts[0];
  const rows = position.split('/');

  for (let rank = 0; rank < 8; rank++) {
    let file = 0;
    const row = rows[rank];
    
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      
      if (char >= '1' && char <= '8') {
        // Empty squares
        const emptyCount = parseInt(char);
        for (let j = 0; j < emptyCount; j++) {
          board[rank][file] = {
            type: null,
            color: null,
            position: indicesToSquare(rank, file),
          };
          file++;
        }
      } else {
        // Piece
        const lowerChar = char.toLowerCase();
        const pieceColor = (char === char.toUpperCase() ? 'w' : 'b') as PieceColor;
        let pieceType: PieceType = null;
        
        if (lowerChar === 'p') pieceType = 'p';
        else if (lowerChar === 'r') pieceType = 'r';
        else if (lowerChar === 'n') pieceType = 'n';
        else if (lowerChar === 'b') pieceType = 'b';
        else if (lowerChar === 'q') pieceType = 'q';
        else if (lowerChar === 'k') pieceType = 'k';
        
        if (pieceType) {
          board[rank][file] = {
            type: pieceType,
            color: pieceColor,
            position: indicesToSquare(rank, file),
          };
        }
        file++;
      }
    }
  }

  return board;
}

// Get piece symbol
export function getPieceSymbol(type: PieceType, color: PieceColor): string {
  if (!type || !color) return '';
  const key = `${color}${type}`;
  return PIECE_SYMBOLS[key] || '';
}

// Piece values for material calculation
export const PIECE_VALUES: Record<Exclude<PieceType, null>, number> = {
  'p': 1,
  'n': 3,
  'b': 3,
  'r': 5,
  'q': 9,
  'k': 0,
};

