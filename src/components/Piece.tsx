import { useDraggable } from '@dnd-kit/core';
import { getPieceSymbol } from '../constants/chess';
import type { PieceType, PieceColor } from '../types/chess';

interface PieceProps {
  type: PieceType;
  color: PieceColor;
  square: string;
}

export function Piece({ type, color, square }: PieceProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `piece-${square}`,
    data: {
      square,
      type,
      color,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  if (!type || !color) return null;

  const symbol = getPieceSymbol(type, color);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        cursor-grab active:cursor-grabbing text-4xl select-none
        ${isDragging ? 'opacity-50 z-50' : 'transition-transform duration-200 ease-in-out'}
        flex items-center justify-center
        pointer-events-auto
      `}
    >
      {symbol}
    </div>
  );
}

