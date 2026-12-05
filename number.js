const numberForm = document.getElementById('numberForm');
const numberInput = document.getElementById('numberInput');
const numberStatus = document.getElementById('numberStatus');
const numberAttemptsEl = document.getElementById('numberAttempts');
const numberBestEl = document.getElementById('numberBest');
const numberNewGame = document.getElementById('numberNewGame');
const numberBestKey = 'arcade_number_guess_best';
let secretNumber;
let numberAttempts = 0;
let numberFinished = false;

function showNumberBest() {
  numberBestEl.textContent = localStorage.getItem(numberBestKey) || '—';
}

function resetNumberGame() {
  secretNumber = Math.floor(Math.random() * 100) + 1;
  numberAttempts = 0;
  numberFinished = false;
  numberAttemptsEl.textContent = '0';
  numberStatus.textContent = 'Enter a number from 1 to 100.';
  numberInput.value = '';
  numberInput.disabled = false;
  numberForm.querySelector('button').disabled = false;
  numberInput.focus();
}

numberForm.addEventListener('submit', event => {
  event.preventDefault();
  if (numberFinished) return;

  const rawGuess = numberInput.value.trim();
  const guess = Number(rawGuess);
  if (!rawGuess || !Number.isInteger(guess) || guess < 1 || guess > 100) {
    numberStatus.textContent = 'Enter a whole number between 1 and 100.';
    return;
  }

  numberAttempts++;
  numberAttemptsEl.textContent = String(numberAttempts);
  if (guess === secretNumber) {
    numberFinished = true;
    numberStatus.textContent = `Correct! You found ${secretNumber} in ${numberAttempts} ${numberAttempts === 1 ? 'guess' : 'guesses'}.`;
    numberInput.disabled = true;
    numberForm.querySelector('button').disabled = true;
    const best = Number(localStorage.getItem(numberBestKey));
    if (!best || numberAttempts < best) localStorage.setItem(numberBestKey, String(numberAttempts));
    showNumberBest();
  } else {
    numberStatus.textContent = guess < secretNumber ? 'Too low — try a higher number.' : 'Too high — try a lower number.';
    numberInput.select();
  }
});

numberNewGame.addEventListener('click', resetNumberGame);
showNumberBest();
resetNumberGame();
