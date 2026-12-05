const tetrisWidth = 10;
const tetrisHeight = 20;
const tetrisBoardEl = document.getElementById('tetrisBoard');
const tetrisNextEl = document.getElementById('tetrisNext');
const tetrisScoreEl = document.getElementById('tetrisScore');
const tetrisLinesEl = document.getElementById('tetrisLines');
const tetrisBestEl = document.getElementById('tetrisBest');
const tetrisStatus = document.getElementById('tetrisStatus');
const tetrisStartBtn = document.getElementById('tetrisStart');
const tetrisPauseBtn = document.getElementById('tetrisPause');
const tetrisBestKey = 'arcade_tetris_best';
const tetrisShapes = [
  { type: 'i', matrix: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]] },
  { type: 'j', matrix: [[1,0,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]] },
  { type: 'l', matrix: [[0,0,1,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]] },
  { type: 'o', matrix: [[0,0,0,0],[0,1,1,0],[0,1,1,0],[0,0,0,0]] },
  { type: 's', matrix: [[0,1,1,0],[1,1,0,0],[0,0,0,0],[0,0,0,0]] },
  { type: 't', matrix: [[0,1,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]] },
  { type: 'z', matrix: [[1,1,0,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]] }
];
let tetrisBoard = [];
let tetrisPiece = null;
let tetrisNextPiece = null;
let tetrisScore = 0;
let tetrisLines = 0;
let tetrisRunning = false;
let tetrisPaused = false;
let tetrisTimer = null;
let tetrisCells = [];

function emptyTetrisBoard() {
  return Array.from({ length: tetrisHeight }, () => Array(tetrisWidth).fill(null));
}

function randomTetrisPiece() {
  const shape = tetrisShapes[Math.floor(Math.random() * tetrisShapes.length)];
  return {
    type: shape.type,
    matrix: shape.matrix.map(row => row.slice()),
    x: 3,
    y: 0
  };
}

function buildTetrisCells() {
  tetrisBoardEl.replaceChildren();
  tetrisCells = [];
  for (let index = 0; index < tetrisWidth * tetrisHeight; index++) {
    const cell = document.createElement('div');
    cell.className = 'tetris-cell';
    cell.setAttribute('role', 'gridcell');
    tetrisBoardEl.appendChild(cell);
    tetrisCells.push(cell);
  }
}

function renderTetrisNext() {
  tetrisNextEl.replaceChildren();
  const occupied = new Map();
  tetrisNextPiece.matrix.forEach((row, r) => row.forEach((value, c) => {
    if (value) occupied.set(r * 4 + c, tetrisNextPiece.type);
  }));
  for (let index = 0; index < 16; index++) {
    const cell = document.createElement('div');
    cell.className = 'tetris-next-cell';
    if (occupied.has(index)) cell.classList.add(`piece-${occupied.get(index)}`);
    tetrisNextEl.appendChild(cell);
  }
}

function renderTetris() {
  const visible = tetrisBoard.map(row => row.slice());
  if (tetrisPiece) {
    tetrisPiece.matrix.forEach((row, r) => row.forEach((value, c) => {
      const boardRow = tetrisPiece.y + r;
      const boardCol = tetrisPiece.x + c;
      if (value && boardRow >= 0 && boardRow < tetrisHeight && boardCol >= 0 && boardCol < tetrisWidth) {
        visible[boardRow][boardCol] = tetrisPiece.type;
      }
    }));
  }
  visible.flat().forEach((value, index) => {
    tetrisCells[index].className = 'tetris-cell';
    if (value) tetrisCells[index].classList.add(`piece-${value}`);
  });
  tetrisScoreEl.textContent = String(tetrisScore);
  tetrisLinesEl.textContent = String(tetrisLines);
  tetrisBestEl.textContent = localStorage.getItem(tetrisBestKey) || '0';
  renderTetrisNext();
}

function tetrisCollides(piece, x = piece.x, y = piece.y, matrix = piece.matrix) {
  return matrix.some((row, r) => row.some((value, c) => {
    if (!value) return false;
    const boardRow = y + r;
    const boardCol = x + c;
    return boardCol < 0 || boardCol >= tetrisWidth || boardRow >= tetrisHeight ||
      (boardRow >= 0 && tetrisBoard[boardRow][boardCol] !== null);
  }));
}

function startTetrisTimer() {
  clearInterval(tetrisTimer);
  if (!tetrisRunning || tetrisPaused) return;
  const interval = Math.max(110, 800 - Math.floor(tetrisLines / 10) * 65);
  tetrisTimer = setInterval(dropTetrisPiece, interval);
}

function spawnTetrisPiece() {
  tetrisPiece = tetrisNextPiece || randomTetrisPiece();
  tetrisPiece.x = 3;
  tetrisPiece.y = 0;
  tetrisNextPiece = randomTetrisPiece();
  if (tetrisCollides(tetrisPiece)) {
    finishTetrisGame();
    return;
  }
  renderTetris();
}

function finishTetrisGame() {
  clearInterval(tetrisTimer);
  tetrisRunning = false;
  tetrisPaused = false;
  tetrisPiece = null;
  tetrisStartBtn.textContent = 'Play again';
  tetrisPauseBtn.disabled = true;
  tetrisStatus.textContent = `Game over. Final score: ${tetrisScore}.`;
  const best = Number(localStorage.getItem(tetrisBestKey)) || 0;
  if (tetrisScore > best) localStorage.setItem(tetrisBestKey, String(tetrisScore));
  renderTetris();
}

function lockTetrisPiece() {
  let aboveBoard = false;
  tetrisPiece.matrix.forEach((row, r) => row.forEach((value, c) => {
    if (!value) return;
    const boardRow = tetrisPiece.y + r;
    const boardCol = tetrisPiece.x + c;
    if (boardRow < 0) aboveBoard = true;
    else tetrisBoard[boardRow][boardCol] = tetrisPiece.type;
  }));
  if (aboveBoard) {
    finishTetrisGame();
    return;
  }

  const remaining = tetrisBoard.filter(row => row.some(cell => cell === null));
  const cleared = tetrisHeight - remaining.length;
  if (cleared) {
    tetrisBoard = Array.from({ length: cleared }, () => Array(tetrisWidth).fill(null)).concat(remaining);
    tetrisLines += cleared;
    tetrisScore += [0, 100, 300, 500, 800][cleared] || cleared * 200;
    startTetrisTimer();
  }
  spawnTetrisPiece();
}

function dropTetrisPiece(softDrop = false) {
  if (!tetrisRunning || tetrisPaused || !tetrisPiece) return;
  if (!tetrisCollides(tetrisPiece, tetrisPiece.x, tetrisPiece.y + 1)) {
    tetrisPiece.y++;
    if (softDrop) tetrisScore++;
    renderTetris();
  } else {
    lockTetrisPiece();
  }
}

function moveTetrisPiece(dx, dy) {
  if (!tetrisRunning || tetrisPaused || !tetrisPiece) return;
  if (!tetrisCollides(tetrisPiece, tetrisPiece.x + dx, tetrisPiece.y + dy)) {
    tetrisPiece.x += dx;
    tetrisPiece.y += dy;
    renderTetris();
  } else if (dy > 0) {
    lockTetrisPiece();
  }
}

function rotateTetrisPiece() {
  if (!tetrisRunning || tetrisPaused || !tetrisPiece) return;
  const rotated = tetrisPiece.matrix[0].map((_, column) =>
    tetrisPiece.matrix.map(row => row[column]).reverse()
  );
  for (const offset of [0, -1, 1, -2, 2]) {
    if (!tetrisCollides(tetrisPiece, tetrisPiece.x + offset, tetrisPiece.y, rotated)) {
      tetrisPiece.x += offset;
      tetrisPiece.matrix = rotated;
      renderTetris();
      return;
    }
  }
}

function startTetrisGame() {
  clearInterval(tetrisTimer);
  tetrisBoard = emptyTetrisBoard();
  tetrisScore = 0;
  tetrisLines = 0;
  tetrisRunning = true;
  tetrisPaused = false;
  tetrisNextPiece = randomTetrisPiece();
  tetrisStartBtn.textContent = 'Restart game';
  tetrisPauseBtn.disabled = false;
  tetrisPauseBtn.textContent = 'Pause';
  tetrisStatus.textContent = 'Use ← → to move, ↑ to rotate, ↓ to drop, Space for hard drop.';
  spawnTetrisPiece();
  startTetrisTimer();
}

function toggleTetrisPause() {
  if (!tetrisRunning) return;
  tetrisPaused = !tetrisPaused;
  tetrisPauseBtn.textContent = tetrisPaused ? 'Resume' : 'Pause';
  tetrisStatus.textContent = tetrisPaused ? 'Paused. Press Resume to continue.' : 'Game resumed.';
  startTetrisTimer();
}

function handleTetrisAction(action) {
  if (action === 'left') moveTetrisPiece(-1, 0);
  else if (action === 'right') moveTetrisPiece(1, 0);
  else if (action === 'down') dropTetrisPiece(true);
  else if (action === 'rotate') rotateTetrisPiece();
  else if (action === 'drop' && tetrisRunning && !tetrisPaused && tetrisPiece) {
    let distance = 0;
    while (!tetrisCollides(tetrisPiece, tetrisPiece.x, tetrisPiece.y + 1)) {
      tetrisPiece.y++;
      distance++;
    }
    tetrisScore += distance * 2;
    lockTetrisPiece();
    renderTetris();
  }
}

document.querySelectorAll('[data-tetris-action]').forEach(button => {
  button.addEventListener('click', () => handleTetrisAction(button.dataset.tetrisAction));
});
tetrisStartBtn.addEventListener('click', startTetrisGame);
tetrisPauseBtn.addEventListener('click', toggleTetrisPause);
document.addEventListener('keydown', event => {
  if (['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(event.key)) event.preventDefault();
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') handleTetrisAction('left');
  else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') handleTetrisAction('right');
  else if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') handleTetrisAction('down');
  else if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') handleTetrisAction('rotate');
  else if (event.key === ' ') handleTetrisAction('drop');
});

buildTetrisCells();
tetrisBoard = emptyTetrisBoard();
tetrisNextPiece = randomTetrisPiece();
renderTetris();
