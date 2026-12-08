const mancalaBoardEl = document.getElementById('mancalaBoard');
const mancalaStatusEl = document.getElementById('mancalaStatus');
const mancalaPlayerStoreEl = document.getElementById('mancalaPlayerStore');
const mancalaAiStoreEl = document.getElementById('mancalaAiStore');
const mancalaNewBtn = document.getElementById('mancalaNew');
let mancalaBoard = [];
let mancalaTurn = 0;
let mancalaFinished = false;
let mancalaAiTimer = null;

function mancalaPits(side) {
  return side === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
}

function mancalaMoves(board, side) {
  return mancalaPits(side).filter(index => board[index] > 0);
}

function mancalaIsOver(board) {
  return mancalaPits(0).every(index => board[index] === 0) || mancalaPits(1).every(index => board[index] === 0);
}

function mancalaSweep(board) {
  const result = [...board];
  mancalaPits(0).forEach(index => { result[6] += result[index]; result[index] = 0; });
  mancalaPits(1).forEach(index => { result[13] += result[index]; result[index] = 0; });
  return result;
}

function mancalaPlay(board, pit, side) {
  const next = [...board];
  let seeds = next[pit];
  next[pit] = 0;
  let position = pit;
  while (seeds > 0) {
    position = (position + 1) % 14;
    if ((side === 0 && position === 13) || (side === 1 && position === 6)) continue;
    next[position]++;
    seeds--;
  }
  const ownPit = side === 0 ? position >= 0 && position <= 5 : position >= 7 && position <= 12;
  if (ownPit && next[position] === 1 && next[12 - position] > 0) {
    const store = side === 0 ? 6 : 13;
    next[store] += next[position] + next[12 - position];
    next[position] = 0;
    next[12 - position] = 0;
  }
  const extraTurn = position === (side === 0 ? 6 : 13);
  const finished = mancalaIsOver(next);
  return {
    board: finished ? mancalaSweep(next) : next,
    turn: extraTurn && !finished ? side : 1 - side,
    finished
  };
}

function mancalaEvaluate(board) {
  if (mancalaIsOver(board)) {
    const ended = mancalaSweep(board);
    return (ended[13] - ended[6]) * 100;
  }
  const aiPits = mancalaPits(1).reduce((sum, index) => sum + board[index], 0);
  const playerPits = mancalaPits(0).reduce((sum, index) => sum + board[index], 0);
  return (board[13] - board[6]) * 4 + aiPits - playerPits;
}

function mancalaSearch(board, side, depth, alpha, beta) {
  if (depth === 0 || mancalaIsOver(board)) return mancalaEvaluate(board);
  const moves = mancalaMoves(board, side);
  if (!moves.length) return mancalaEvaluate(board);
  if (side === 1) {
    let best = -Infinity;
    for (const pit of moves) {
      const state = mancalaPlay(board, pit, side);
      best = Math.max(best, mancalaSearch(state.board, state.turn, depth - 1, alpha, beta));
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const pit of moves) {
    const state = mancalaPlay(board, pit, side);
    best = Math.min(best, mancalaSearch(state.board, state.turn, depth - 1, alpha, beta));
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function mancalaChooseAiMove() {
  let bestPit = mancalaMoves(mancalaBoard, 1)[0];
  let bestScore = -Infinity;
  for (const pit of mancalaMoves(mancalaBoard, 1)) {
    const state = mancalaPlay(mancalaBoard, pit, 1);
    const score = mancalaSearch(state.board, state.turn, 5, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestPit = pit;
    }
  }
  return bestPit;
}

function renderMancala() {
  const keepFocus = mancalaBoardEl.contains(document.activeElement);
  mancalaBoardEl.replaceChildren();
  mancalaBoardEl.classList.toggle('ai-turn', mancalaTurn === 1);
  const aiStore = document.createElement('div');
  aiStore.className = 'mancala-store ai-store';
  aiStore.innerHTML = `<span>Computer</span><strong>${mancalaBoard[13]}</strong>`;
  const playerStore = document.createElement('div');
  playerStore.className = 'mancala-store player-store';
  playerStore.innerHTML = `<span>You</span><strong>${mancalaBoard[6]}</strong>`;
  mancalaBoardEl.append(aiStore, playerStore);
  for (let index = 12; index >= 7; index--) {
    const pit = document.createElement('button');
    pit.type = 'button';
    pit.className = 'mancala-pit computer-pit';
    pit.dataset.pit = String(index);
    pit.style.gridColumn = String(14 - index);
    pit.innerHTML = `<span>${mancalaBoard[index]}</span>`;
    pit.setAttribute('aria-label', `Computer pit with ${mancalaBoard[index]} seeds`);
    pit.disabled = true;
    mancalaBoardEl.appendChild(pit);
  }
  for (let index = 0; index < 6; index++) {
    const pit = document.createElement('button');
    pit.type = 'button';
    pit.className = 'mancala-pit player-pit';
    pit.dataset.pit = String(index);
    pit.style.gridColumn = String(index + 2);
    pit.innerHTML = `<span>${mancalaBoard[index]}</span>`;
    pit.setAttribute('aria-label', `Your pit ${index + 1} with ${mancalaBoard[index]} seeds`);
    pit.disabled = mancalaFinished || mancalaTurn !== 0 || mancalaBoard[index] === 0;
    mancalaBoardEl.appendChild(pit);
  }
  mancalaPlayerStoreEl.textContent = String(mancalaBoard[6]);
  mancalaAiStoreEl.textContent = String(mancalaBoard[13]);
  if (keepFocus) {
    const focusTarget = mancalaBoardEl.querySelector('.player-pit:not(:disabled)') || mancalaBoardEl;
    setTimeout(() => focusTarget.focus(), 0);
  }
}

function finishMancala() {
  mancalaFinished = true;
  mancalaBoard = mancalaSweep(mancalaBoard);
  const player = mancalaBoard[6];
  const ai = mancalaBoard[13];
  mancalaStatusEl.textContent = player > ai ? `You win ${player}–${ai}!` : ai > player ? `Computer wins ${ai}–${player}.` : `It's a draw at ${player} each.`;
  renderMancala();
}

function makeMancalaMove(pit, side) {
  if (mancalaFinished || mancalaTurn !== side || mancalaBoard[pit] === 0) return;
  const state = mancalaPlay(mancalaBoard, pit, side);
  mancalaBoard = state.board;
  if (state.finished) {
    finishMancala();
    return;
  }
  mancalaTurn = state.turn;
  if (mancalaTurn === 0) {
    mancalaStatusEl.textContent = state.turn === side ? 'Last seed landed in your store — take another turn.' : 'Your turn. Choose one of your non-empty pits.';
  } else {
    mancalaStatusEl.textContent = state.turn === side ? 'Computer earned another turn.' : 'Computer is thinking...';
  }
  renderMancala();
  if (mancalaTurn === 1) {
    clearTimeout(mancalaAiTimer);
    mancalaAiTimer = setTimeout(playMancalaAi, 350);
  }
}

function playMancalaAi() {
  if (mancalaFinished || mancalaTurn !== 1) return;
  makeMancalaMove(mancalaChooseAiMove(), 1);
}

function startMancala() {
  clearTimeout(mancalaAiTimer);
  mancalaBoard = Array(14).fill(0);
  [...mancalaPits(0), ...mancalaPits(1)].forEach(index => { mancalaBoard[index] = 4; });
  mancalaTurn = 0;
  mancalaFinished = false;
  mancalaStatusEl.textContent = 'Choose one of your pits to sow its seeds.';
  renderMancala();
}

mancalaBoardEl.addEventListener('click', event => {
  const pit = event.target.closest('.mancala-pit');
  if (pit && pit.classList.contains('player-pit')) {
    pit.focus();
    makeMancalaMove(Number(pit.dataset.pit), 0);
  }
});
mancalaNewBtn.addEventListener('click', startMancala);

startMancala();
