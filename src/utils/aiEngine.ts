import type { Board, PieceType, PieceColor, GameState } from '../types/chess';
import { squareToIndices, indicesToSquare, PIECE_VALUES } from '../constants/chess';
import { getLegalMovesForPiece, filterLegalMoves, cloneBoard, executeMove, isKingInCheck } from './chessLogic';

// Piece-square tables for positional evaluation
const PAWN_TABLE = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_TABLE = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_TABLE = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_TABLE = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const QUEEN_TABLE = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_TABLE = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

function getPieceSquareValue(pieceType: PieceType, color: PieceColor, rank: number, file: number): number {
  if (!pieceType || !color) return 0;
  
  // Flip table for black pieces
  const tableRank = color === 'w' ? rank : 7 - rank;
  
  switch (pieceType) {
    case 'p': return PAWN_TABLE[tableRank][file];
    case 'n': return KNIGHT_TABLE[tableRank][file];
    case 'b': return BISHOP_TABLE[tableRank][file];
    case 'r': return ROOK_TABLE[tableRank][file];
    case 'q': return QUEEN_TABLE[tableRank][file];
    case 'k': return KING_TABLE[tableRank][file];
    default: return 0;
  }
}

// Evaluate board position from a color's perspective
export function evaluatePosition(
  board: Board,
  color: PieceColor,
  gameState: GameState
): number {
  if (!color) return 0;
  
  let score = 0;
  const opponentColor: PieceColor = color === 'w' ? 'b' : 'w';
  
  // Material and piece-square tables
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type && piece.color) {
        const pieceValue = PIECE_VALUES[piece.type as Exclude<PieceType, null>];
        const squareValue = getPieceSquareValue(piece.type, piece.color, rank, file);
        
        if (piece.color === color) {
          score += pieceValue * 100 + squareValue;
        } else {
          score -= pieceValue * 100 + squareValue;
        }
      }
    }
  }
  
  // Mobility (number of legal moves)
  let mobility = 0;
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type && piece.color === color) {
        const square = indicesToSquare(rank, file);
        const moves = getLegalMovesForPiece(
          board,
          square,
          piece.type,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        const legalMoves = filterLegalMoves(
          board,
          square,
          moves,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        mobility += legalMoves.length;
      }
      if (piece.type && piece.color === opponentColor) {
        const square = indicesToSquare(rank, file);
        const moves = getLegalMovesForPiece(
          board,
          square,
          piece.type,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        const legalMoves = filterLegalMoves(
          board,
          square,
          moves,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        mobility -= legalMoves.length;
      }
    }
  }
  score += mobility * 2;
  
  // King safety
  const isCastled = 
    (gameState.castlingRights[color === 'w' ? 'white' : 'black'].kingSide === false ||
     gameState.castlingRights[color === 'w' ? 'white' : 'black'].queenSide === false);
  if (isCastled) {
    score += 20;
  }
  
  // Check penalty
  if (isKingInCheck(board, color)) {
    score -= 50;
  }
  if (isKingInCheck(board, opponentColor)) {
    score += 50;
  }
  
  return score;
}

// Get all legal moves for a color
export function getAllLegalMoves(
  board: Board,
  color: PieceColor,
  gameState: GameState
): Array<{ from: string; to: string; promotion?: PieceType }> {
  if (!color) return [];
  
  const moves: Array<{ from: string; to: string; promotion?: PieceType }> = [];
  
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece.type && piece.color === color) {
        const square = indicesToSquare(rank, file);
        const possibleMoves = getLegalMovesForPiece(
          board,
          square,
          piece.type,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        const legalMoves = filterLegalMoves(
          board,
          square,
          possibleMoves,
          piece.color,
          gameState.enPassantTarget,
          gameState.castlingRights
        );
        
        for (const to of legalMoves) {
          // Check for promotion
          const [toRank] = squareToIndices(to);
          const promotionRank = color === 'w' ? 0 : 7;
          if (piece.type === 'p' && toRank === promotionRank) {
            moves.push({ from: square, to, promotion: 'q' });
          } else {
            moves.push({ from: square, to });
          }
        }
      }
    }
  }
  
  return moves;
}

// Minimax with alpha-beta pruning
export function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  gameState: GameState,
  aiColor: PieceColor
): number {
  if (depth === 0) {
    return evaluatePosition(board, aiColor, gameState);
  }
  
  const currentColor: PieceColor = maximizing ? aiColor : (aiColor === 'w' ? 'b' : 'w');
  const moves = getAllLegalMoves(board, currentColor, gameState);
  
  if (moves.length === 0) {
    // Checkmate or stalemate
    if (isKingInCheck(board, currentColor)) {
      return maximizing ? -10000 : 10000;
    }
    return 0; // Stalemate
  }
  
  if (maximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const testBoard = cloneBoard(board);
      const { newBoard } = executeMove(testBoard, move.from, move.to, move.promotion);
      
      const newGameState: GameState = {
        ...gameState,
        board: newBoard,
      };
      
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, false, newGameState, aiColor);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const testBoard = cloneBoard(board);
      const { newBoard } = executeMove(testBoard, move.from, move.to, move.promotion);
      
      const newGameState: GameState = {
        ...gameState,
        board: newBoard,
      };
      
      const evalScore = minimax(newBoard, depth - 1, alpha, beta, true, newGameState, aiColor);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return minEval;
  }
}

// Select best move using minimax
export function selectBestMove(
  board: Board,
  color: PieceColor,
  gameState: GameState,
  depth: number = 3
): { from: string; to: string; promotion?: PieceType } | null {
  if (!color) return null;
  
  const moves = getAllLegalMoves(board, color, gameState);
  if (moves.length === 0) return null;
  
  // Order moves: captures first, then checks, then others
  const orderedMoves = moves.sort((a, b) => {
    const capturedA = board[squareToIndices(a.to)[0]][squareToIndices(a.to)[1]].type;
    const capturedB = board[squareToIndices(b.to)[0]][squareToIndices(b.to)[1]].type;
    
    // Prioritize captures
    if (capturedA && !capturedB) return -1;
    if (!capturedA && capturedB) return 1;
    if (capturedA && capturedB) {
      const valueA = capturedA ? PIECE_VALUES[capturedA as Exclude<PieceType, null>] : 0;
      const valueB = capturedB ? PIECE_VALUES[capturedB as Exclude<PieceType, null>] : 0;
      return valueB - valueA; // Higher value captures first
    }
    return 0;
  });
  
  let bestMove = orderedMoves[0];
  let bestEval = -Infinity;
  
  for (const move of orderedMoves) {
    const testBoard = cloneBoard(board);
    const { newBoard } = executeMove(testBoard, move.from, move.to, move.promotion);
    
    const newGameState: GameState = {
      ...gameState,
      board: newBoard,
    };
    
    const evalScore = minimax(newBoard, depth - 1, -Infinity, Infinity, false, newGameState, color);
    
    if (evalScore > bestEval) {
      bestEval = evalScore;
      bestMove = move;
    }
  }
  
  return bestMove;
}

