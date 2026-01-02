import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { GameState, PieceType, CastlingRights, GameMode, PlayerColor } from '../types/chess';
import { useChessBoard } from './useChessBoard';
import { useChessMoves } from './useChessMoves';
import { useChessStatus } from './useChessStatus';
import { useChessDraw } from './useChessDraw';
import { useChessHistory } from './useChessHistory';
import { useChessAI } from './useChessAI';
import { squareToIndices, indicesToSquare, INITIAL_FEN } from '../constants/chess';
import { generateFEN } from '../utils/notation';

export function useChessGame() {
  const [gameMode, setGameMode] = useState<GameMode>('human-vs-ai');
  const [playerColor, setPlayerColor] = useState<PlayerColor>('white');
  const [isAITurn, setIsAITurn] = useState(false);
  const [turn, setTurn] = useState<'white' | 'black'>('white');
  const [castlingRights, setCastlingRights] = useState<CastlingRights>({
    white: { kingSide: true, queenSide: true },
    black: { kingSide: true, queenSide: true },
  });
  const [enPassantTarget, setEnPassantTarget] = useState<string | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [halfmoveClock, setHalfmoveClock] = useState(0);
  const [positionHistory, setPositionHistory] = useState<string[]>([]);

  const { board, initializeBoard, updateBoard } = useChessBoard(INITIAL_FEN);
  const { getLegalMoves, makeMove: executeMoveOnBoard } = useChessMoves({
    board,
    enPassantTarget,
    castlingRights,
    updateBoard,
  });
  const checkStatus = useChessStatus({ board, turn, enPassantTarget, castlingRights });
  const drawStatus = useChessDraw({
    board,
    turn,
    castlingRights,
    enPassantTarget,
    halfmoveClock,
    positionHistory,
  });
  const { history, fullmoveNumber, addMove, undoMove, clearHistory } = useChessHistory({
    board,
    turn,
    castlingRights,
    enPassantTarget,
    halfmoveClock,
  });

  // Get legal moves for selected square
  const legalMoves = useMemo(() => {
    if (!selectedSquare) return [];
    return getLegalMoves(selectedSquare);
  }, [selectedSquare, getLegalMoves]);

  // Update castling rights after move
  const updateCastlingRights = useCallback((from: string, to: string, piece: PieceType, color: 'w' | 'b') => {
    setCastlingRights(prev => {
      const newRights = { ...prev };
      const colorKey = color === 'w' ? 'white' : 'black';
      
      // King moved
      if (piece === 'k') {
        newRights[colorKey] = { kingSide: false, queenSide: false };
      }
      
      // Rook moved
      if (piece === 'r') {
        const [rank] = squareToIndices(from);
        const kingRank = color === 'w' ? 7 : 0;
        if (rank === kingRank) {
          if (from === indicesToSquare(kingRank, 0)) {
            newRights[colorKey].queenSide = false;
          } else if (from === indicesToSquare(kingRank, 7)) {
            newRights[colorKey].kingSide = false;
          }
        }
      }
      
      // Rook captured
      const [toRank, toFile] = squareToIndices(to);
      const capturedPiece = board[toRank][toFile];
      if (capturedPiece.type === 'r') {
        const opponentColor = color === 'w' ? 'black' : 'white';
        const kingRank = opponentColor === 'white' ? 7 : 0;
        if (toRank === kingRank) {
          if (toFile === 0) {
            newRights[opponentColor].queenSide = false;
          } else if (toFile === 7) {
            newRights[opponentColor].kingSide = false;
          }
        }
      }
      
      return newRights;
    });
  }, [board]);

  // Update en passant target
  const updateEnPassantTarget = useCallback((from: string, to: string, piece: PieceType, color: 'w' | 'b') => {
    if (piece === 'p') {
      const [fromRank] = squareToIndices(from);
      const [toRank] = squareToIndices(to);
      const startRank = color === 'w' ? 6 : 1;
      
      // Double step pawn move
      if (fromRank === startRank && Math.abs(toRank - fromRank) === 2) {
        const enPassantRank = color === 'w' ? 2 : 5;
        setEnPassantTarget(indicesToSquare(enPassantRank, squareToIndices(to)[1]));
      } else {
        setEnPassantTarget(null);
      }
    } else {
      setEnPassantTarget(null);
    }
  }, []);

  // Update halfmove clock
  const updateHalfmoveClock = useCallback((piece: PieceType, captured: PieceType | null, _from: string, _to: string) => {
    if (piece === 'p' || captured !== null) {
      setHalfmoveClock(0);
    } else {
      setHalfmoveClock(prev => prev + 1);
    }
  }, []);

  // Update position history
  const updatePositionHistory = useCallback(() => {
    const fen = generateFEN(board, turn, castlingRights, enPassantTarget, halfmoveClock, fullmoveNumber);
    const positionFEN = fen.split(' ').slice(0, 4).join(' ');
    setPositionHistory(prev => [...prev, positionFEN]);
  }, [board, turn, castlingRights, enPassantTarget, halfmoveClock, fullmoveNumber]);

  // Main move function
  const makeMove = useCallback((from: string, to: string, promotion?: PieceType): boolean => {
    const [fromRank, fromFile] = squareToIndices(from);
    const piece = board[fromRank][fromFile];
    
    if (!piece.type || !piece.color) return false;
    
    const currentColor = turn === 'white' ? 'w' : 'b';
    if (piece.color !== currentColor) return false;
    
    const legalMovesForSquare = getLegalMoves(from);
    if (!legalMovesForSquare.includes(to)) return false;
    
    // Check for pawn promotion
    const [toRank] = squareToIndices(to);
    const promotionRank = piece.color === 'w' ? 0 : 7;
    const needsPromotion = piece.type === 'p' && toRank === promotionRank;
    
    if (needsPromotion && !promotion) {
      // Auto-promote to queen if no promotion specified
      const result = executeMoveOnBoard(from, to, 'q');
      if (result.success) {
        const { captured } = result;
        updateCastlingRights(from, to, piece.type, piece.color);
        updateEnPassantTarget(from, to, piece.type, piece.color);
        updateHalfmoveClock(piece.type, captured, from, to);
        addMove(from, to, piece.type, piece.color, captured, 'q');
        updatePositionHistory();
        setTurn(prev => prev === 'white' ? 'black' : 'white');
        setSelectedSquare(null);
        return true;
      }
      return false;
    }
    
    const result = executeMoveOnBoard(from, to, promotion);
    if (result.success) {
      const { captured } = result;
      
      // Handle en passant capture
      let actualCaptured = captured;
      if (piece.type === 'p' && to === enPassantTarget) {
        const [toRank, toFile] = squareToIndices(to);
        const capturedRank = piece.color === 'w' ? toRank + 1 : toRank - 1;
        const capturedPiece = board[capturedRank][toFile];
        actualCaptured = capturedPiece.type;
      }
      
      updateCastlingRights(from, to, piece.type, piece.color);
      updateEnPassantTarget(from, to, piece.type, piece.color);
      updateHalfmoveClock(piece.type, actualCaptured, from, to);
      addMove(from, to, piece.type, piece.color, actualCaptured, promotion);
      updatePositionHistory();
      setTurn(prev => prev === 'white' ? 'black' : 'white');
      setSelectedSquare(null);
      return true;
    }
    
    return false;
  }, [board, turn, getLegalMoves, executeMoveOnBoard, enPassantTarget, updateCastlingRights, updateEnPassantTarget, updateHalfmoveClock, addMove, updatePositionHistory]);

  // Select square
  const selectSquare = useCallback((square: string | null) => {
    if (square === selectedSquare) {
      setSelectedSquare(null);
    } else {
      setSelectedSquare(square);
    }
  }, [selectedSquare]);

  // Reset game
  const resetGame = useCallback(() => {
    initializeBoard(INITIAL_FEN);
    setTurn('white');
    setCastlingRights({
      white: { kingSide: true, queenSide: true },
      black: { kingSide: true, queenSide: true },
    });
    setEnPassantTarget(null);
    setSelectedSquare(null);
    setHalfmoveClock(0);
    setPositionHistory([]);
    setIsAITurn(false);
    clearHistory();
  }, [initializeBoard, clearHistory]);

  // Undo move
  const handleUndoMove = useCallback(() => {
    const lastMove = undoMove();
    if (lastMove) {
      // This is simplified - in a full implementation, we'd restore the previous board state
      // For now, we'll just reset the game
      resetGame();
    }
  }, [undoMove, resetGame]);

  // Game state
  const gameState: GameState = useMemo(() => ({
    board,
    turn,
    history,
    castlingRights,
    enPassantTarget,
    checkStatus,
    selectedSquare,
    legalMoves,
    halfmoveClock,
    positionHistory,
  }), [board, turn, history, castlingRights, enPassantTarget, checkStatus, selectedSquare, legalMoves, halfmoveClock, positionHistory]);

  // AI integration
  const { makeAIMove } = useChessAI({
    board,
    gameState,
    makeMove,
  });

  // Determine AI color
  const aiColor = useMemo(() => {
    if (gameMode === 'human-vs-ai') {
      return playerColor === 'white' ? 'b' : 'w';
    }
    return null;
  }, [gameMode, playerColor]);

  // Check if it's AI's turn
  const isCurrentTurnAI = useMemo(() => {
    if (gameMode !== 'human-vs-ai' || !aiColor) return false;
    const currentColor = turn === 'white' ? 'w' : 'b';
    return currentColor === aiColor && !checkStatus.isCheckmate && !checkStatus.isStalemate;
  }, [gameMode, aiColor, turn, checkStatus.isCheckmate, checkStatus.isStalemate]);

  // AI move execution with delay
  const aiMoveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // Only trigger AI move if game is not over and it's AI's turn
    if (isCurrentTurnAI && !isAITurn && !checkStatus.isCheckmate && !checkStatus.isStalemate && !drawStatus.isDraw) {
      setIsAITurn(true);
      
      // Clear any existing timeout
      if (aiMoveTimeoutRef.current !== null) {
        window.clearTimeout(aiMoveTimeoutRef.current);
      }
      
      // Add delay for better UX
      aiMoveTimeoutRef.current = window.setTimeout(() => {
        if (aiColor) {
          makeAIMove(aiColor);
          setIsAITurn(false);
        }
      }, 300);
    } else if (!isCurrentTurnAI) {
      setIsAITurn(false);
      if (aiMoveTimeoutRef.current !== null) {
        window.clearTimeout(aiMoveTimeoutRef.current);
        aiMoveTimeoutRef.current = null;
      }
    }

    return () => {
      if (aiMoveTimeoutRef.current !== null) {
        window.clearTimeout(aiMoveTimeoutRef.current);
      }
    };
  }, [isCurrentTurnAI, aiColor, makeAIMove, isAITurn, checkStatus.isCheckmate, checkStatus.isStalemate, drawStatus.isDraw]);

  return {
    gameState,
    makeMove,
    selectSquare,
    resetGame,
    undoMove: handleUndoMove,
    drawStatus,
    gameMode,
    playerColor,
    setGameMode,
    setPlayerColor,
    isAITurn,
  };
}

