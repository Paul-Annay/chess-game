import { useDroppable } from '@dnd-kit/core';
import type { Square as SquareType } from '../types/chess';
import { Piece } from './Piece';
import { squareToIndices } from '../constants/chess';

interface SquareProps {
  square: SquareType;
  isSelected: boolean;
  isLegalMove: boolean;
  isLastMove: boolean;
  isInCheck: boolean;
  onClick: () => void;
}

export function Square({
  square,
  isSelected,
  isLegalMove,
  isLastMove,
  isInCheck,
  onClick,
}: SquareProps) {
  const { setNodeRef } = useDroppable({
    id: `square-${square.position}`,
    data: {
      square: square.position,
    },
  });

  const [rank, file] = squareToIndices(square.position);

  const isLight = (rank + file) % 2 === 0;
  const bgColor = isLight ? 'bg-slate-200' : 'bg-slate-500';

  // Determine background color with priority: check > lastMove > default
  let finalBgColor = bgColor;
  if (isInCheck) {
    finalBgColor = 'bg-red-400';
  } else if (isLastMove) {
    finalBgColor = 'bg-yellow-300';
  }

  return (
    <div
      ref={setNodeRef}
      className={`
        relative w-full h-full aspect-square flex items-center justify-center
        ${finalBgColor}
        ${isSelected ? 'ring-4 ring-blue-500 ring-inset' : ''}
        cursor-pointer
        transition-all duration-200 ease-in-out
      `}
      onClick={onClick}
    >
      {isLegalMove && !square.type && (
        <div className="absolute w-4 h-4 bg-blue-500 rounded-full opacity-60 transition-opacity duration-200" />
      )}
      {isLegalMove && square.type && (
        <div className="absolute inset-0 ring-4 ring-blue-500 ring-inset rounded transition-all duration-200" />
      )}
      {square.type && square.color && (
        <Piece type={square.type} color={square.color} square={square.position} />
      )}
    </div>
  );
}

