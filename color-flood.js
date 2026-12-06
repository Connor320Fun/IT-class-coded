const floodSize = 14;
const floodColors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];
const floodBoardEl = document.getElementById('floodBoard');
const floodPaletteEl = document.getElementById('floodPalette');
const floodMovesEl = document.getElementById('floodMoves');
const floodLimitEl = document.getElementById('floodLimit');
const floodFilledEl = document.getElementById('floodFilled');
const floodStatusEl = document.getElementById('floodStatus');
const floodNewBtn = document.getElementById('floodNew');
let floodBoard = [];
let floodMoves = 0;
let floodFinished = false;

function floodRegion() {
  const region = new Set([0]);
  const stack = [0];
  const startColor = floodBoard[0];
  while (stack.length) {
    const index = stack.pop();
    const row = Math.floor(index / floodSize);
    const column = index % floodSize;
    [row > 0 ? index - floodSize : -1, row < floodSize - 1 ? index + floodSize : -1,
      column > 0 ? index - 1 : -1, column < floodSize - 1 ? index + 1 : -1]
      .forEach(next => {
        if (next >= 0 && !region.has(next) && floodBoard[next] === startColor) {
          region.add(next);
          stack.push(next);
        }
      });
  }
  return region;
}

function renderFlood() {
  floodBoardEl.replaceChildren();
  floodBoard.forEach((color, index) => {
    const tile = document.createElement('span');
    tile.className = 'flood-cell';
    tile.style.backgroundColor = floodColors[color];
    tile.setAttribute('role', 'gridcell');
    tile.setAttribute('aria-label', `Tile ${Math.floor(index / floodSize) + 1}, color ${color + 1}`);
    floodBoardEl.appendChild(tile);
  });
  floodMovesEl.textContent = String(floodMoves);
  floodFilledEl.textContent = String(floodRegion().size);
  floodPaletteEl.querySelectorAll('button').forEach(button => {
    button.disabled = floodFinished || Number(button.dataset.color) === floodBoard[0];
    button.setAttribute('aria-pressed', String(Number(button.dataset.color) === floodBoard[0]));
  });
}

function chooseFloodColor(color) {
  if (floodFinished || color === floodBoard[0]) return;
  const region = floodRegion();
  region.forEach(index => { floodBoard[index] = color; });
  floodMoves++;
  if (floodRegion().size === floodBoard.length) {
    floodFinished = true;
    floodStatusEl.textContent = `You flooded the board in ${floodMoves} turns!`;
    floodNewBtn.textContent = 'Play again';
  } else if (floodMoves >= 30) {
    floodFinished = true;
    floodStatusEl.textContent = 'Out of turns! Try a new board.';
    floodNewBtn.textContent = 'Try again';
  }
  renderFlood();
}

function startFlood() {
  floodBoard = Array.from({ length: floodSize * floodSize }, () => Math.floor(Math.random() * floodColors.length));
  floodMoves = 0;
  floodFinished = false;
  floodStatusEl.textContent = 'Pick a color to grow your territory.';
  floodNewBtn.textContent = 'New board';
  renderFlood();
}

floodColors.forEach((color, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'flood-color';
  button.dataset.color = String(index);
  button.style.backgroundColor = color;
  button.setAttribute('aria-label', `Choose color ${index + 1}`);
  floodPaletteEl.appendChild(button);
});
floodPaletteEl.addEventListener('click', event => {
  const button = event.target.closest('.flood-color');
  if (button) chooseFloodColor(Number(button.dataset.color));
});
floodNewBtn.addEventListener('click', startFlood);
floodLimitEl.textContent = '30';

startFlood();
