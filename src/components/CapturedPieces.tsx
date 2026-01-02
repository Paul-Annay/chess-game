import { useChessContext } from '../context/ChessContext';
import { getPieceSymbol, PIECE_VALUES } from '../constants/chess';
import { useMemo } from 'react';
import type { PieceType } from '../types/chess';

export function CapturedPieces() {
  const { gameState } = useChessContext();
  const { history } = gameState;

  const captured = useMemo(() => {
    const white: PieceType[] = [];
    const black: PieceType[] = [];

    history.forEach(move => {
      if (move.captured) {
        if (move.color === 'w') {
          black.push(move.captured);
        } else {
          white.push(move.captured);
        }
      }
    });

    return { white, black };
  }, [history]);

  const whiteMaterial = useMemo(() => {
    return captured.white.reduce((sum, piece) => sum + (piece ? PIECE_VALUES[piece] : 0), 0);
  }, [captured.white]);

  const blackMaterial = useMemo(() => {
    return captured.black.reduce((sum, piece) => sum + (piece ? PIECE_VALUES[piece] : 0), 0);
  }, [captured.black]);

  const materialAdvantage = whiteMaterial - blackMaterial;

  return (
    <div className="bg-slate-100 p-4 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Captured Pieces</h2>
      
      <div className="mb-4">
        <h3 className="font-semibold mb-2">White Captured</h3>
        <div className="flex flex-wrap gap-1 min-h-[2rem]">
          {captured.white.map((piece, index) => (
            <span key={index} className="text-2xl">
              {getPieceSymbol(piece, 'b')}
            </span>
          ))}
          {captured.white.length === 0 && (
            <span className="text-slate-400 text-sm">None</span>
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Black Captured</h3>
        <div className="flex flex-wrap gap-1 min-h-[2rem]">
          {captured.black.map((piece, index) => (
            <span key={index} className="text-2xl">
              {getPieceSymbol(piece, 'w')}
            </span>
          ))}
          {captured.black.length === 0 && (
            <span className="text-slate-400 text-sm">None</span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-300">
        <div className="text-sm">
          <div className="flex justify-between">
            <span>White Material:</span>
            <span className="font-semibold">{whiteMaterial}</span>
          </div>
          <div className="flex justify-between">
            <span>Black Material:</span>
            <span className="font-semibold">{blackMaterial}</span>
          </div>
          <div className="flex justify-between mt-2 pt-2 border-t border-slate-300">
            <span>Advantage:</span>
            <span className={`font-bold ${materialAdvantage > 0 ? 'text-green-600' : materialAdvantage < 0 ? 'text-red-600' : ''}`}>
              {materialAdvantage > 0 ? '+' : ''}{materialAdvantage}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

