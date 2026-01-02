import { DndContext, closestCenter } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useChessContext } from '../context/ChessContext';
import { Square } from './Square';
import { useState, useMemo } from 'react';
import { squareToIndices } from '../constants/chess';

export function ChessBoard() {
  const { gameState, makeMove, selectSquare, isBoardFlipped, isAITurn = false, gameMode = 'human-vs-ai', playerColor = 'white' } = useChessContext();
  const { board, selectedSquare, legalMoves, checkStatus, history, turn } = gameState;
  const [, setDraggedSquare] = useState<string | null>(null);
  
  // Check if current turn is human's turn
  const isHumanTurn = useMemo(() => {
    if (gameMode === 'human-vs-human') return true;
    const currentColor = turn === 'white' ? 'w' : 'b';
    const humanColor = playerColor === 'white' ? 'w' : 'b';
    return currentColor === humanColor;
  }, [gameMode, turn, playerColor]);

  const lastMove = history.length > 0 ? history[history.length - 1] : null;

  const handleDragStart = (event: DragStartEvent) => {
    if (!isHumanTurn || isAITurn) return;
    const square = event.active.data.current?.square;
    if (square) {
      setDraggedSquare(square);
      selectSquare(square);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!isHumanTurn || isAITurn) {
      setDraggedSquare(null);
      selectSquare(null);
      return;
    }
    
    const from = event.active.data.current?.square;
    const to = event.over?.data.current?.square;
    
    setDraggedSquare(null);
    
    if (from && to && from !== to) {
      const success = makeMove(from, to);
      if (!success) {
        // Show toast notification for invalid move
        console.log('Invalid move');
      }
    }
    
    selectSquare(null);
  };

  const handleSquareClick = (square: string) => {
    if (!isHumanTurn || isAITurn) return;
    
    if (selectedSquare === null) {
      // Select square
      const [rank, file] = squareToIndices(square);
      const piece = board[rank][file];
      const currentColor = gameState.turn === 'white' ? 'w' : 'b';
      if (piece.type && piece.color === currentColor) {
        selectSquare(square);
      }
    } else {
      // Try to make move
      if (selectedSquare === square) {
        selectSquare(null);
      } else {
        const success = makeMove(selectedSquare, square);
        if (!success && legalMoves.includes(square)) {
          selectSquare(square);
        }
      }
    }
  };

  const displayBoard = isBoardFlipped 
    ? board.slice().reverse().map(row => row.slice().reverse())
    : board;

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="relative">
        {isAITurn && (
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 rounded-lg">
            <div className="bg-white p-4 rounded-lg shadow-xl">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="text-lg font-semibold">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div className={`grid grid-cols-8 w-full max-w-2xl aspect-square border-4 border-slate-800 ${!isHumanTurn || isAITurn ? 'opacity-60 pointer-events-none' : ''}`}>
        {displayBoard.map((row, rankIndex) =>
          row.map((_, fileIndex) => {
            const displayRank = isBoardFlipped ? 7 - rankIndex : rankIndex;
            const displayFile = isBoardFlipped ? 7 - fileIndex : fileIndex;
            const actualSquare = board[displayRank][displayFile];
            
            return (
              <div key={actualSquare.position} className="aspect-square min-w-0 min-h-0">
                <Square
                  square={actualSquare}
                  isSelected={selectedSquare === actualSquare.position}
                  isLegalMove={legalMoves.includes(actualSquare.position)}
                  isLastMove={
                    lastMove?.from === actualSquare.position ||
                    lastMove?.to === actualSquare.position
                  }
                  isInCheck={
                    checkStatus.isCheck &&
                    checkStatus.kingSquare === actualSquare.position
                  }
                  onClick={() => handleSquareClick(actualSquare.position)}
                />
              </div>
            );
          })
        )}
        </div>
      </div>
    </DndContext>
  );
}

