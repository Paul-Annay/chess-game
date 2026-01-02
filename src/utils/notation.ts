import type { Board, PieceType, PieceColor } from '../types/chess';
import { squareToIndices, indicesToSquare, FILES } from '../constants/chess';
import { getLegalMovesForPiece } from './chessLogic';

// Piece notation mapping
const PIECE_NOTATION: Record<Exclude<PieceType, null>, string> = {
  'k': 'K',
  'q': 'Q',
  'r': 'R',
  'b': 'B',
  'n': 'N',
  'p': '',
};

// Generate SAN notation for a move
export function generateSAN(
  board: Board,
  from: string,
  to: string,
  promotion?: PieceType
): string {
  const [fromRank, fromFile] = squareToIndices(from);
  const [toRank, toFile] = squareToIndices(to);
  const piece = board[fromRank][fromFile];
  
  if (!piece.type || !piece.color) return '';
  
  let notation = '';
  
  // Handle castling
  if (piece.type === 'k' && Math.abs(toFile - fromFile) === 2) {
    return toFile > fromFile ? 'O-O' : 'O-O-O';
  }
  
  // Piece notation (except pawns)
  if (piece.type !== 'p') {
    notation += PIECE_NOTATION[piece.type as Exclude<PieceType, null>];
  }
  
  // Disambiguation for pieces that can move to the same square
  if (piece.type !== 'p' && piece.type !== 'k') {
    const ambiguous = findAmbiguousPieces(board, piece.type, piece.color, to);
    if (ambiguous.length > 1) {
      const sameFile = ambiguous.filter(sq => {
        const [r] = squareToIndices(sq);
        return r === fromRank;
      });
      const sameRank = ambiguous.filter(sq => {
        const [, f] = squareToIndices(sq);
        return f === fromFile;
      });
      
      if (sameFile.length === 1) {
        notation += FILES[fromFile];
      } else if (sameRank.length === 1) {
        notation += (fromRank + 1).toString();
      } else {
        notation += FILES[fromFile] + (fromRank + 1).toString();
      }
    }
  }
  
  // Capture notation
  const target = board[toRank][toFile];
  if (target.type !== null || (piece.type === 'p' && toFile !== fromFile)) {
    if (piece.type === 'p') {
      notation += FILES[fromFile];
    }
    notation += 'x';
  }
  
  // Destination square
  notation += to;
  
  // Promotion
  if (promotion) {
    notation += '=' + PIECE_NOTATION[promotion];
  }
  
  // Check/checkmate (will be added by status hook)
  
  return notation;
}

// Find all pieces of the same type and color that can move to the target square
function findAmbiguousPieces(
  board: Board,
  pieceType: PieceType,
  pieceColor: PieceColor,
  targetSquare: string
): string[] {
  if (!pieceType || !pieceColor) return [];
  
  const ambiguous: string[] = [];
  
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type === pieceType && piece.color === pieceColor) {
        const square = indicesToSquare(rank, file);
        // Check if this piece can move to target (simplified check)
        // Verify the move is legal by checking if piece can reach target
        // This is a simplified check - in practice, we'd use the move generation
        const moves = getLegalMovesForPiece(
          board,
          square,
          pieceType,
          pieceColor,
          null,
          { white: { kingSide: true, queenSide: true }, black: { kingSide: true, queenSide: true } }
        );
        if (moves.includes(targetSquare)) {
          ambiguous.push(square);
        }
      }
    }
  }
  
  return ambiguous;
}

// Generate FEN from board
export function generateFEN(
  board: Board,
  turn: 'white' | 'black',
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } },
  enPassantTarget: string | null,
  halfmoveClock: number,
  fullmoveNumber: number
): string {
  let fen = '';
  
  // Board position
  for (let rank = 0; rank < 8; rank++) {
    let emptyCount = 0;
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type === null) {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          fen += emptyCount.toString();
          emptyCount = 0;
        }
        const symbol = piece.color === 'w' 
          ? piece.type.toUpperCase() 
          : piece.type.toLowerCase();
        fen += symbol;
      }
    }
    if (emptyCount > 0) {
      fen += emptyCount.toString();
    }
    if (rank < 7) fen += '/';
  }
  
  // Turn
  fen += ' ' + (turn === 'white' ? 'w' : 'b');
  
  // Castling rights
  let castling = '';
  if (castlingRights.white.kingSide) castling += 'K';
  if (castlingRights.white.queenSide) castling += 'Q';
  if (castlingRights.black.kingSide) castling += 'k';
  if (castlingRights.black.queenSide) castling += 'q';
  fen += ' ' + (castling || '-');
  
  // En passant
  fen += ' ' + (enPassantTarget || '-');
  
  // Halfmove clock
  fen += ' ' + halfmoveClock.toString();
  
  // Fullmove number
  fen += ' ' + fullmoveNumber.toString();
  
  return fen;
}

