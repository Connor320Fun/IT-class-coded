const solitaireMovesEl = document.getElementById('solitaireMoves');
const solitaireStockCountEl = document.getElementById('solitaireStockCount');
const solitaireStatus = document.getElementById('solitaireStatus');
const solitaireSuits = ['♠', '♥', '♦', '♣'];
let solitaireStock = [];
let solitaireWaste = [];
let solitaireFoundations = [[], [], [], []];
let solitaireTableau = [[], [], [], [], [], [], []];
let solitaireSelected = null;
let solitaireMoves = 0;

function createSolitaireDeck() {
  const cards = [];
  solitaireSuits.forEach(suit => {
    for (let rank = 1; rank <= 13; rank++) cards.push({ suit, rank, faceUp: false });
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function solitaireRankName(rank) {
  return ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[rank] || String(rank);
}

function solitaireCardName(card) {
  const suitName = ({ '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' })[card.suit];
  return `${solitaireRankName(card.rank)} of ${suitName}`;
}

function solitaireSourceCards(pileName) {
  if (pileName === 'waste') return solitaireWaste;
  if (pileName.startsWith('tableau-')) return solitaireTableau[Number(pileName.slice(8))];
  if (pileName.startsWith('foundation-')) return solitaireFoundations[Number(pileName.slice(11))];
  return [];
}

function renderSolitaireCard(container, card, pileName, index, selected, visualIndex = index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'solitaire-card';
  button.dataset.pile = pileName;
  button.dataset.cardIndex = String(index);
  button.style.setProperty('--card-index', String(visualIndex));
  button.setAttribute('aria-label', card.faceUp ? solitaireCardName(card) : 'Face-down card');
  if (!card.faceUp) {
    button.classList.add('face-down');
    button.textContent = '◆';
  } else {
    if (card.suit === '♥' || card.suit === '♦') button.classList.add('red');
    if (selected) button.classList.add('selected');
    button.innerHTML = `<span>${solitaireRankName(card.rank)}<br>${card.suit}</span>`;
  }
  container.appendChild(button);
}

function renderSolitaire() {
  document.querySelectorAll('.solitaire-pile').forEach(pile => {
    const pileName = pile.dataset.pile;
    pile.replaceChildren();
    const isStock = pileName === 'stock';
    const isWaste = pileName === 'waste';
    const isTableau = pileName.startsWith('tableau-');
    const cards = isStock ? solitaireStock
      : isWaste ? solitaireWaste
      : pileName.startsWith('foundation-') ? solitaireFoundations[Number(pileName.slice(11))]
      : solitaireTableau[Number(pileName.slice(8))];

    if (!cards.length) {
      const placeholder = document.createElement(isStock ? 'button' : 'span');
      if (isStock) {
        placeholder.type = 'button';
        placeholder.className = 'solitaire-placeholder solitaire-stock-empty';
        placeholder.textContent = '↻';
        placeholder.setAttribute('aria-label', 'Recycle waste into stock');
      } else {
        placeholder.className = 'solitaire-placeholder';
        placeholder.textContent = pileName.startsWith('foundation-') ? 'A' : '';
      }
      pile.appendChild(placeholder);
    } else if (isStock) {
      renderSolitaireCard(pile, cards[cards.length - 1], pileName, cards.length - 1, false, 0);
    } else if (isWaste || pileName.startsWith('foundation-')) {
      const index = cards.length - 1;
      renderSolitaireCard(pile, cards[index], pileName, index, solitaireSelected?.pile === pileName && solitaireSelected.index === index, 0);
    } else if (isTableau) {
      cards.forEach((card, index) => {
        renderSolitaireCard(pile, card, pileName, index, solitaireSelected?.pile === pileName && solitaireSelected.index === index);
      });
    }
  });
  solitaireMovesEl.textContent = String(solitaireMoves);
  solitaireStockCountEl.textContent = String(solitaireStock.length);
}

function dealSolitaire() {
  const deck = createSolitaireDeck();
  solitaireTableau = Array.from({ length: 7 }, () => []);
  for (let column = 0; column < 7; column++) {
    for (let row = 0; row <= column; row++) {
      const card = deck.pop();
      card.faceUp = row === column;
      solitaireTableau[column].push(card);
    }
  }
  solitaireStock = deck;
  solitaireWaste = [];
  solitaireFoundations = [[], [], [], []];
  solitaireSelected = null;
  solitaireMoves = 0;
  solitaireStatus.textContent = 'Choose a card, then choose where to move it.';
  renderSolitaire();
}

function drawSolitaireStock() {
  solitaireSelected = null;
  if (solitaireStock.length) {
    const card = solitaireStock.pop();
    card.faceUp = true;
    solitaireWaste.push(card);
    solitaireMoves++;
  } else if (solitaireWaste.length) {
    solitaireStock = solitaireWaste.splice(0).reverse().map(card => ({ ...card, faceUp: false }));
    solitaireMoves++;
    solitaireStatus.textContent = 'Waste recycled into the stock.';
  }
  renderSolitaire();
}

function trySolitaireMove(source, targetName) {
  if (!source || source.pile === targetName || targetName === 'stock' || targetName === 'waste') return false;
  const sourceCards = solitaireSourceCards(source.pile);
  const moving = sourceCards.slice(source.index);
  if (!moving.length || moving.some(card => !card.faceUp)) return false;

  if (targetName.startsWith('tableau-')) {
    const target = solitaireTableau[Number(targetName.slice(8))];
    const first = moving[0];
    const top = target[target.length - 1];
    const alternatingColors = top && ((top.suit === '♥' || top.suit === '♦') !== (first.suit === '♥' || first.suit === '♦'));
    if (top ? !(alternatingColors && first.rank === top.rank - 1) : first.rank !== 13) return false;
  } else if (targetName.startsWith('foundation-')) {
    if (moving.length !== 1) return false;
    const target = solitaireFoundations[Number(targetName.slice(11))];
    const top = target[target.length - 1];
    if (top ? !(moving[0].suit === top.suit && moving[0].rank === top.rank + 1) : moving[0].rank !== 1) return false;
  } else {
    return false;
  }

  sourceCards.splice(source.index);
  if (source.pile.startsWith('tableau-') && sourceCards.length && !sourceCards[sourceCards.length - 1].faceUp) {
    sourceCards[sourceCards.length - 1].faceUp = true;
  }
  if (targetName.startsWith('tableau-')) solitaireTableau[Number(targetName.slice(8))].push(...moving);
  else solitaireFoundations[Number(targetName.slice(11))].push(...moving);
  solitaireSelected = null;
  solitaireMoves++;
  if (solitaireFoundations.every(pile => pile.length === 13)) {
    solitaireStatus.textContent = `You won in ${solitaireMoves} moves!`;
  } else {
    solitaireStatus.textContent = 'Good move. Keep building your stacks.';
  }
  renderSolitaire();
  return true;
}

document.addEventListener('click', event => {
  const pile = event.target.closest('.solitaire-pile');
  if (!pile) return;
  const pileName = pile.dataset.pile;
  if (pileName === 'stock') {
    drawSolitaireStock();
    return;
  }

  const cardButton = event.target.closest('.solitaire-card');
  if (!cardButton) {
    if (solitaireSelected && trySolitaireMove(solitaireSelected, pileName)) return;
    return;
  }
  const cardIndex = Number(cardButton.dataset.cardIndex);
  const pileCards = solitaireSourceCards(pileName);
  const card = pileCards[cardIndex];
  if (!card || !card.faceUp) return;

  if (solitaireSelected) {
    if (trySolitaireMove(solitaireSelected, pileName)) return;
    if (solitaireSelected.pile === pileName && cardIndex >= solitaireSelected.index) {
      solitaireSelected = { pile: pileName, index: cardIndex };
    } else {
      solitaireSelected = { pile: pileName, index: cardIndex };
    }
  } else {
    solitaireSelected = { pile: pileName, index: cardIndex };
  }
  solitaireStatus.textContent = 'Now choose a pile for the selected card.';
  renderSolitaire();
});

document.getElementById('solitaireNewGame').addEventListener('click', dealSolitaire);
dealSolitaire();
