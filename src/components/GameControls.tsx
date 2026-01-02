import { useChessContext } from '../context/ChessContext';

export function GameControls() {
  const { 
    resetGame, 
    undoMove, 
    flipBoard, 
    isBoardFlipped,
    gameMode = 'human-vs-ai',
    playerColor = 'white',
    setGameMode,
    setPlayerColor,
  } = useChessContext();

  return (
    <div className="bg-slate-100 p-4 rounded-lg space-y-4">
      <h2 className="text-xl font-bold mb-4">Game Controls</h2>
      
      {/* Game Mode Selector */}
      <div>
        <label className="block text-sm font-semibold mb-2">Game Mode</label>
        <div className="space-y-2">
          <button
            onClick={() => setGameMode?.('human-vs-ai')}
            className={`w-full py-2 px-4 rounded transition-colors font-semibold ${
              gameMode === 'human-vs-ai'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-400 hover:bg-blue-500 text-white'
            }`}
          >
            Human vs AI
          </button>
          <button
            onClick={() => setGameMode?.('human-vs-human')}
            className={`w-full py-2 px-4 rounded transition-colors font-semibold ${
              gameMode === 'human-vs-human'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-400 hover:bg-blue-500 text-white'
            }`}
          >
            Human vs Human
          </button>
        </div>
      </div>

      {/* Player Color Selector (only in AI mode) */}
      {gameMode === 'human-vs-ai' && (
        <div>
          <label className="block text-sm font-semibold mb-2">Play As</label>
          <div className="space-y-2">
            <button
              onClick={() => setPlayerColor?.('white')}
              className={`w-full py-2 px-4 rounded transition-colors font-semibold ${
                playerColor === 'white'
                  ? 'bg-slate-600 text-white'
                  : 'bg-slate-400 hover:bg-slate-500 text-white'
              }`}
            >
              White
            </button>
            <button
              onClick={() => setPlayerColor?.('black')}
              className={`w-full py-2 px-4 rounded transition-colors font-semibold ${
                playerColor === 'black'
                  ? 'bg-slate-600 text-white'
                  : 'bg-slate-400 hover:bg-slate-500 text-white'
              }`}
            >
              Black
            </button>
          </div>
        </div>
      )}
      
      <div className="pt-2 border-t border-slate-300 space-y-2">
        <button
          onClick={resetGame}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded transition-colors"
        >
          New Game
        </button>
        
        <button
          onClick={undoMove}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded transition-colors"
        >
          Undo Move
        </button>
        
        <button
          onClick={flipBoard}
          className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 px-4 rounded transition-colors"
        >
          {isBoardFlipped ? 'Flip to White' : 'Flip to Black'}
        </button>
      </div>
    </div>
  );
}

