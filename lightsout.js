const lightsOutSize = 5;
const lightsOutBoardEl = document.getElementById('lightsOutBoard');
const lightsOutMovesEl = document.getElementById('lightsOutMoves');
const lightsOutStatus = document.getElementById('lightsOutStatus');
const lightsOutNewBtn = document.getElementById('lightsOutNew');
let lightsOutCells = [];
let lightsOutMoves = 0;
let lightsOutFinished = false;

function toggleLightsOut(index) {
  const row = Math.floor(index / lightsOutSize);
  const column = index % lightsOutSize;
  [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([rowChange, columnChange]) => {
    const nextRow = row + rowChange;
    const nextColumn = column + columnChange;
    if (nextRow < 0 || nextRow >= lightsOutSize || nextColumn < 0 || nextColumn >= lightsOutSize) return;
    const nextIndex = nextRow * lightsOutSize + nextColumn;
    lightsOutCells[nextIndex] = !lightsOutCells[nextIndex];
  });
}

function isLightsOutSolved() {
  return lightsOutCells.every(isOn => !isOn);
}

function renderLightsOut() {
  lightsOutBoardEl.replaceChildren();
  lightsOutCells.forEach((isOn, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `lightsout-cell${isOn ? ' on' : ''}`;
    button.dataset.index = String(index);
    button.setAttribute('role', 'gridcell');
    button.setAttribute('aria-label', `Row ${Math.floor(index / lightsOutSize) + 1}, column ${index % lightsOutSize + 1}, ${isOn ? 'on' : 'off'}`);
    button.setAttribute('aria-pressed', String(isOn));
    button.disabled = lightsOutFinished;
    lightsOutBoardEl.appendChild(button);
  });
  lightsOutMovesEl.textContent = String(lightsOutMoves);
}

function startLightsOut() {
  lightsOutCells = Array(lightsOutSize * lightsOutSize).fill(false);
  const positions = Array.from({ length: lightsOutCells.length }, (_, index) => index)
    .sort(() => Math.random() - 0.5)
    .slice(0, 12);
  positions.forEach(toggleLightsOut);
  lightsOutMoves = 0;
  lightsOutFinished = false;
  lightsOutStatus.textContent = 'Turn off all 25 lights.';
  lightsOutNewBtn.textContent = 'New puzzle';
  renderLightsOut();
}

lightsOutBoardEl.addEventListener('click', event => {
  const button = event.target.closest('.lightsout-cell');
  if (!button || lightsOutFinished) return;
  toggleLightsOut(Number(button.dataset.index));
  lightsOutMoves++;
  if (isLightsOutSolved()) {
    lightsOutFinished = true;
    lightsOutStatus.textContent = `All lights out in ${lightsOutMoves} moves!`;
    lightsOutNewBtn.textContent = 'Play again';
  }
  renderLightsOut();
});
lightsOutNewBtn.addEventListener('click', startLightsOut);

startLightsOut();
