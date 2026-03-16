import type { ReactNode } from "react";
import type { ActivePiece, Board } from "./types";
import { BOARD_COLS, BOARD_ROWS, PIECE_STYLES } from "./types";

type Props = {
  board: Board;
  active: ActivePiece;
  ghost: ActivePiece;
  showActive: boolean;
};

function buildCellKey(x: number, y: number) {
  return `${x}-${y}`;
}

function getPieceCells(piece: ActivePiece) {
  const cells = new Set<string>();

  piece.shape.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (!cell) {
        return;
      }

      cells.add(buildCellKey(piece.x + columnIndex, piece.y + rowIndex));
    });
  });

  return cells;
}

export default function BoardView({ board, active, ghost, showActive }: Props) {
  const cells: ReactNode[] = [];
  const activeCells = showActive ? getPieceCells(active) : new Set<string>();
  const ghostCells = showActive ? getPieceCells(ghost) : new Set<string>();

  for (let y = 0; y < BOARD_ROWS; y += 1) {
    for (let x = 0; x < BOARD_COLS; x += 1) {
      const lockedPiece = board[y][x];
      const cellKey = buildCellKey(x, y);
      const isActiveCell = activeCells.has(cellKey);
      const isGhostCell = !isActiveCell && ghostCells.has(cellKey);
      let background = "rgba(244, 239, 229, 0.08)";
      let borderColor = "rgba(255, 255, 255, 0.05)";
      let boxShadow = "none";

      if (lockedPiece) {
        background = PIECE_STYLES[lockedPiece].fill;
        borderColor = "rgba(255, 255, 255, 0.18)";
        boxShadow = `inset 0 -8px 12px ${PIECE_STYLES[lockedPiece].glow}`;
      }

      if (isGhostCell) {
        background = PIECE_STYLES[ghost.key].ghost;
        borderColor = PIECE_STYLES[ghost.key].fill;
      }

      if (isActiveCell) {
        background = PIECE_STYLES[active.key].fill;
        borderColor = "rgba(255, 255, 255, 0.24)";
        boxShadow = `inset 0 -10px 12px ${PIECE_STYLES[active.key].glow}`;
      }

      cells.push(
        <div
          key={`${x}-${y}`}
          className="h-4 w-4 rounded-[6px] border sm:h-5 sm:w-5 md:h-[22px] md:w-[22px]"
          style={{
            background,
            borderColor,
            boxShadow,
          }}
        />,
      );
    }
  }

  return (
    <div className="inline-flex rounded-[28px] bg-slate-950 p-3 shadow-[0_24px_70px_rgba(15,23,42,0.36)] sm:p-4">
      <div
        className="grid gap-[3px] rounded-[20px] bg-slate-900/80 p-2 sm:p-3"
        style={{ gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>
    </div>
  );
}
