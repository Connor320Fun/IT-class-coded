const reactionStart = document.getElementById('reactionStart');
const reactionTarget = document.getElementById('reactionTarget');
const reactionStatus = document.getElementById('reactionStatus');
const reactionLast = document.getElementById('reactionLast');
const reactionBest = document.getElementById('reactionBest');
const reactionBestKey = 'arcade_reaction_best';
let reactionPhase = 'idle';
let reactionTimer = null;
let reactionStartedAt = 0;

function showReactionBest() {
  const best = Number(localStorage.getItem(reactionBestKey));
  reactionBest.textContent = best > 0 ? `${best} ms` : '—';
}

function startReactionTest() {
  clearTimeout(reactionTimer);
  reactionPhase = 'waiting';
  reactionStartedAt = 0;
  reactionStart.disabled = true;
  reactionTarget.disabled = false;
  reactionTarget.classList.remove('ready');
  reactionTarget.textContent = 'Wait for green...';
  reactionStatus.textContent = 'Stay ready. Don’t click early.';
  reactionTimer = setTimeout(() => {
    reactionPhase = 'ready';
    reactionStartedAt = performance.now();
    reactionTarget.classList.add('ready');
    reactionTarget.textContent = 'CLICK!';
    reactionStatus.textContent = 'Now! Click the green panel.';
  }, 1500 + Math.random() * 2500);
}

reactionStart.addEventListener('click', startReactionTest);
reactionTarget.addEventListener('click', () => {
  if (reactionPhase === 'waiting') {
    clearTimeout(reactionTimer);
    reactionPhase = 'idle';
    reactionStart.disabled = false;
    reactionTarget.disabled = true;
    reactionTarget.textContent = 'Too soon! Try again.';
    reactionStatus.textContent = 'False start — wait until the panel turns green.';
    return;
  }
  if (reactionPhase !== 'ready') return;

  const elapsed = Math.round(performance.now() - reactionStartedAt);
  reactionPhase = 'idle';
  reactionStart.disabled = false;
  reactionTarget.disabled = true;
  reactionTarget.classList.remove('ready');
  reactionTarget.textContent = `${elapsed} ms`;
  reactionLast.textContent = `${elapsed} ms`;
  reactionStatus.textContent = 'Nice reaction. Try again to beat your best.';

  const best = Number(localStorage.getItem(reactionBestKey));
  if (!best || elapsed < best) localStorage.setItem(reactionBestKey, String(elapsed));
  showReactionBest();
});

showReactionBest();
