const mazeRunnerSize = 13;
const mazeRunnerBoardEl = document.getElementById('mazeRunnerBoard');
const mazeRunnerMovesEl = document.getElementById('mazeRunnerMoves');
const mazeRunnerStatus = document.getElementById('mazeRunnerStatus');
const mazeRunnerNewBtn = document.getElementById('mazeRunnerNew');
let mazeRunnerMaze = [];
let mazeRunnerPlayer = { row: 1, column: 1 };
let mazeRunnerMoves = 0;
let mazeRunnerFinished = false;

function createMazeRunnerMaze() {
  const maze = Array.from({ length: mazeRunnerSize }, () => Array(mazeRunnerSize).fill('#'));
  const stack = [[1, 1]];
  const visited = new Set(['1,1']);
  maze[1][1] = ' ';

  while (stack.length) {
    const [row, column] = stack[stack.length - 1];
    const neighbors = [
      [row - 2, column, row - 1, column],
      [row + 2, column, row + 1, column],
      [row, column - 2, row, column - 1],
      [row, column + 2, row, column + 1]
    ].filter(([nextRow, nextColumn]) =>
      nextRow > 0 && nextRow < mazeRunnerSize - 1 &&
      nextColumn > 0 && nextColumn < mazeRunnerSize - 1 &&
      !visited.has(`${nextRow},${nextColumn}`)
    );
    if (!neighbors.length) {
      stack.pop();
      continue;
    }
    const [nextRow, nextColumn, wallRow, wallColumn] =
      neighbors[Math.floor(Math.random() * neighbors.length)];
    maze[wallRow][wallColumn] = ' ';
    maze[nextRow][nextColumn] = ' ';
    visited.add(`${nextRow},${nextColumn}`);
    stack.push([nextRow, nextColumn]);
  }
  return maze;
}

function renderMazeRunner() {
  mazeRunnerBoardEl.replaceChildren();
  mazeRunnerBoardEl.style.setProperty('--maze-size', String(mazeRunnerSize));
  mazeRunnerMaze.forEach((row, rowIndex) => row.forEach((cell, columnIndex) => {
    const tile = document.createElement('div');
    tile.className = 'maze-cell';
    tile.setAttribute('role', 'gridcell');
    if (cell === '#') {
      tile.classList.add('wall');
      tile.setAttribute('aria-label', 'Wall');
    } else if (mazeRunnerPlayer.row === rowIndex && mazeRunnerPlayer.column === columnIndex) {
      tile.classList.add('player');
      tile.textContent = '●';
      tile.setAttribute('aria-label', 'Your position');
    } else if (rowIndex === mazeRunnerSize - 2 && columnIndex === mazeRunnerSize - 2) {
      tile.classList.add('goal');
      tile.textContent = '★';
      tile.setAttribute('aria-label', 'Exit');
    } else {
      tile.setAttribute('aria-label', 'Open path');
    }
    mazeRunnerBoardEl.appendChild(tile);
  }));
}

function moveMazeRunner(direction) {
  if (mazeRunnerFinished) return;
  const changes = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1]
  };
  const [rowChange, columnChange] = changes[direction];
  const nextRow = mazeRunnerPlayer.row + rowChange;
  const nextColumn = mazeRunnerPlayer.column + columnChange;
  if (mazeRunnerMaze[nextRow]?.[nextColumn] === undefined || mazeRunnerMaze[nextRow][nextColumn] === '#') return;

  mazeRunnerPlayer = { row: nextRow, column: nextColumn };
  mazeRunnerMoves++;
  mazeRunnerMovesEl.textContent = String(mazeRunnerMoves);
  if (nextRow === mazeRunnerSize - 2 && nextColumn === mazeRunnerSize - 2) {
    mazeRunnerFinished = true;
    mazeRunnerStatus.textContent = `You found the exit in ${mazeRunnerMoves} moves!`;
    mazeRunnerNewBtn.textContent = 'Play again';
  }
  renderMazeRunner();
}

function startMazeRunner() {
  mazeRunnerMaze = createMazeRunnerMaze();
  mazeRunnerPlayer = { row: 1, column: 1 };
  mazeRunnerMoves = 0;
  mazeRunnerFinished = false;
  mazeRunnerMovesEl.textContent = '0';
  mazeRunnerStatus.textContent = 'Find the green exit.';
  mazeRunnerNewBtn.textContent = 'New maze';
  renderMazeRunner();
}

mazeRunnerNewBtn.addEventListener('click', startMazeRunner);
document.querySelectorAll('[data-maze-move]').forEach(button => {
  button.addEventListener('click', () => moveMazeRunner(button.dataset.mazeMove));
});
document.addEventListener('keydown', event => {
  const directions = {
    ArrowUp: 'up', w: 'up',
    ArrowDown: 'down', s: 'down',
    ArrowLeft: 'left', a: 'left',
    ArrowRight: 'right', d: 'right'
  };
  const direction = directions[event.key] || directions[event.key.toLowerCase()];
  if (!direction) return;
  event.preventDefault();
  moveMazeRunner(direction);
});

startMazeRunner();
