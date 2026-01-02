import { getPieceSymbol } from '../constants/chess';
import type { PieceType } from '../types/chess';
import { useState, useEffect } from 'react';

interface PromotionModalProps {
  color: 'w' | 'b';
  onSelect: (promotion: PieceType) => void;
}

export function PromotionModal({ color, onSelect }: PromotionModalProps) {
  const [selected, setSelected] = useState<PieceType | null>(null);

  useEffect(() => {
    // Auto-select queen if no selection
    const timer = setTimeout(() => {
      if (!selected) {
        onSelect('q');
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [selected, onSelect]);

  const promotionPieces: PieceType[] = ['q', 'r', 'b', 'n'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl">
        <h3 className="text-xl font-bold mb-4">Promote Pawn</h3>
        <div className="flex gap-4">
          {promotionPieces.map(piece => (
            <button
              key={piece}
              onClick={() => {
                setSelected(piece);
                onSelect(piece);
              }}
              className={`
                text-6xl p-4 rounded-lg border-4 transition-all
                ${selected === piece ? 'border-blue-500 bg-blue-100' : 'border-gray-300 hover:border-gray-400'}
              `}
            >
              {getPieceSymbol(piece, color)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

