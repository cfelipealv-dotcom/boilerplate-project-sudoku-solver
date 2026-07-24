class SudokuSolver {

  constructor() {
    this.digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  }

  validate(puzzleString) {
    if (typeof puzzleString !== 'string' || /[^1-9.]/.test(puzzleString)) {
      return {
        valid: false,
        error: 'Invalid characters in puzzle'
      };
    }

    if (puzzleString.length !== 81) {
      return {
        valid: false,
        error: 'Expected puzzle to be 81 characters long'
      };
    }

    return { valid: true };
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const normalized = this.normalizePosition(row, column);

    if (!normalized) {
      return false;
    }

    for (let columnIndex = 0; columnIndex < 9; columnIndex += 1) {
      if (columnIndex === normalized.column) {
        continue;
      }

      if (puzzleString[(normalized.row * 9) + columnIndex] === value) {
        return false;
      }
    }

    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    const normalized = this.normalizePosition(row, column);

    if (!normalized) {
      return false;
    }

    for (let rowIndex = 0; rowIndex < 9; rowIndex += 1) {
      if (rowIndex === normalized.row) {
        continue;
      }

      if (puzzleString[(rowIndex * 9) + normalized.column] === value) {
        return false;
      }
    }

    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const normalized = this.normalizePosition(row, column);

    if (!normalized) {
      return false;
    }

    const startRow = Math.floor(normalized.row / 3) * 3;
    const startColumn = Math.floor(normalized.column / 3) * 3;

    for (let rowIndex = startRow; rowIndex < startRow + 3; rowIndex += 1) {
      for (let columnIndex = startColumn; columnIndex < startColumn + 3; columnIndex += 1) {
        if (rowIndex === normalized.row && columnIndex === normalized.column) {
          continue;
        }

        if (puzzleString[(rowIndex * 9) + columnIndex] === value) {
          return false;
        }
      }
    }

    return true;
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);

    if (!validation.valid || !this.isBoardConsistent(puzzleString)) {
      return false;
    }

    const board = puzzleString.split('');
    const solvedBoard = this.solveBoard(board);

    return solvedBoard ? solvedBoard.join('') : false;
  }

  normalizePosition(row, column) {
    let rowIndex = null;

    if (typeof row === 'string' && /^[A-I]$/i.test(row)) {
      rowIndex = row.toUpperCase().charCodeAt(0) - 65;
    } else if (Number.isInteger(row) && row >= 0 && row <= 8) {
      rowIndex = row;
    }

    const parsedColumn = Number(column);
    let columnIndex = null;

    if (Number.isInteger(parsedColumn) && parsedColumn >= 1 && parsedColumn <= 9) {
      columnIndex = parsedColumn - 1;
    } else if (Number.isInteger(parsedColumn) && parsedColumn >= 0 && parsedColumn <= 8) {
      columnIndex = parsedColumn;
    }

    if (rowIndex === null || columnIndex === null) {
      return null;
    }

    return { row: rowIndex, column: columnIndex };
  }

  getConflicts(puzzleString, row, column, value) {
    const conflicts = [];

    if (!this.checkRowPlacement(puzzleString, row, column, value)) {
      conflicts.push('row');
    }

    if (!this.checkColPlacement(puzzleString, row, column, value)) {
      conflicts.push('column');
    }

    if (!this.checkRegionPlacement(puzzleString, row, column, value)) {
      conflicts.push('region');
    }

    return conflicts;
  }

  isBoardConsistent(puzzleString) {
    for (let rowIndex = 0; rowIndex < 9; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 9; columnIndex += 1) {
        const value = puzzleString[(rowIndex * 9) + columnIndex];

        if (value === '.') {
          continue;
        }

        if (this.getConflicts(puzzleString, rowIndex, columnIndex + 1, value).length > 0) {
          return false;
        }
      }
    }

    return true;
  }

  findEmptyCell(board) {
    const index = board.indexOf('.');

    if (index === -1) {
      return null;
    }

    return {
      row: Math.floor(index / 9),
      column: index % 9
    };
  }

  canPlace(board, rowIndex, columnIndex, value) {
    const boardString = board.join('');

    return this.checkRowPlacement(boardString, rowIndex, columnIndex + 1, value)
      && this.checkColPlacement(boardString, rowIndex, columnIndex + 1, value)
      && this.checkRegionPlacement(boardString, rowIndex, columnIndex + 1, value);
  }

  solveBoard(board) {
    const emptyCell = this.findEmptyCell(board);

    if (!emptyCell) {
      return board;
    }

    const boardIndex = (emptyCell.row * 9) + emptyCell.column;

    for (const value of this.digits) {
      if (!this.canPlace(board, emptyCell.row, emptyCell.column, value)) {
        continue;
      }

      board[boardIndex] = value;

      const solvedBoard = this.solveBoard(board);

      if (solvedBoard) {
        return solvedBoard;
      }

      board[boardIndex] = '.';
    }

    return false;
  }
}

module.exports = SudokuSolver;

