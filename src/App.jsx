import React,{ useState } from "react";

const createEmptyBoard = () =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => ""));

function findConflictingCells(board) {
  const conflicts = new Set();

  const checkGroup = (cells) => {
    const positionsByValue = new Map();

    cells.forEach(([row, column]) => {
      const value = board[row][column];
      if (!value) return;

      const positions = positionsByValue.get(value) ?? [];
      positions.push([row, column]);
      positionsByValue.set(value, positions);
    });

    positionsByValue.forEach((positions) => {
      if (positions.length > 1) {
        positions.forEach(([row, column]) => conflicts.add(`${row}-${column}`));
      }
    });
  };

  for (let index = 0; index < 9; index += 1) {
    checkGroup(Array.from({ length: 9 }, (_, offset) => [index, offset]));
    checkGroup(Array.from({ length: 9 }, (_, offset) => [offset, index]));
  }

  for (let boxRow = 0; boxRow < 9; boxRow += 3) {
    for (let boxColumn = 0; boxColumn < 9; boxColumn += 3) {
      const box = [];
      for (let row = boxRow; row < boxRow + 3; row += 1) {
        for (let column = boxColumn; column < boxColumn + 3; column += 1) {
          box.push([row, column]);
        }
      }
      checkGroup(box);
    }
  }

  return conflicts;
}

export default function App() {
  const [board, setBoard] = useState(createEmptyBoard);
  const [message, setMessage] = useState("");
  const [conflictingCells, setConflictingCells] = useState(() => new Set());

  const updateCell = (row, column, value) => {
    const nextBoard = board.map((currentRow) => [...currentRow]);
    nextBoard[row][column] = /^[1-9]$/.test(value) ? value : "";
    setBoard(nextBoard);
    setMessage("");
    setConflictingCells(new Set());
  };

  const validateBoard = () => {
    const conflicts = findConflictingCells(board);
    setConflictingCells(conflicts);
    setMessage(
      conflicts.size > 0
        ? "Invalid Sudoku! Conflicts found."
        : "Sudoku is valid so far!",
    );
  };

  const clearBoard = () => {
    setBoard(createEmptyBoard());
    setMessage("");
    setConflictingCells(new Set());
  };

  return (
    <main className="app">
      <section className="validator" aria-labelledby="page-title">
        <h1 id="page-title">Sudoku Validator</h1>
        <p className="instructions">
          Enter numbers from 1 to 9. Empty cells are allowed; validate to check
          for duplicates in each row, column, and 3×3 box.
        </p>

        <div className="board" role="grid" aria-label="Sudoku board">
          {board.map((row, rowIndex) =>
            row.map((value, columnIndex) => {
              const isInvalid = conflictingCells.has(
                `${rowIndex}-${columnIndex}`,
              );
              return (
                <input
                  key={`${rowIndex}-${columnIndex}`}
                  aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                  aria-invalid={isInvalid}
                  className={`cell${isInvalid ? " invalid" : ""}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={value}
                  onChange={(event) =>
                    updateCell(rowIndex, columnIndex, event.target.value)
                  }
                />
              );
            }),
          )}
        </div>

        <div className="actions">
          <button type="button" className="validate-button" onClick={validateBoard}>
            Validate
          </button>
          <button type="button" className="clear-button" onClick={clearBoard}>
            Clear
          </button>
        </div>

        <p
          className={`message${conflictingCells.size > 0 ? " error" : message ? " success" : ""}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      </section>
    </main>
  );
}
