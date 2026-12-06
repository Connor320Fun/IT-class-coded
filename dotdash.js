const dotDashSize = 15;
const dotDashBoardEl = document.getElementById('dotDashBoard');
const dotDashGemsEl = document.getElementById('dotDashGems');
const dotDashTimeEl = document.getElementById('dotDashTime');
const dotDashStatus = document.getElementById('dotDashStatus');
const dotDashNewBtn = document.getElementById('dotDashNew');
let dotDashMaze = [];
let dotDashGems = new Set();
let dotDashPlayer = { row: 1, column: 1 };
let dotDashTime = 90;
let dotDashTimer = null;
let dotDashRunning = false;

function createDotDashMaze() {
  const maze = Array.from({ length: dotDashSize }, () => Array(dotDashSize).fill('#'));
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
      nextRow > 0 && nextRow < dotDashSize - 1 &&
      nextColumn > 0 && nextColumn < dotDashSize - 1 &&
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

function renderDotDash() {
  dotDashBoardEl.replaceChildren();
  dotDashBoardEl.style.setProperty('--maze-size', String(dotDashSize));
  dotDashMaze.forEach((row, rowIndex) => row.forEach((cell, columnIndex) => {
    const button = document.createElement('button');
    const key = `${rowIndex},${columnIndex}`;
    button.type = 'button';
    button.className = 'maze-cell';
    button.setAttribute('role', 'gridcell');
    button.tabIndex = -1;
    if (cell === '#') {
      button.classList.add('wall');
      button.setAttribute('aria-label', 'Wall');
    } else if (dotDashPlayer.row === rowIndex && dotDashPlayer.column === columnIndex) {
      button.classList.add('player');
      button.textContent = '●';
      button.setAttribute('aria-label', 'Your position');
    } else if (rowIndex === dotDashSize - 2 && columnIndex === dotDashSize - 2) {
      button.classList.add('goal');
      button.textContent = dotDashGems.size ? '◇' : '★';
      button.setAttribute('aria-label', dotDashGems.size ? 'Exit locked' : 'Exit open');
    } else if (dotDashGems.has(key)) {
      button.classList.add('gem');
      button.textContent = '◆';
      button.setAttribute('aria-label', 'Gem');
    } else {
      button.setAttribute('aria-label', 'Open path');
    }
    dotDashBoardEl.appendChild(button);
  }));
  dotDashGemsEl.textContent = String(dotDashGems.size);
  dotDashTimeEl.textContent = String(dotDashTime);
}

function finishDotDash(won) {
  dotDashRunning = false;
  window.clearInterval(dotDashTimer);
  dotDashStatus.textContent = won ? 'All gems collected! You found the exit!' : 'Time is up. Try another maze!';
  dotDashNewBtn.textContent = 'Play again';
}

function moveDotDash(direction) {
  if (!dotDashRunning) return;
  const changes = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1]
  };
  const [rowChange, columnChange] = changes[direction];
  const nextRow = dotDashPlayer.row + rowChange;
  const nextColumn = dotDashPlayer.column + columnChange;
  if (dotDashMaze[nextRow]?.[nextColumn] === undefined || dotDashMaze[nextRow][nextColumn] === '#') return;

  dotDashPlayer = { row: nextRow, column: nextColumn };
  dotDashGems.delete(`${nextRow},${nextColumn}`);
  renderDotDash();
  if (dotDashGems.size === 0 && nextRow === dotDashSize - 2 && nextColumn === dotDashSize - 2) {
    finishDotDash(true);
    renderDotDash();
  } else if (dotDashGems.size === 0) {
    dotDashStatus.textContent = 'All gems found! Head to the glowing exit.';
  }
}

function startDotDash() {
  window.clearInterval(dotDashTimer);
  dotDashMaze = createDotDashMaze();
  dotDashPlayer = { row: 1, column: 1 };
  dotDashGems = new Set();
  dotDashMaze.forEach((row, rowIndex) => row.forEach((cell, columnIndex) => {
    if (cell === ' ' && !(rowIndex === 1 && columnIndex === 1) &&
      !(rowIndex === dotDashSize - 2 && columnIndex === dotDashSize - 2)) {
      dotDashGems.add(`${rowIndex},${columnIndex}`);
    }
  }));
  dotDashTime = 90;
  dotDashRunning = true;
  dotDashStatus.textContent = 'Collect every gem, then reach the exit!';
  dotDashNewBtn.textContent = 'New maze';
  renderDotDash();
  dotDashTimer = window.setInterval(() => {
    dotDashTime--;
    dotDashTimeEl.textContent = String(dotDashTime);
    if (dotDashTime <= 0) finishDotDash(false);
  }, 1000);
}

dotDashNewBtn.addEventListener('click', startDotDash);
document.querySelectorAll('[data-dotdash-move]').forEach(button => {
  button.addEventListener('click', () => moveDotDash(button.dataset.dotdashMove));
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
  moveDotDash(direction);
});

startDotDash();
