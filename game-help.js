const gameInstructions = {
  '15-puzzle.html': {
    goal: 'Arrange the numbered tiles from 1 to 15 in order, with the empty space in the bottom-right corner.',
    controls: 'Slide a tile next to the empty space into it. Click or tap a tile, or focus the board and use the arrow keys. Shuffle puzzle starts a new game.'
  },
  '2048.html': {
    goal: 'Combine equal-numbered tiles until you make a 2048 tile. Keep merging to reach a higher score, but avoid filling the board.',
    controls: 'Use the arrow keys while the board is focused, swipe across the board, or use the on-screen direction buttons. New Game starts over.'
  },
  'battleship.html': {
    goal: 'Find and hit all four of the AI fleet\'s hidden ships before it sinks all four of yours.',
    controls: 'Choose New Game, then click or tap an untried square on the AI Board to fire. Choose a difficulty before starting.'
  },
  'blackjack.html': {
    goal: 'Get closer to 21 than the dealer without going over. Aces count as 1 or 11, and face cards count as 10.',
    controls: 'Choose New Game, then select Hit to take a card or Stand to end your turn. The dealer draws until reaching 17.'
  },
  'breakout.html': {
    goal: 'Bounce the ball with your paddle and clear every brick.',
    controls: 'Select Launch or press Space to serve. Move with the left/right arrow keys or A/D, drag across the playfield, or use the paddle buttons.'
  },
  'checkers.html': {
    goal: 'Capture all of the AI\'s pieces to win. Your red pieces move diagonally toward the opposite side; jump over an AI piece to capture it.',
    controls: 'Click or tap one of your pieces, then its empty diagonal destination. Choose New Game to play again.'
  },
  'chess.html': {
    goal: 'Capture the AI\'s king. This simplified chess game ends when a king is captured.',
    controls: 'Click or tap one of your white pieces, then choose its destination square. Choose New Game to reset the board.'
  },
  'color-flood.html': {
    goal: 'Turn the entire board into one color by spreading your top-left region before you run out of turns.',
    controls: 'Choose a color from the palette to expand the region. New Board starts a fresh puzzle.'
  },
  'connect.html': {
    goal: 'Connect four of your pieces in a row horizontally, vertically, or diagonally before the AI does.',
    controls: 'Click or tap a column to drop a piece into it. Choose a difficulty, then select New Game to start.'
  },
  'dotdash.html': {
    goal: 'Collect every gem in the maze before the timer runs out.',
    controls: 'Use the arrow keys or W/A/S/D, or tap the on-screen direction buttons to move. New Maze creates another level.'
  },
  'dots-and-boxes.html': {
    goal: 'Claim more boxes than the AI by drawing the final edge around each square. Completing a box earns another turn.',
    controls: 'Click or tap an unmarked edge between two dots to draw it. Choose New Game to reset the board.'
  },
  'flappy.html': {
    goal: 'Fly through the gaps between pipes for as long as you can without hitting a pipe or the ground.',
    controls: 'Select Start Game, then click or tap the playfield, press Space, or press the Up Arrow to flap.'
  },
  'hangman.html': {
    goal: 'Reveal the hidden word by guessing its letters before you use all six misses.',
    controls: 'Start a new game, then press letter keys on your keyboard to guess. Use the difficulty menu to change the word length.'
  },
  'invaders.html': {
    goal: 'Shoot down every invader in each wave while avoiding their fire.',
    controls: 'Select Start Game. Move with Left/Right or A/D and fire with Space or X. On touch screens, hold the move buttons and tap Fire.'
  },
  'lightsout.html': {
    goal: 'Turn off all 25 lights. Each move toggles the selected light and its four neighbors above, below, left, and right.',
    controls: 'Click or tap a light to toggle it. New Puzzle deals another board.'
  },
  'mancala.html': {
    goal: 'Finish with more seeds in your store than the AI. Sow seeds around the board, take an extra turn when the last seed lands in your store, and capture seeds when the rules allow.',
    controls: 'Click or tap one of your pits to sow its seeds. Choose New Game to start another match.'
  },
  'mastermind.html': {
    goal: 'Create a four-color secret code and see if the AI can crack it within 12 guesses. Repeated colors are allowed.',
    controls: 'Choose colors to fill all four code slots, then select Lock Code & Start. Feedback reports how many colors are in the correct position and how many are right but misplaced.'
  },
  'maze-runner.html': {
    goal: 'Find the green exit in the maze.',
    controls: 'Use the arrow keys or W/A/S/D, or tap the on-screen direction buttons to move. New Maze generates a different maze.'
  },
  'memory.html': {
    goal: 'Find more matching pairs than the AI. A matching pair earns another turn; a miss passes the turn to the AI.',
    controls: 'On your turn, click or tap two face-down cards to reveal them. Choose New Game to shuffle and play again.'
  },
  'minesweeper.html': {
    goal: 'Reveal every safe square without uncovering a mine. The number on a revealed square tells you how many mines touch it.',
    controls: 'Click or tap a covered square to reveal it. Right-click, or long-press where supported, to flag or unflag a suspected mine. Choose New Game for a new board.'
  },
  'number.html': {
    goal: 'Guess the hidden whole number from 1 to 100 in as few tries as you can.',
    controls: 'Enter a number and select Guess. Use the higher/lower hints to narrow it down; New Number starts a fresh round.'
  },
  'peg-solitaire.html': {
    goal: 'Jump pegs over one another into empty holes to remove the jumped pegs. Try to finish with just one peg.',
    controls: 'Select a peg, then select an empty hole it can jump into. New Game resets the board.'
  },
  'pinball.html': {
    goal: 'Keep the ball on the table and score points by hitting the bumpers.',
    controls: 'Select Launch Ball or press Space to serve. Hold the left/right arrow keys or A/D, or press and hold the matching flipper buttons; release to lower the flippers.'
  },
  'pong.html': {
    goal: 'Return the ball past the AI paddle and score more points than it does.',
    controls: 'Move your paddle with Up/Down or W/S. You can also drag the playfield to position the paddle. Choose New Game to reset the score.'
  },
  'reaction.html': {
    goal: 'Wait for the panel to turn green, then react as quickly as you can. Clicking before it turns green restarts the test.',
    controls: 'Select Start Test, wait for the green signal, then click or tap the target.'
  },
  'reversi.html': {
    goal: 'Finish with more discs than the AI. You play black; the AI plays white. A move traps and flips the opponent\'s discs between yours.',
    controls: 'Click or tap a highlighted legal square to place a disc. If no legal move is available, the game passes your turn. New Game resets the board.'
  },
  'rps.html': {
    goal: 'Choose rock, paper, or scissors to beat the AI\'s choice: rock beats scissors, scissors beats paper, and paper beats rock.',
    controls: 'Select Rock, Paper, or Scissors each round. Choose a difficulty from the menu to change the opponent.'
  },
  'simon.html': {
    goal: 'Watch the growing color sequence, then repeat it in the same order for as many rounds as you can.',
    controls: 'Select Start Game, watch the lights, then click or tap each color in sequence.'
  },
  'snake.html': {
    goal: 'Collect food to grow and outscore the AI snake. Avoid the walls and your own tail.',
    controls: 'Steer with the arrow keys, swipe on the board, or use the on-screen direction buttons. New Game starts over.'
  },
  'solitaire.html': {
    goal: 'Move every card to the four foundations, building each suit from Ace up to King. On the tableau, build downward in alternating colors.',
    controls: 'Click or tap a face-up card to select it, then choose a destination pile. Select the stock to draw a card; when it is empty, select it to recycle the waste.'
  },
  'sudoku.html': {
    goal: 'Fill the grid so every row, column, and 3×3 box contains the numbers 1 through 9 exactly once.',
    controls: 'Select an empty square, then choose a number on the keypad or type a digit from 1 to 9. Use Clear to erase a square and Check Puzzle to check your work.'
  },
  'tetris.html': {
    goal: 'Fit the falling blocks together to complete horizontal rows. Completed rows disappear; the game ends when the stack reaches the top.',
    controls: 'Use Left/Right to move, Up to rotate, Down to move faster, and Space for a hard drop. The on-screen buttons do the same actions; select Start Game to begin.'
  },
  'tictactoe.html': {
    goal: 'Get three X marks in a row horizontally, vertically, or diagonally before the AI does.',
    controls: 'Click or tap an empty square to place your mark. Choose New Game to start another round.'
  },
  'whack.html': {
    goal: 'Hit as many moles as you can before the 20-second round ends.',
    controls: 'Select Start Game, then click or tap a mole as soon as it appears.'
  },
  'wordle.html': {
    goal: 'Guess the hidden five-letter word in six tries. Green marks a correct letter in the right place, yellow marks a letter in the word but in another place, and gray marks a letter not in the word.',
    controls: 'Type a five-letter guess in the input and select Guess, or press Enter. New Game starts another word.'
  },
  'wordsearch.html': {
    goal: 'Find and mark every word listed below the grid. Words may run in any direction.',
    controls: 'Click or tap the first and last letter of a word to select it. New Puzzle creates another word search.'
  }
};

const pageName = window.location.pathname.split('/').pop();
const instructions = gameInstructions[pageName];
const title = document.querySelector('h1');

if (!instructions || !title) {
  console.error(`How-to-play content is missing for ${pageName || 'this game page'}.`);
} else {
  const panel = document.createElement('section');
  panel.className = 'game-help-panel';
  panel.setAttribute('aria-labelledby', 'gameHelpHeading');

  const heading = document.createElement('h2');
  heading.id = 'gameHelpHeading';
  heading.textContent = 'How to play';

  const details = document.createElement('dl');
  details.className = 'game-help-details';
  for (const [label, text] of [['Goal', instructions.goal], ['Controls', instructions.controls]]) {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = text;
    item.append(term, description);
    details.append(item);
  }
  panel.append(heading, details);

  const intro = title.closest('.mini-game-intro');
  const oldInstructions = intro?.querySelector('p') ||
    (title.nextElementSibling?.tagName === 'P' &&
      !title.nextElementSibling.classList.contains('status') &&
      !title.nextElementSibling.classList.contains('game-message')
      ? title.nextElementSibling
      : null);
  oldInstructions?.remove();

  if (intro) intro.insertAdjacentElement('afterend', panel);
  else title.insertAdjacentElement('afterend', panel);
}
