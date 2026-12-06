const pegBoardSize = 7;
const pegBoardEl = document.getElementById('pegBoard');
const pegCountEl = document.getElementById('pegCount');
const pegMovesEl = document.getElementById('pegMoves');
const pegStatus = document.getElementById('pegStatus');
const pegNewBtn = document.getElementById('pegNew');
let pegHoles = [];
let pegSelected = null;
let pegMoves = 0;
let pegFinished = false;

function isPegHole(row, column) {
  return (row >= 2 && row <= 4) || (column >= 2 && column <= 4);
}

function canPegJump(from, to) {
  if (!pegHoles[from] || pegHoles[to]) return false;
  const fromRow = Math.floor(from / pegBoardSize);
  const fromColumn = from % pegBoardSize;
  const toRow = Math.floor(to / pegBoardSize);
  const toColumn = to % pegBoardSize;
  const rowDistance = toRow - fromRow;
  const columnDistance = toColumn - fromColumn;
  if (!((Math.abs(rowDistance) === 2 && columnDistance === 0) ||
    (Math.abs(columnDistance) === 2 && rowDistance === 0))) return false;
  const middle = (fromRow + rowDistance / 2) * pegBoardSize + fromColumn + columnDistance / 2;
  return pegHoles[middle] === true;
}

function hasPegMoves() {
  return pegHoles.some((hasPeg, from) => hasPeg && [
    from - pegBoardSize * 2,
    from + pegBoardSize * 2,
    from - 2,
    from + 2
  ].some(to => to >= 0 && to < pegHoles.length && canPegJump(from, to)));
}

function renderPegBoard() {
  pegBoardEl.replaceChildren();
  for (let row = 0; row < pegBoardSize; row++) {
    for (let column = 0; column < pegBoardSize; column++) {
      const index = row * pegBoardSize + column;
      if (!isPegHole(row, column)) {
        const voidCell = document.createElement('span');
        voidCell.className = 'peg-void';
        pegBoardEl.appendChild(voidCell);
        continue;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `peg-hole${pegHoles[index] ? ' occupied' : ' empty'}${pegSelected === index ? ' selected' : ''}`;
      button.dataset.index = String(index);
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${pegHoles[index] ? 'peg' : 'empty hole'}`);
      button.textContent = pegHoles[index] ? '●' : '○';
      button.disabled = pegFinished;
      pegBoardEl.appendChild(button);
    }
  }
  pegCountEl.textContent = String(pegHoles.filter(Boolean).length);
  pegMovesEl.textContent = String(pegMoves);
}

function handlePegSelection(index) {
  if (pegFinished) return;
  if (pegSelected === null) {
    if (!pegHoles[index]) {
      pegStatus.textContent = 'Select a peg first.';
      return;
    }
    pegSelected = index;
    pegStatus.textContent = 'Now select an empty hole two spaces away.';
    renderPegBoard();
    return;
  }
  if (pegSelected === index) {
    pegSelected = null;
    pegStatus.textContent = 'Selection cleared. Choose a peg.';
    renderPegBoard();
    return;
  }
  if (pegHoles[index]) {
    pegSelected = index;
    pegStatus.textContent = 'Peg selected. Choose an empty hole two spaces away.';
    renderPegBoard();
    return;
  }
  if (!canPegJump(pegSelected, index)) {
    pegStatus.textContent = 'That is not a legal jump. Choose a hole two spaces away over another peg.';
    return;
  }

  const fromRow = Math.floor(pegSelected / pegBoardSize);
  const fromColumn = pegSelected % pegBoardSize;
  const toRow = Math.floor(index / pegBoardSize);
  const toColumn = index % pegBoardSize;
  const middle = ((fromRow + toRow) / 2) * pegBoardSize + (fromColumn + toColumn) / 2;
  pegHoles[pegSelected] = false;
  pegHoles[middle] = false;
  pegHoles[index] = true;
  pegSelected = null;
  pegMoves++;

  const remaining = pegHoles.filter(Boolean).length;
  if (remaining === 1) {
    pegFinished = true;
    pegStatus.textContent = 'Perfect! You finished with one peg.';
    pegNewBtn.textContent = 'Play again';
  } else if (!hasPegMoves()) {
    pegFinished = true;
    pegStatus.textContent = `No moves left. You finished with ${remaining} pegs.`;
    pegNewBtn.textContent = 'Try again';
  } else {
    pegStatus.textContent = 'Good jump. Keep going!';
  }
  renderPegBoard();
}

function startPegSolitaire() {
  pegHoles = Array(pegBoardSize * pegBoardSize).fill(false);
  for (let row = 0; row < pegBoardSize; row++) {
    for (let column = 0; column < pegBoardSize; column++) {
      if (isPegHole(row, column)) pegHoles[row * pegBoardSize + column] = true;
    }
  }
  pegHoles[3 * pegBoardSize + 3] = false;
  pegSelected = null;
  pegMoves = 0;
  pegFinished = false;
  pegStatus.textContent = 'Select a peg, then select an empty hole to jump.';
  pegNewBtn.textContent = 'New game';
  renderPegBoard();
}

pegBoardEl.addEventListener('click', event => {
  const hole = event.target.closest('.peg-hole');
  if (hole) handlePegSelection(Number(hole.dataset.index));
});
pegNewBtn.addEventListener('click', startPegSolitaire);

startPegSolitaire();
