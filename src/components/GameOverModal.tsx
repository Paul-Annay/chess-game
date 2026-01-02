import { useChessContext } from '../context/ChessContext';

export function GameOverModal() {
  const { gameState, resetGame } = useChessContext();
  const { checkStatus, drawStatus } = gameState;

  const isGameOver = checkStatus.isCheckmate || checkStatus.isStalemate || (drawStatus?.isDraw ?? false);

  if (!isGameOver) return null;

  let message = '';
  if (checkStatus.isCheckmate) {
    const winner = gameState.turn === 'white' ? 'Black' : 'White';
    message = `${winner} wins by checkmate!`;
  } else if (checkStatus.isStalemate) {
    message = 'Draw by stalemate!';
  } else if (drawStatus?.is50MoveRule) {
    message = 'Draw by 50-move rule!';
  } else if (drawStatus?.isThreeFoldRepetition) {
    message = 'Draw by three-fold repetition!';
  } else if (drawStatus?.isInsufficientMaterial) {
    message = 'Draw by insufficient material!';
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-xl text-center">
        <h2 className="text-3xl font-bold mb-4">Game Over</h2>
        <p className="text-xl mb-6">{message}</p>
        <button
          onClick={resetGame}
          className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded transition-colors"
        >
          New Game
        </button>
      </div>
    </div>
  );
}

