const simonPads = Array.from(document.querySelectorAll('[data-simon-pad]'));
const simonRoundEl = document.getElementById('simonRound');
const simonBestEl = document.getElementById('simonBest');
const simonStatus = document.getElementById('simonStatus');
const simonStartBtn = document.getElementById('simonStart');
const simonBestKey = 'arcade_simon_best';
let simonSequence = [];
let simonInputIndex = 0;
let simonAcceptingInput = false;
let simonRunId = 0;

function updateSimonBest(score = simonSequence.length) {
  const best = Number(localStorage.getItem(simonBestKey)) || 0;
  if (score > best) localStorage.setItem(simonBestKey, String(score));
  simonBestEl.textContent = String(Math.max(best, score));
}

function flashSimonPad(index, duration = 340) {
  return new Promise(resolve => {
    const pad = simonPads[index];
    pad.classList.add('lit');
    window.setTimeout(() => {
      pad.classList.remove('lit');
      resolve();
    }, duration);
  });
}

async function showSimonSequence(runId) {
  simonAcceptingInput = false;
  simonStatus.textContent = 'Watch the sequence...';
  for (const index of simonSequence) {
    if (runId !== simonRunId) return;
    await new Promise(resolve => window.setTimeout(resolve, 260));
    if (runId !== simonRunId) return;
    await flashSimonPad(index);
  }
  if (runId !== simonRunId) return;
  simonInputIndex = 0;
  simonAcceptingInput = true;
  simonStatus.textContent = 'Your turn. Repeat the colors in order.';
}

function startSimonRound() {
  simonSequence.push(Math.floor(Math.random() * simonPads.length));
  simonRoundEl.textContent = String(simonSequence.length);
  showSimonSequence(simonRunId);
}

function startSimonGame() {
  simonRunId++;
  simonSequence = [];
  simonRoundEl.textContent = '0';
  simonStartBtn.textContent = 'Restart game';
  startSimonRound();
}

function handleSimonPad(index) {
  if (!simonAcceptingInput) return;
  flashSimonPad(index, 180);
  if (simonSequence[simonInputIndex] !== index) {
    simonAcceptingInput = false;
    simonRunId++;
    simonStatus.textContent = `Not quite! You reached round ${simonSequence.length - 1}. Press Restart to try again.`;
    updateSimonBest(simonSequence.length - 1);
    return;
  }
  simonInputIndex++;
  if (simonInputIndex !== simonSequence.length) return;

  simonAcceptingInput = false;
  updateSimonBest();
  simonStatus.textContent = 'Nice! Get ready for the next round.';
  const runId = simonRunId;
  window.setTimeout(() => {
    if (runId === simonRunId) startSimonRound();
  }, 650);
}

simonPads.forEach(pad => {
  pad.addEventListener('click', () => handleSimonPad(Number(pad.dataset.simonPad)));
});
simonStartBtn.addEventListener('click', startSimonGame);
simonBestEl.textContent = localStorage.getItem(simonBestKey) || '0';
