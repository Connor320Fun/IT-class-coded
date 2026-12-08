const puzzle15BoardEl = document.getElementById('puzzle15Board');
const puzzle15MovesEl = document.getElementById('puzzle15Moves');
const puzzle15StatusEl = document.getElementById('puzzle15Status');
const puzzle15NewBtn = document.getElementById('puzzle15New');
let puzzle15Tiles = [];
let puzzle15Moves = 0;
let puzzle15Solved = false;

function puzzle15Neighbors(index) {
  const row = Math.floor(index / 4);
  const column = index % 4;
  return [
    ...(row > 0 ? [index - 4] : []),
    ...(row < 3 ? [index + 4] : []),
    ...(column > 0 ? [index - 1] : []),
    ...(column < 3 ? [index + 1] : [])
  ];
}

function renderPuzzle15() {
  const keepFocus = puzzle15BoardEl.contains(document.activeElement);
  const focusedIndex = document.activeElement.dataset?.index;
  puzzle15BoardEl.replaceChildren();
  puzzle15Tiles.forEach((value, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `puzzle15-tile${value ? '' : ' empty'}`;
    tile.dataset.index = String(index);
    tile.setAttribute('role', 'gridcell');
    tile.setAttribute('aria-label', value ? `Tile ${value}` : 'Empty space');
    tile.disabled = puzzle15Solved || !value || !puzzle15Neighbors(puzzle15Tiles.indexOf(0)).includes(index);
    tile.textContent = value ? String(value) : '';
    puzzle15BoardEl.appendChild(tile);
  });
  puzzle15MovesEl.textContent = String(puzzle15Moves);
  if (keepFocus) {
    const sameTile = focusedIndex === undefined
      ? null
      : puzzle15BoardEl.querySelector(`.puzzle15-tile[data-index="${focusedIndex}"]:not(:disabled)`);
    (sameTile || puzzle15BoardEl.querySelector('.puzzle15-tile:not(:disabled)') || puzzle15BoardEl).focus();
  }
}

function movePuzzle15(index) {
  if (puzzle15Solved || !puzzle15Neighbors(puzzle15Tiles.indexOf(0)).includes(index)) return;
  const empty = puzzle15Tiles.indexOf(0);
  [puzzle15Tiles[empty], puzzle15Tiles[index]] = [puzzle15Tiles[index], puzzle15Tiles[empty]];
  puzzle15Moves++;
  puzzle15Solved = puzzle15Tiles.every((value, tileIndex) => value === (tileIndex + 1) % 16);
  puzzle15StatusEl.textContent = puzzle15Solved ? `Solved in ${puzzle15Moves} moves. Great job!` : 'Put the tiles in order.';
  if (puzzle15Solved) puzzle15NewBtn.textContent = 'Play again';
  renderPuzzle15();
}

function startPuzzle15() {
  puzzle15Tiles = Array.from({ length: 16 }, (_, index) => (index + 1) % 16);
  let empty = 15;
  let previousEmpty = -1;
  for (let turn = 0; turn < 180; turn++) {
    const options = puzzle15Neighbors(empty).filter(index => index !== previousEmpty);
    const next = options[Math.floor(Math.random() * options.length)];
    [puzzle15Tiles[empty], puzzle15Tiles[next]] = [puzzle15Tiles[next], puzzle15Tiles[empty]];
    previousEmpty = empty;
    empty = next;
  }
  if (puzzle15Tiles.every((value, index) => value === (index + 1) % 16)) {
    [puzzle15Tiles[15], puzzle15Tiles[14]] = [puzzle15Tiles[14], puzzle15Tiles[15]];
  }
  puzzle15Moves = 0;
  puzzle15Solved = false;
  puzzle15StatusEl.textContent = 'Put the tiles in order.';
  puzzle15NewBtn.textContent = 'Shuffle puzzle';
  renderPuzzle15();
}

puzzle15BoardEl.addEventListener('click', event => {
  const tile = event.target.closest('.puzzle15-tile');
  if (tile) movePuzzle15(Number(tile.dataset.index));
});
puzzle15BoardEl.addEventListener('keydown', event => {
  const directions = { ArrowUp: 4, ArrowDown: -4, ArrowLeft: 1, ArrowRight: -1 };
  const shift = directions[event.key];
  if (shift === undefined) return;
  event.preventDefault();
  const empty = puzzle15Tiles.indexOf(0);
  const row = Math.floor(empty / 4);
  const column = empty % 4;
  if ((event.key === 'ArrowUp' && row < 3) ||
      (event.key === 'ArrowDown' && row > 0) ||
      (event.key === 'ArrowLeft' && column < 3) ||
      (event.key === 'ArrowRight' && column > 0)) movePuzzle15(empty + shift);
});
puzzle15NewBtn.addEventListener('click', startPuzzle15);

startPuzzle15();
