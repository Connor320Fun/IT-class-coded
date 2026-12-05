const wordSearchGridEl = document.getElementById('wordSearchGrid');
const wordSearchListEl = document.getElementById('wordSearchWords');
const wordSearchStatus = document.getElementById('wordSearchStatus');
const wordSearchNewBtn = document.getElementById('wordSearchNew');
const wordSearchSize = 12;
const wordSearchTargets = ['PUZZLE', 'ARCADE', 'BRAIN', 'LOGIC', 'GAMES', 'CHALLENGE', 'MEMORY', 'PLAYER'];
const wordSearchDirections = [
  [0, 1], [1, 0], [1, 1], [1, -1],
  [0, -1], [-1, 0], [-1, -1], [-1, 1]
];
let wordSearchGrid = [];
let wordSearchFound = new Set();
let wordSearchFoundCells = new Set();
let wordSearchStart = null;

function createWordSearchPuzzle() {
  wordSearchGrid = Array.from({ length: wordSearchSize }, () => Array(wordSearchSize).fill(''));
  wordSearchTargets.forEach(word => {
    let placed = false;
    for (let attempt = 0; attempt < 1200 && !placed; attempt++) {
      const [rowStep, columnStep] = wordSearchDirections[Math.floor(Math.random() * wordSearchDirections.length)];
      const row = Math.floor(Math.random() * wordSearchSize);
      const column = Math.floor(Math.random() * wordSearchSize);
      const endRow = row + rowStep * (word.length - 1);
      const endColumn = column + columnStep * (word.length - 1);
      if (endRow < 0 || endRow >= wordSearchSize || endColumn < 0 || endColumn >= wordSearchSize) continue;
      const fits = Array.from(word, (letter, index) => {
        const existing = wordSearchGrid[row + rowStep * index][column + columnStep * index];
        return !existing || existing === letter;
      }).every(Boolean);
      if (!fits) continue;
      Array.from(word, (letter, index) => {
        wordSearchGrid[row + rowStep * index][column + columnStep * index] = letter;
      });
      placed = true;
    }
    if (!placed) throw new Error(`Could not place word "${word}" in the puzzle grid.`);
  });
  wordSearchGrid.forEach(row => row.forEach((letter, column) => {
    if (!letter) row[column] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  }));
  wordSearchFound = new Set();
  wordSearchFoundCells = new Set();
  wordSearchStart = null;
  renderWordSearch();
  wordSearchStatus.textContent = 'Find all the words in the grid.';
}

function renderWordSearch() {
  wordSearchGridEl.replaceChildren();
  wordSearchGrid.forEach((row, rowIndex) => row.forEach((letter, columnIndex) => {
    const index = rowIndex * wordSearchSize + columnIndex;
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'wordsearch-cell';
    cell.textContent = letter;
    cell.dataset.index = String(index);
    cell.setAttribute('aria-label', `Row ${rowIndex + 1}, column ${columnIndex + 1}, ${letter}`);
    if (wordSearchFoundCells.has(index)) cell.classList.add('found');
    if (wordSearchStart === index) cell.classList.add('selected');
    wordSearchGridEl.appendChild(cell);
  }));

  wordSearchListEl.replaceChildren();
  wordSearchTargets.forEach(word => {
    const item = document.createElement('li');
    item.textContent = word;
    if (wordSearchFound.has(word)) item.classList.add('found');
    wordSearchListEl.appendChild(item);
  });
  wordSearchNewBtn.textContent = wordSearchFound.size === wordSearchTargets.length ? 'Play again' : 'New puzzle';
}

function getWordSearchPath(startIndex, endIndex) {
  const startRow = Math.floor(startIndex / wordSearchSize);
  const startColumn = startIndex % wordSearchSize;
  const endRow = Math.floor(endIndex / wordSearchSize);
  const endColumn = endIndex % wordSearchSize;
  const rowDifference = endRow - startRow;
  const columnDifference = endColumn - startColumn;
  if (rowDifference !== 0 && columnDifference !== 0 && Math.abs(rowDifference) !== Math.abs(columnDifference)) return null;
  const steps = Math.max(Math.abs(rowDifference), Math.abs(columnDifference));
  if (steps === 0) return [startIndex];
  const rowStep = Math.sign(rowDifference);
  const columnStep = Math.sign(columnDifference);
  return Array.from({ length: steps + 1 }, (_, step) =>
    (startRow + rowStep * step) * wordSearchSize + startColumn + columnStep * step
  );
}

function selectWordSearchCell(index) {
  if (wordSearchStart === null) {
    wordSearchStart = index;
    wordSearchStatus.textContent = 'Now click the last letter of the word.';
    renderWordSearch();
    return;
  }
  const path = getWordSearchPath(wordSearchStart, index);
  if (!path) {
    wordSearchStart = index;
    wordSearchStatus.textContent = 'Choose a straight line, then click its last letter.';
    renderWordSearch();
    return;
  }
  const selectedWord = path.map(cellIndex =>
    wordSearchGrid[Math.floor(cellIndex / wordSearchSize)][cellIndex % wordSearchSize]
  ).join('');
  const reversedWord = [...selectedWord].reverse().join('');
  const match = wordSearchTargets.find(word => word === selectedWord || word === reversedWord);
  if (!match) {
    wordSearchStart = null;
    wordSearchStatus.textContent = 'That selection is not one of the hidden words. Try again.';
    renderWordSearch();
    return;
  }
  if (wordSearchFound.has(match)) {
    wordSearchStart = null;
    wordSearchStatus.textContent = `${match} is already found.`;
    renderWordSearch();
    return;
  }
  wordSearchFound.add(match);
  path.forEach(cellIndex => wordSearchFoundCells.add(cellIndex));
  wordSearchStart = null;
  if (wordSearchFound.size === wordSearchTargets.length) {
    wordSearchStatus.textContent = 'Great job! You found every word.';
  } else {
    wordSearchStatus.textContent = `Found ${match}! ${wordSearchTargets.length - wordSearchFound.size} left.`;
  }
  renderWordSearch();
}

wordSearchGridEl.addEventListener('click', event => {
  const cell = event.target.closest('.wordsearch-cell');
  if (cell) selectWordSearchCell(Number(cell.dataset.index));
});
wordSearchNewBtn.addEventListener('click', createWordSearchPuzzle);

createWordSearchPuzzle();
