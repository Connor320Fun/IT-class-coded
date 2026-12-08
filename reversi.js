const reversiBoardEl = document.getElementById('reversiBoard');
const reversiStatusEl = document.getElementById('reversiStatus');
const reversiPlayerScoreEl = document.getElementById('reversiPlayerScore');
const reversiAiScoreEl = document.getElementById('reversiAiScore');
const reversiNewBtn = document.getElementById('reversiNew');
const reversiDirections = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
let reversiBoard = [];
let reversiTurn = 1;
let reversiFinished = false;
let reversiAiTimer = null;

function reversiInside(row, column) {
  return row >= 0 && row < 8 && column >= 0 && column < 8;
}

function reversiFlips(board, row, column, side) {
  if (board[row][column] !== 0) return [];
  const flips = [];
  reversiDirections.forEach(([dr, dc]) => {
    const line = [];
    let r = row + dr;
    let c = column + dc;
    while (reversiInside(r, c) && board[r][c] === -side) {
      line.push([r, c]);
      r += dr;
      c += dc;
    }
    if (line.length && reversiInside(r, c) && board[r][c] === side) flips.push(...line);
  });
  return flips;
}

function reversiMoves(board, side) {
  const moves = [];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const flips = reversiFlips(board, row, column, side);
      if (flips.length) moves.push({ row, column, flips });
    }
  }
  return moves;
}

function reversiScores() {
  const discs = reversiBoard.flat();
  return [discs.filter(disc => disc === 1).length, discs.filter(disc => disc === -1).length];
}

function renderReversi() {
  const keepFocus = reversiBoardEl.contains(document.activeElement);
  reversiBoardEl.replaceChildren();
  const legal = reversiFinished || reversiTurn !== 1 ? [] : reversiMoves(reversiBoard, 1);
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const disc = reversiBoard[row][column];
      const isLegal = !disc && legal.some(move => move.row === row && move.column === column);
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = `reversi-cell${disc ? ` ${disc === 1 ? 'black' : 'white'}` : ''}`;
      if (isLegal) cell.classList.add('legal');
      cell.dataset.row = String(row);
      cell.dataset.column = String(column);
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${disc === 1 ? 'black disc' : disc === -1 ? 'white disc' : 'empty'}`);
      cell.disabled = reversiFinished || reversiTurn !== 1 || !isLegal;
      reversiBoardEl.appendChild(cell);
    }
  }
  const [player, ai] = reversiScores();
  reversiPlayerScoreEl.textContent = String(player);
  reversiAiScoreEl.textContent = String(ai);
  if (keepFocus) {
    const focusTarget = reversiBoardEl.querySelector('.reversi-cell:not(:disabled)') || reversiBoardEl;
    setTimeout(() => focusTarget.focus(), 0);
  }
}

function finishReversi() {
  reversiFinished = true;
  const [player, ai] = reversiScores();
  reversiStatusEl.textContent = player > ai ? `You win ${player}–${ai}!` : ai > player ? `Computer wins ${ai}–${player}.` : `It's a draw at ${player} each.`;
  renderReversi();
}

function continueReversi(sideJustPlayed) {
  const nextSide = -sideJustPlayed;
  const nextMoves = reversiMoves(reversiBoard, nextSide);
  const currentMoves = reversiMoves(reversiBoard, sideJustPlayed);
  if (!nextMoves.length && !currentMoves.length) {
    finishReversi();
    return;
  }
  if (nextMoves.length) reversiTurn = nextSide;
  else {
    reversiTurn = sideJustPlayed;
    reversiStatusEl.textContent = sideJustPlayed === 1 ? 'Computer has no legal move. Your turn again.' : 'You have no legal move. Computer plays again.';
  }
  renderReversi();
  if (reversiTurn === -1) {
    if (reversiStatusEl.textContent.indexOf('plays again') === -1) reversiStatusEl.textContent = 'Computer is thinking...';
    clearTimeout(reversiAiTimer);
    reversiAiTimer = setTimeout(playReversiAi, 350);
  } else if (nextMoves.length) reversiStatusEl.textContent = 'Your turn. Legal moves are highlighted.';
}

function placeReversiMove(move, side) {
  reversiBoard[move.row][move.column] = side;
  move.flips.forEach(([row, column]) => { reversiBoard[row][column] = side; });
  continueReversi(side);
}

function playReversiAi() {
  if (reversiFinished || reversiTurn !== -1) return;
  const moves = reversiMoves(reversiBoard, -1);
  if (!moves.length) {
    continueReversi(-1);
    return;
  }
  const corners = new Set(['0,0', '0,7', '7,0', '7,7']);
  const nearCorner = new Set(['0,1', '1,0', '1,1', '0,6', '1,6', '1,7', '6,0', '6,1', '7,1', '6,6', '6,7', '7,6']);
  moves.sort((a, b) => {
    const score = move => (corners.has(`${move.row},${move.column}`) ? 100 : 0) -
      (nearCorner.has(`${move.row},${move.column}`) ? 25 : 0) +
      ((move.row === 0 || move.row === 7 || move.column === 0 || move.column === 7) ? 6 : 0) +
      move.flips.length;
    return score(b) - score(a);
  });
  placeReversiMove(moves[0], -1);
}

function startReversi() {
  clearTimeout(reversiAiTimer);
  reversiBoard = Array.from({ length: 8 }, () => Array(8).fill(0));
  reversiBoard[3][3] = -1;
  reversiBoard[3][4] = 1;
  reversiBoard[4][3] = 1;
  reversiBoard[4][4] = -1;
  reversiTurn = 1;
  reversiFinished = false;
  reversiStatusEl.textContent = 'Your turn. Legal moves are highlighted.';
  renderReversi();
}

reversiBoardEl.addEventListener('click', event => {
  const cell = event.target.closest('.reversi-cell');
  if (!cell || reversiFinished || reversiTurn !== 1) return;
  const row = Number(cell.dataset.row);
  const column = Number(cell.dataset.column);
  const flips = reversiFlips(reversiBoard, row, column, 1);
  if (flips.length) {
    cell.focus();
    placeReversiMove({ row, column, flips }, 1);
  }
});
reversiNewBtn.addEventListener('click', startReversi);

startReversi();
