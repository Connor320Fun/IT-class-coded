const dotsSide = 3;
const dotsBoardEl = document.getElementById('dotsBoard');
const dotsStatusEl = document.getElementById('dotsStatus');
const dotsPlayerScoreEl = document.getElementById('dotsPlayerScore');
const dotsAiScoreEl = document.getElementById('dotsAiScore');
const dotsNewBtn = document.getElementById('dotsNew');
let dotsEdges = {};
let dotsBoxes = [];
let dotsTurn = 1;
let dotsFinished = false;
let dotsAiTimer = null;

function dotsEdgeKey(orientation, row, column) {
  return `${orientation}-${row}-${column}`;
}

function dotsBoxEdges(row, column) {
  return [
    dotsEdgeKey('h', row, column),
    dotsEdgeKey('h', row + 1, column),
    dotsEdgeKey('v', row, column),
    dotsEdgeKey('v', row, column + 1)
  ];
}

function dotsAdjacentBoxes(orientation, row, column) {
  return orientation === 'h'
    ? [[row, column], [row - 1, column]].filter(([r, c]) => r >= 0 && r < dotsSide && c >= 0 && c < dotsSide)
    : [[row, column], [row, column - 1]].filter(([r, c]) => r >= 0 && r < dotsSide && c >= 0 && c < dotsSide);
}

function dotsCompletedBy(orientation, row, column) {
  return dotsAdjacentBoxes(orientation, row, column).filter(([r, c]) =>
    dotsBoxes[r][c] === 0 && dotsBoxEdges(r, c).every(key => dotsEdges[key] !== 0));
}

function renderDots() {
  const keepFocus = dotsBoardEl.contains(document.activeElement);
  dotsBoardEl.replaceChildren();
  dotsBoardEl.style.setProperty('--dots-grid-size', String(dotsSide * 2 + 1));
  for (let row = 0; row <= dotsSide * 2; row++) {
    for (let column = 0; column <= dotsSide * 2; column++) {
      const isDot = row % 2 === 0 && column % 2 === 0;
      const isHorizontal = row % 2 === 0 && column % 2 === 1;
      const isVertical = row % 2 === 1 && column % 2 === 0;
      if (isDot) {
        const dot = document.createElement('span');
        dot.className = 'dots-dot';
        dot.setAttribute('aria-hidden', 'true');
        dotsBoardEl.appendChild(dot);
      } else if (isHorizontal || isVertical) {
        const orientation = isHorizontal ? 'h' : 'v';
        const edgeRow = isHorizontal ? row / 2 : (row - 1) / 2;
        const edgeColumn = isHorizontal ? (column - 1) / 2 : column / 2;
        const owner = dotsEdges[dotsEdgeKey(orientation, edgeRow, edgeColumn)];
        const edge = document.createElement('button');
        edge.type = 'button';
        edge.className = `dots-edge ${orientation === 'h' ? 'horizontal' : 'vertical'}${owner ? ` player-${owner}` : ''}`;
        edge.dataset.orientation = orientation;
        edge.dataset.row = String(edgeRow);
        edge.dataset.column = String(edgeColumn);
        edge.setAttribute('aria-label', `${owner ? (owner === 1 ? 'You' : 'Computer') + ' drew' : 'Draw'} ${orientation === 'h' ? 'horizontal' : 'vertical'} edge at row ${edgeRow + 1}, column ${edgeColumn + 1}`);
        edge.disabled = dotsFinished || dotsTurn !== 1 || owner !== 0;
        dotsBoardEl.appendChild(edge);
      } else {
        const boxRow = (row - 1) / 2;
        const boxColumn = (column - 1) / 2;
        const box = document.createElement('span');
        box.className = `dots-box${dotsBoxes[boxRow][boxColumn] ? ` claimed player-${dotsBoxes[boxRow][boxColumn]}` : ''}`;
        box.textContent = dotsBoxes[boxRow][boxColumn] === 1 ? '●' : dotsBoxes[boxRow][boxColumn] === -1 ? '●' : '';
        box.setAttribute('aria-label', dotsBoxes[boxRow][boxColumn] === 1 ? 'Claimed by you' : dotsBoxes[boxRow][boxColumn] === -1 ? 'Claimed by computer' : 'Unclaimed box');
        dotsBoardEl.appendChild(box);
      }
    }
  }
  dotsPlayerScoreEl.textContent = String(dotsBoxes.flat().filter(owner => owner === 1).length);
  dotsAiScoreEl.textContent = String(dotsBoxes.flat().filter(owner => owner === -1).length);
  if (keepFocus) {
    const focusTarget = dotsBoardEl.querySelector('.dots-edge:not(:disabled)') || dotsBoardEl;
    setTimeout(() => focusTarget.focus(), 0);
  }
}

function makeDotsMove(orientation, row, column, side) {
  const key = dotsEdgeKey(orientation, row, column);
  if (dotsFinished || dotsEdges[key] !== 0) return false;
  dotsEdges[key] = side;
  const claimed = dotsCompletedBy(orientation, row, column);
  claimed.forEach(([boxRow, boxColumn]) => { dotsBoxes[boxRow][boxColumn] = side; });
  if (dotsEdgesLeft() === 0) {
    dotsFinished = true;
    const playerScore = dotsBoxes.flat().filter(owner => owner === 1).length;
    const aiScore = dotsBoxes.flat().filter(owner => owner === -1).length;
    dotsStatusEl.textContent = playerScore > aiScore ? `You win ${playerScore}–${aiScore}!` : aiScore > playerScore ? `Computer wins ${aiScore}–${playerScore}.` : `It's a draw at ${playerScore} each.`;
  } else if (claimed.length) {
    dotsTurn = side;
    dotsStatusEl.textContent = side === 1 ? `You completed ${claimed.length} ${claimed.length === 1 ? 'box' : 'boxes'} — go again.` : `Computer completed ${claimed.length} ${claimed.length === 1 ? 'box' : 'boxes'} and plays again.`;
  } else {
    dotsTurn = -side;
    dotsStatusEl.textContent = side === 1 ? 'Computer is thinking...' : 'Your turn. Select any unmarked edge.';
  }
  renderDots();
  if (!dotsFinished && dotsTurn === -1) {
    clearTimeout(dotsAiTimer);
    dotsAiTimer = setTimeout(playDotsAi, 350);
  }
  return true;
}

function dotsEdgesLeft() {
  return Object.values(dotsEdges).filter(owner => owner === 0).length;
}

function playDotsAi() {
  if (dotsFinished || dotsTurn !== -1) return;
  const moves = Object.keys(dotsEdges).filter(key => dotsEdges[key] === 0).map(key => {
    const [orientation, row, column] = key.split('-');
    const r = Number(row);
    const c = Number(column);
    const adjacent = dotsAdjacentBoxes(orientation, r, c).filter(([boxRow, boxColumn]) => dotsBoxes[boxRow][boxColumn] === 0);
    const completes = dotsCompletedBy(orientation, r, c).length;
    const gifts = adjacent.filter(([boxRow, boxColumn]) =>
      dotsBoxEdges(boxRow, boxColumn).filter(edgeKey => dotsEdges[edgeKey] !== 0).length === 2).length;
    return { orientation, row: r, column: c, completes, gifts };
  });
  moves.sort((a, b) => b.completes - a.completes || a.gifts - b.gifts || Math.random() - 0.5);
  const move = moves[0];
  if (move) makeDotsMove(move.orientation, move.row, move.column, -1);
}

function startDots() {
  clearTimeout(dotsAiTimer);
  dotsEdges = {};
  for (let row = 0; row <= dotsSide; row++) {
    for (let column = 0; column < dotsSide; column++) dotsEdges[dotsEdgeKey('h', row, column)] = 0;
  }
  for (let row = 0; row < dotsSide; row++) {
    for (let column = 0; column <= dotsSide; column++) dotsEdges[dotsEdgeKey('v', row, column)] = 0;
  }
  dotsBoxes = Array.from({ length: dotsSide }, () => Array(dotsSide).fill(0));
  dotsTurn = 1;
  dotsFinished = false;
  dotsStatusEl.textContent = 'Your turn. Select any unmarked edge.';
  renderDots();
}

dotsBoardEl.addEventListener('click', event => {
  const edge = event.target.closest('.dots-edge');
  if (edge && dotsTurn === 1) {
    edge.focus();
    makeDotsMove(edge.dataset.orientation, Number(edge.dataset.row), Number(edge.dataset.column), 1);
  }
});
dotsNewBtn.addEventListener('click', startDots);

startDots();
