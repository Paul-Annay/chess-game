import type { Board, PieceType, PieceColor, Square } from '../types/chess';
import { squareToIndices, indicesToSquare } from '../constants/chess';

// Direction vectors for sliding pieces
const ROOK_DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right
const BISHOP_DIRECTIONS = [[-1, -1], [-1, 1], [1, -1], [1, 1]]; // diagonals
const QUEEN_DIRECTIONS = [...ROOK_DIRECTIONS, ...BISHOP_DIRECTIONS];
const KING_OFFSETS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const KNIGHT_OFFSETS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

// Deep clone board
export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(square => ({ ...square })));
}

// Get piece at square
export function getPieceAt(board: Board, square: string): Square | null {
  const [rank, file] = squareToIndices(square);
  if (rank < 0 || rank >= 8 || file < 0 || file >= 8) return null;
  return board[rank][file];
}

// Check if square is on board
export function isValidSquare(rank: number, file: number): boolean {
  return rank >= 0 && rank < 8 && file >= 0 && file < 8;
}

// Get all squares attacked by a piece
export function getAttackedSquares(
  board: Board,
  square: string,
  pieceType: PieceType,
  pieceColor: PieceColor
): string[] {
  if (!pieceType || !pieceColor) return [];
  
  const [rank, file] = squareToIndices(square);
  const attacked: string[] = [];

  if (pieceType === 'p') {
    // Pawn attacks diagonally
    const direction = pieceColor === 'w' ? -1 : 1;
    const attackFiles = [file - 1, file + 1];
    for (const f of attackFiles) {
      if (isValidSquare(rank + direction, f)) {
        attacked.push(indicesToSquare(rank + direction, f));
      }
    }
  } else if (pieceType === 'r') {
    // Rook moves
    for (const [dr, df] of ROOK_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        attacked.push(indicesToSquare(newRank, newFile));
        const target = board[newRank][newFile];
        if (target.type !== null) break; // Blocked
      }
    }
  } else if (pieceType === 'b') {
    // Bishop moves
    for (const [dr, df] of BISHOP_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        attacked.push(indicesToSquare(newRank, newFile));
        const target = board[newRank][newFile];
        if (target.type !== null) break; // Blocked
      }
    }
  } else if (pieceType === 'q') {
    // Queen moves
    for (const [dr, df] of QUEEN_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        attacked.push(indicesToSquare(newRank, newFile));
        const target = board[newRank][newFile];
        if (target.type !== null) break; // Blocked
      }
    }
  } else if (pieceType === 'k') {
    // King moves
    for (const [dr, df] of KING_OFFSETS) {
      const newRank = rank + dr;
      const newFile = file + df;
      if (isValidSquare(newRank, newFile)) {
        attacked.push(indicesToSquare(newRank, newFile));
      }
    }
  } else if (pieceType === 'n') {
    // Knight moves
    for (const [dr, df] of KNIGHT_OFFSETS) {
      const newRank = rank + dr;
      const newFile = file + df;
      if (isValidSquare(newRank, newFile)) {
        attacked.push(indicesToSquare(newRank, newFile));
      }
    }
  }

  return attacked;
}

// Get legal moves for a piece (without safety check)
export function getLegalMovesForPiece(
  board: Board,
  square: string,
  pieceType: PieceType,
  pieceColor: PieceColor,
  enPassantTarget: string | null,
  castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } }
): string[] {
  if (!pieceType || !pieceColor) return [];
  
  const [rank, file] = squareToIndices(square);
  const moves: string[] = [];

  if (pieceType === 'p') {
    // Pawn moves
    const direction = pieceColor === 'w' ? -1 : 1;
    const startRank = pieceColor === 'w' ? 6 : 1;
    
    // Single step forward
    if (isValidSquare(rank + direction, file)) {
      const target = board[rank + direction][file];
      if (target.type === null) {
        moves.push(indicesToSquare(rank + direction, file));
        
        // Double step from starting rank
        if (rank === startRank && isValidSquare(rank + 2 * direction, file)) {
          const target2 = board[rank + 2 * direction][file];
          if (target2.type === null) {
            moves.push(indicesToSquare(rank + 2 * direction, file));
          }
        }
      }
    }
    
    // Diagonal captures
    for (const df of [-1, 1]) {
      if (isValidSquare(rank + direction, file + df)) {
        const target = board[rank + direction][file + df];
        if (target.type !== null && target.color !== pieceColor) {
          moves.push(indicesToSquare(rank + direction, file + df));
        }
      }
    }
    
    // En passant
    if (enPassantTarget) {
      const [epRank, epFile] = squareToIndices(enPassantTarget);
      if (rank === (pieceColor === 'w' ? 3 : 4) && Math.abs(file - epFile) === 1 && epRank === rank + direction) {
        moves.push(enPassantTarget);
      }
    }
  } else if (pieceType === 'r') {
    // Rook moves
    for (const [dr, df] of ROOK_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        const target = board[newRank][newFile];
        if (target.type === null) {
          moves.push(indicesToSquare(newRank, newFile));
        } else {
          if (target.color !== pieceColor) {
            moves.push(indicesToSquare(newRank, newFile));
          }
          break;
        }
      }
    }
  } else if (pieceType === 'b') {
    // Bishop moves
    for (const [dr, df] of BISHOP_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        const target = board[newRank][newFile];
        if (target.type === null) {
          moves.push(indicesToSquare(newRank, newFile));
        } else {
          if (target.color !== pieceColor) {
            moves.push(indicesToSquare(newRank, newFile));
          }
          break;
        }
      }
    }
  } else if (pieceType === 'q') {
    // Queen moves
    for (const [dr, df] of QUEEN_DIRECTIONS) {
      for (let i = 1; i < 8; i++) {
        const newRank = rank + dr * i;
        const newFile = file + df * i;
        if (!isValidSquare(newRank, newFile)) break;
        const target = board[newRank][newFile];
        if (target.type === null) {
          moves.push(indicesToSquare(newRank, newFile));
        } else {
          if (target.color !== pieceColor) {
            moves.push(indicesToSquare(newRank, newFile));
          }
          break;
        }
      }
    }
  } else if (pieceType === 'k') {
    // King moves
    for (const [dr, df] of KING_OFFSETS) {
      const newRank = rank + dr;
      const newFile = file + df;
      if (isValidSquare(newRank, newFile)) {
        const target = board[newRank][newFile];
        if (target.type === null || target.color !== pieceColor) {
          moves.push(indicesToSquare(newRank, newFile));
        }
      }
    }
    
    // Castling
    const rights = pieceColor === 'w' ? castlingRights.white : castlingRights.black;
    const kingRank = pieceColor === 'w' ? 7 : 0;
    
    if (rank === kingRank && file === 4) {
      // King-side castling
      if (rights.kingSide && 
          board[kingRank][5].type === null && 
          board[kingRank][6].type === null &&
          board[kingRank][7].type === 'r' &&
          board[kingRank][7].color === pieceColor) {
        moves.push(indicesToSquare(kingRank, 6));
      }
      
      // Queen-side castling
      if (rights.queenSide && 
          board[kingRank][1].type === null && 
          board[kingRank][2].type === null &&
          board[kingRank][3].type === null &&
          board[kingRank][0].type === 'r' &&
          board[kingRank][0].color === pieceColor) {
        moves.push(indicesToSquare(kingRank, 2));
      }
    }
  } else if (pieceType === 'n') {
    // Knight moves
    for (const [dr, df] of KNIGHT_OFFSETS) {
      const newRank = rank + dr;
      const newFile = file + df;
      if (isValidSquare(newRank, newFile)) {
        const target = board[newRank][newFile];
        if (target.type === null || target.color !== pieceColor) {
          moves.push(indicesToSquare(newRank, newFile));
        }
      }
    }
  }

  return moves;
}

// Check if square is attacked by opponent
export function isSquareAttacked(
  board: Board,
  square: string,
  attackerColor: PieceColor
): boolean {
  if (!attackerColor) return false;
  
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type && piece.color === attackerColor) {
        const attackedSquares = getAttackedSquares(board, indicesToSquare(rank, file), piece.type, piece.color);
        if (attackedSquares.includes(square)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Check if king is in check
export function isKingInCheck(
  board: Board,
  kingColor: PieceColor
): boolean {
  if (!kingColor) return false;
  
  // Find king
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type === 'k' && piece.color === kingColor) {
        const opponentColor = kingColor === 'w' ? 'b' : 'w';
        return isSquareAttacked(board, indicesToSquare(rank, file), opponentColor);
      }
    }
  }
  return false;
}

// Filter moves that leave king in check
export function filterLegalMoves(
  board: Board,
  from: string,
  moves: string[],
  pieceColor: PieceColor,
  enPassantTarget: string | null,
  _castlingRights: { white: { kingSide: boolean; queenSide: boolean }; black: { kingSide: boolean; queenSide: boolean } }
): string[] {
  if (!pieceColor) return [];
  
  const legalMoves: string[] = [];
  
  for (const to of moves) {
    const testBoard = cloneBoard(board);
    const [fromRank, fromFile] = squareToIndices(from);
    const [toRank, toFile] = squareToIndices(to);
    const piece = testBoard[fromRank][fromFile];
    
    // Execute move on test board
    testBoard[toRank][toFile] = { ...piece, position: to };
    testBoard[fromRank][fromFile] = { type: null, color: null, position: from };
    
    // Handle en passant capture
    if (piece.type === 'p' && to === enPassantTarget) {
      const capturedRank = pieceColor === 'w' ? toRank + 1 : toRank - 1;
      testBoard[capturedRank][toFile] = { type: null, color: null, position: indicesToSquare(capturedRank, toFile) };
    }
    
    // Handle castling
    if (piece.type === 'k' && Math.abs(toFile - fromFile) === 2) {
      const rookFile = toFile > fromFile ? 7 : 0;
      const newRookFile = toFile > fromFile ? 5 : 3;
      const rook = testBoard[fromRank][rookFile];
      testBoard[fromRank][newRookFile] = { ...rook, position: indicesToSquare(fromRank, newRookFile) };
      testBoard[fromRank][rookFile] = { type: null, color: null, position: indicesToSquare(fromRank, rookFile) };
    }
    
    // Check if king is in check after move
    if (!isKingInCheck(testBoard, pieceColor)) {
      // For castling, also check if king passes through check
      if (piece.type === 'k' && Math.abs(toFile - fromFile) === 2) {
        const intermediateFile = (fromFile + toFile) / 2;
        const intermediateSquare = indicesToSquare(fromRank, intermediateFile);
        const opponentColor = pieceColor === 'w' ? 'b' : 'w';
        if (!isSquareAttacked(testBoard, intermediateSquare, opponentColor)) {
          legalMoves.push(to);
        }
      } else {
        legalMoves.push(to);
      }
    }
  }
  
  return legalMoves;
}

// Execute move on board
export function executeMove(
  board: Board,
  from: string,
  to: string,
  promotion?: PieceType
): { newBoard: Board; captured: PieceType | null } {
  const newBoard = cloneBoard(board);
  const [fromRank, fromFile] = squareToIndices(from);
  const [toRank, toFile] = squareToIndices(to);
  const piece = newBoard[fromRank][fromFile];
  const captured = newBoard[toRank][toFile].type;
  
  // Handle promotion
  const finalPieceType = promotion || piece.type;
  
  newBoard[toRank][toFile] = { ...piece, type: finalPieceType, position: to };
  newBoard[fromRank][fromFile] = { type: null, color: null, position: from };
  
  // Handle castling
  if (piece.type === 'k' && Math.abs(toFile - fromFile) === 2) {
    const kingRank = piece.color === 'w' ? 7 : 0;
    const rookFile = toFile > fromFile ? 7 : 0;
    const newRookFile = toFile > fromFile ? 5 : 3;
    const rook = newBoard[kingRank][rookFile];
    newBoard[kingRank][newRookFile] = { ...rook, position: indicesToSquare(kingRank, newRookFile) };
    newBoard[kingRank][rookFile] = { type: null, color: null, position: indicesToSquare(kingRank, rookFile) };
  }
  
  return { newBoard, captured };
}

