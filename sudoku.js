const sudokuGridEl = document.getElementById('sudokuGrid');
const sudokuStatus = document.getElementById('sudokuStatus');
const sudokuPuzzleBase = [
  '530070000',
  '600195000',
  '098000060',
  '800060003',
  '400803001',
  '700020006',
  '060000280',
  '000419005',
  '000080079'
].map(row => row.split('').map(Number));
const sudokuSolutionBase = [
  '534678912',
  '672195348',
  '198342567',
  '859761423',
  '426853791',
  '713924856',
  '961537284',
  '287419635',
  '345286179'
].map(row => row.split('').map(Number));
let sudokuSolution = [];
let sudokuCells = [];
let sudokuSelectedIndex = null;

function shuffleSudoku(values) {
  const shuffled = values.slice();
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function sudokuGroupOrder() {
  return shuffleSudoku([0, 1, 2]).flatMap(group =>
    shuffleSudoku([0, 1, 2]).map(offset => group * 3 + offset)
  );
}

function makeSudokuPuzzle() {
  const rows = sudokuGroupOrder();
  const columns = sudokuGroupOrder();
  const digits = [0, ...shuffleSudoku([1, 2, 3, 4, 5, 6, 7, 8, 9])];
  sudokuSolution = rows.map(row =>
    columns.map(column => digits[sudokuSolutionBase[row][column]])
  );
  const puzzle = rows.map(row =>
    columns.map(column => digits[sudokuPuzzleBase[row][column]])
  );
  return puzzle;
}

function sudokuHasConflict(index, value) {
  const row = Math.floor(index / 9);
  const column = index % 9;
  const boxRow = Math.floor(row / 3) * 3;
  const boxColumn = Math.floor(column / 3) * 3;
  return sudokuCells.some((cell, otherIndex) => {
    if (otherIndex === index || cell.value !== value) return false;
    const otherRow = Math.floor(otherIndex / 9);
    const otherColumn = otherIndex % 9;
    return otherRow === row || otherColumn === column ||
      (Math.floor(otherRow / 3) * 3 === boxRow && Math.floor(otherColumn / 3) * 3 === boxColumn);
  });
}

function updateSudokuHighlights() {
  const selectedRow = sudokuSelectedIndex === null ? -1 : Math.floor(sudokuSelectedIndex / 9);
  const selectedColumn = sudokuSelectedIndex === null ? -1 : sudokuSelectedIndex % 9;
  sudokuCells.forEach((cell, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    cell.classList.toggle('selected', index === sudokuSelectedIndex);
    cell.classList.toggle('peer', sudokuSelectedIndex !== null &&
      (row === selectedRow || column === selectedColumn ||
        (Math.floor(row / 3) === Math.floor(selectedRow / 3) && Math.floor(column / 3) === Math.floor(selectedColumn / 3))));
    cell.classList.toggle('conflict', cell.value !== '' && sudokuHasConflict(index, cell.value));
  });
}

function renderSudokuPuzzle(puzzle) {
  sudokuGridEl.replaceChildren();
  sudokuCells = [];
  puzzle.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
    const index = rowIndex * 9 + columnIndex;
    const cell = document.createElement('input');
    cell.type = 'text';
    cell.inputMode = 'numeric';
    cell.maxLength = 1;
    cell.className = 'sudoku-cell';
    cell.value = value ? String(value) : '';
    cell.readOnly = value !== 0;
    cell.setAttribute('aria-label', `Row ${rowIndex + 1}, column ${columnIndex + 1}${value ? ', given' : ''}`);
    if (value) cell.classList.add('given');
    if (columnIndex === 2 || columnIndex === 5) cell.classList.add('box-right');
    if (rowIndex === 2 || rowIndex === 5) cell.classList.add('box-bottom');
    cell.addEventListener('focus', () => {
      sudokuSelectedIndex = index;
      updateSudokuHighlights();
    });
    cell.addEventListener('input', () => {
      if (cell.readOnly) return;
      cell.value = cell.value.replace(/[^1-9]/g, '').slice(-1);
      sudokuSelectedIndex = index;
      cell.classList.remove('incorrect');
      sudokuStatus.textContent = 'Keep each number unique in its row, column, and box.';
      updateSudokuHighlights();
    });
    sudokuGridEl.appendChild(cell);
    sudokuCells.push(cell);
  }));
  sudokuSelectedIndex = null;
  sudokuStatus.textContent = 'Select an empty square and enter a number.';
  updateSudokuHighlights();
}

function enterSudokuValue(value) {
  if (sudokuSelectedIndex === null) {
    sudokuStatus.textContent = 'Select an empty square first.';
    return;
  }
  const cell = sudokuCells[sudokuSelectedIndex];
  if (cell.readOnly) {
    sudokuStatus.textContent = 'Choose an empty square to enter a number.';
    return;
  }
  cell.value = value === 'clear' ? '' : value;
  cell.classList.remove('incorrect');
  cell.focus();
  updateSudokuHighlights();
}

function checkSudokuPuzzle() {
  const empty = sudokuCells.some(cell => cell.value === '');
  if (empty) {
    sudokuStatus.textContent = 'Fill every square before checking the puzzle.';
    return;
  }
  let incorrect = 0;
  sudokuCells.forEach((cell, index) => {
    const isWrong = Number(cell.value) !== sudokuSolution[Math.floor(index / 9)][index % 9];
    cell.classList.toggle('incorrect', isWrong);
    if (isWrong) incorrect++;
  });
  if (incorrect === 0) {
    sudokuStatus.textContent = 'Solved! You completed the Sudoku puzzle.';
  } else {
    sudokuStatus.textContent = `${incorrect} ${incorrect === 1 ? 'number is' : 'numbers are'} incorrect. Keep going!`;
  }
}

document.querySelectorAll('[data-sudoku-value]').forEach(button => {
  button.addEventListener('click', () => enterSudokuValue(button.dataset.sudokuValue));
});
document.getElementById('sudokuCheck').addEventListener('click', checkSudokuPuzzle);
document.getElementById('sudokuNew').addEventListener('click', () => renderSudokuPuzzle(makeSudokuPuzzle()));

renderSudokuPuzzle(makeSudokuPuzzle());
