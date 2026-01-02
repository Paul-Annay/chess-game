import { ChessProvider } from './context/ChessContext';
import { ChessBoard } from './components/ChessBoard';
import { MoveHistory } from './components/MoveHistory';
import { CapturedPieces } from './components/CapturedPieces';
import { GameControls } from './components/GameControls';
import { GameOverModal } from './components/GameOverModal';

function App() {
  return (
    <ChessProvider>
      <div className="min-h-screen bg-slate-50 p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8">Chess Game</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left Sidebar - Controls */}
            <div className="order-2 lg:order-1">
              <GameControls />
            </div>
            
            {/* Center - Board */}
            <div className="order-1 lg:order-2 flex justify-center items-start">
              <ChessBoard />
            </div>
            
            {/* Right Sidebar - History and Captured */}
            <div className="order-3 space-y-4">
              <MoveHistory />
              <CapturedPieces />
            </div>
          </div>
          
          <GameOverModal />
        </div>
      </div>
    </ChessProvider>
  );
}

export default App;
