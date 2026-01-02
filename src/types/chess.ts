export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k' | null;
export type PieceColor = 'w' | 'b' | null;

export interface Square {
  type: PieceType;
  color: PieceColor;
  position: string;
}

export type Board = Square[][];

export type Turn = 'white' | 'black';
export type GameMode = 'human-vs-human' | 'human-vs-ai';
export type PlayerColor = 'white' | 'black';

export interface CastlingRights {
  white: {
    kingSide: boolean;
    queenSide: boolean;
  };
  black: {
    kingSide: boolean;
    queenSide: boolean;
  };
}

export interface CheckStatus {
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  kingSquare: string | null;
}

export interface Move {
  from: string;
  to: string;
  piece: PieceType;
  color: PieceColor;
  captured: PieceType | null;
  notation: string;
  fen: string;
  promotion?: PieceType;
}

export interface GameState {
  board: Board;
  turn: Turn;
  history: Move[];
  castlingRights: CastlingRights;
  enPassantTarget: string | null;
  checkStatus: CheckStatus;
  selectedSquare: string | null;
  legalMoves: string[];
  halfmoveClock: number;
  positionHistory: string[];
}

export interface DrawStatus {
  isDraw: boolean;
  is50MoveRule: boolean;
  isThreeFoldRepetition: boolean;
  isInsufficientMaterial: boolean;
}

export interface ChessContextValue {
  gameState: GameState & { drawStatus?: DrawStatus };
  makeMove: (from: string, to: string, promotion?: PieceType) => boolean;
  selectSquare: (square: string | null) => void;
  resetGame: () => void;
  undoMove: () => void;
  flipBoard: () => void;
  isBoardFlipped: boolean;
  gameMode?: GameMode;
  playerColor?: PlayerColor;
  setGameMode?: (mode: GameMode) => void;
  setPlayerColor?: (color: PlayerColor) => void;
  isAITurn?: boolean;
}

