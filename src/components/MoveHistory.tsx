import { useChessContext } from '../context/ChessContext';

export function MoveHistory() {
  const { gameState } = useChessContext();
  const { history } = gameState;

  const whiteMoves = history.filter((_, index) => index % 2 === 0);
  const blackMoves = history.filter((_, index) => index % 2 === 1);

  return (
    <div className="bg-slate-100 p-4 rounded-lg h-full overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Move History</h2>
      <div className="space-y-1">
        {whiteMoves.map((move, index) => {
          const moveNumber = index + 1;
          const blackMove = blackMoves[index];
          
          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span className="font-semibold w-8">{moveNumber}.</span>
              <span className="bg-white px-2 py-1 rounded">{move.notation}</span>
              {blackMove && (
                <span className="bg-slate-800 text-white px-2 py-1 rounded">
                  {blackMove.notation}
                </span>
              )}
            </div>
          );
        })}
        {history.length === 0 && (
          <p className="text-slate-500 text-sm">No moves yet</p>
        )}
      </div>
    </div>
  );
}

