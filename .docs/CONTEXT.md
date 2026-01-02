This description is designed to be a "Master Prompt" for an AI IDE (like Windsurf, Cursor, or Bolt.new). It is structured to provide the AI with everything it needs to build a high-fidelity, front-end-only chess application from the ground up without requiring a backend.

---

# Project Specification: The Grandmaster Frontend (Chess)

## 1. Executive Summary

Build a professional-grade, interactive Chess application using **React (Vite)** and **Tailwind CSS**. This is a **client-side only** project. The application must handle all move validation, game state, and win/loss conditions locally in the browser. It should feature a modern, minimalist UI, support drag-and-drop, and provide real-time feedback.

---

## 2. Technical Core Architecture (Logic From Scratch)

Instead of relying on a library like `chess.js`, build the core engine manually to ensure full control over the state.

### A. The Data Model

* **Board State:** An  2D array (or a flat array of 64). Each cell is an object: `{ type: 'p' | 'r' | 'n' | 'b' | 'q' | 'k' | null, color: 'w' | 'b' | null, position: string }`.
* **Game State Object:** * `turn`: 'white' | 'black'
* `history`: Array of move objects (from, to, piece, captured piece, notation).
* `castlingRights`: `{ white: { kingSide: true, queenSide: true }, black: ... }`.
* `enPassantTarget`: Square coordinate or null.
* `checkStatus`: `{ isCheck: bool, isCheckmate: bool, isStalemate: bool, kingSquare: string }`.



### B. Move Validation Engine

Implement a modular logic system for each piece:

* **Sliding Pieces (Rook, Bishop, Queen):** Use directional vectors. Stop if an edge is reached or a piece is encountered (capture vs. blocked).
* **Stepping Pieces (Knight, King):** Fixed coordinate offsets (e.g., Knight: `[±1, ±2], [±2, ±1]`).
* **Special Logic (Pawns):** Double-step from starting rank, diagonal captures, and the `enPassantTarget` check.
* **Safety Check:** After every potential move, "simulate" the move on a ghost board. If the current player's King can be captured by any enemy piece in the next step, the move is **illegal** and must be reverted.

---

## 3. UI/UX & Components

The UI should be split into a **Main Game Container** with a 3-column layout (on desktop) or a stacked layout (on mobile).

### A. The Chessboard Component

* **Rendering:** Use CSS Grid for the 64 squares. Use high-quality SVG assets for pieces.
* **Interaction:** * **Drag-and-Drop:** Use `dnd-kit`.
* **Click-to-Move:** Click source square (highlight) → Click target square.


* **Visual Layers:**
* **Layer 1:** The board colors (Slate-200/Slate-500).
* **Layer 2:** Highlights (Last move: yellow; Selected: blue; Legal moves: translucent dots; Check: red radial gradient).
* **Layer 3:** Piece SVGs with smooth CSS transitions (`transform: translate`).



### B. Sidebars & Utilities

* **Move History:** A scrollable list showing moves in Standard Algebraic Notation (e.g., `1. e4 e5 2. Nf3...`).
* **Captured Pieces:** Visual "graveyard" for White and Black, calculating material advantage (e.g., "+3").
* **Promotion Modal:** An overlay that appears when a pawn hits the 8th rank, allowing selection of Queen, Rook, Bishop, or Knight.
* **Game Controls:** Buttons for "New Game", "Undo Move", and "Flip Board".

---

## 4. Game Flow & Rules

The AI should implement the full suite of FIDE rules:

1. **Castling:** King moves 2 squares, Rook jumps over. Check if squares are attacked or occupied.
2. **Pawn Promotion:** Trigger modal and pause the turn until a piece is selected.
3. **Draw Detection:** * **Stalemate:** No legal moves but not in check.
* **Insufficient Material:** (e.g., King vs King, King + Knight vs King).
* **50-move rule & 3-fold repetition:** Optional but preferred for "verbose" quality.



---

## 5. Development Roadmap for AI IDE

1. **Phase 1 (Setup):** Scaffolding with Vite + React, Tailwind, and a `constants.ts` file for piece values and initial FEN.
2. **Phase 2 (Logic):** Create `useChessGame.ts` hook. Focus on basic movement (Rook/Bishop) and the "Illegal Move" filter.
3. **Phase 3 (UI):** Build the `Square` and `Board` components. Implement the "ghost board" for drag previews.
4. **Phase 4 (Refinement):** Add Pawn promotion logic and the move history sidebar.
5. **Phase 5 (Polish):** Add sound effects for moves/captures and a "Win/Loss" announcement modal.

---

**Next Step:**
Would you like me to generate the specific **initialization code** for the `useChessGame` hook or the **Tailwind configuration** for the board's aesthetic?