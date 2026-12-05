const whackGrid = document.getElementById('whackGrid');
const whackStart = document.getElementById('whackStart');
const whackScoreEl = document.getElementById('whackScore');
const whackTimeEl = document.getElementById('whackTime');
const whackBestEl = document.getElementById('whackBest');
const whackStatus = document.getElementById('whackStatus');
const whackBestKey = 'arcade_whack_best';
const whackDuration = 20;
let whackHoles = [];
let whackScore = 0;
let whackTime = whackDuration;
let activeMole = -1;
let whackRunning = false;
let whackClock = null;
let moleClock = null;

function drawMole() {
  activeMole = Math.floor(Math.random() * whackHoles.length);
  whackHoles.forEach((hole, index) => {
    const active = index === activeMole;
    hole.classList.toggle('active', active);
    hole.textContent = active ? '●' : '';
    hole.setAttribute('aria-label', active ? 'Mole — hit it!' : 'Empty hole');
  });
}

function finishWhackGame() {
  whackRunning = false;
  clearInterval(whackClock);
  clearInterval(moleClock);
  activeMole = -1;
  whackHoles.forEach(hole => {
    hole.disabled = true;
    hole.classList.remove('active');
    hole.textContent = '';
  });
  whackStart.disabled = false;
  whackStart.textContent = 'Play again';
  whackStatus.textContent = `Time! You scored ${whackScore} ${whackScore === 1 ? 'hit' : 'hits'}.`;
  const best = Number(localStorage.getItem(whackBestKey)) || 0;
  if (whackScore > best) localStorage.setItem(whackBestKey, String(whackScore));
  whackBestEl.textContent = String(Math.max(best, whackScore));
}

function startWhackGame() {
  clearInterval(whackClock);
  clearInterval(moleClock);
  whackScore = 0;
  whackTime = whackDuration;
  whackRunning = true;
  whackScoreEl.textContent = '0';
  whackTimeEl.textContent = String(whackTime);
  whackStart.disabled = true;
  whackStatus.textContent = 'Go! Catch the mole.';
  whackHoles.forEach(hole => { hole.disabled = false; });
  drawMole();

  whackClock = setInterval(() => {
    whackTime--;
    whackTimeEl.textContent = String(whackTime);
    if (whackTime <= 0) finishWhackGame();
  }, 1000);
  moleClock = setInterval(drawMole, 720);
}

for (let index = 0; index < 16; index++) {
  const hole = document.createElement('button');
  hole.type = 'button';
  hole.className = 'mole-hole';
  hole.disabled = true;
  hole.setAttribute('aria-label', 'Empty hole');
  hole.addEventListener('click', () => {
    if (!whackRunning) return;
    if (index === activeMole) {
      whackScore++;
      whackScoreEl.textContent = String(whackScore);
      whackStatus.textContent = 'Nice hit!';
      drawMole();
    } else {
      whackStatus.textContent = 'Miss! Keep your eyes open.';
    }
  });
  whackHoles.push(hole);
  whackGrid.appendChild(hole);
}

whackStart.addEventListener('click', startWhackGame);
whackBestEl.textContent = localStorage.getItem(whackBestKey) || '0';
