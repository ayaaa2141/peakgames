(function () {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const finalScoreRow = document.getElementById('final-score-row');
  const finalScoreEl = document.getElementById('final-score');
  const startBtn = document.getElementById('start-btn');
  const muteBtn = document.getElementById('mute-btn');
  const speedLabel = document.getElementById('speed-label');
  const speedBtns = document.querySelectorAll('.seg-btn');
  const padBtns = document.querySelectorAll('.pad-btn');

  const COLS = 28;
  const ROWS = 21;
  const CELL = 20;
  const BEST_KEY = 'playbox_grid_viper_best';

  let snake = [];
  let dir = { x: 1, y: 0 };
  let queue = [];
  let food = { x: 18, y: 10 };
  let score = 0;
  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let tickMs = 95;
  let state = 'MENU'; // MENU | PLAYING | PAUSED | OVER
  let timer = null;
  let muted = false;
  let audioCtx = null;

  bestEl.textContent = String(best);

  function beep(freq, dur, type) {
    if (muted) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function spawnFood() {
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    const open = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!occupied.has(`${x},${y}`)) open.push({ x, y });
      }
    }
    if (open.length === 0) return;
    food = open[Math.floor(Math.random() * open.length)];
  }

  function resetGame() {
    snake = [
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 },
    ];
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    scoreEl.textContent = '0';
    spawnFood();
    draw();
  }

  function startGame() {
    if (timer) clearInterval(timer);
    resetGame();
    state = 'PLAYING';
    overlay.classList.add('hidden');
    finalScoreRow.classList.add('hidden');
    beep(520, 0.08, 'triangle');
    timer = setInterval(step, tickMs);
  }

  function togglePause() {
    if (state === 'PLAYING') {
      state = 'PAUSED';
      clearInterval(timer);
      overlayTitle.textContent = 'Paused';
      overlayDesc.textContent = 'Press Space or Resume to continue playing.';
      finalScoreRow.classList.add('hidden');
      startBtn.textContent = 'Resume';
      overlay.classList.remove('hidden');
    } else if (state === 'PAUSED') {
      state = 'PLAYING';
      overlay.classList.add('hidden');
      timer = setInterval(step, tickMs);
    }
  }

  function endGame() {
    state = 'OVER';
    clearInterval(timer);
    beep(170, 0.24, 'sawtooth');
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
      bestEl.textContent = String(best);
    }
    overlayTitle.textContent = 'Game Over';
    overlayDesc.textContent = 'Your viper collided. Ready for another run?';
    finalScoreEl.textContent = String(score);
    finalScoreRow.classList.remove('hidden');
    startBtn.textContent = 'Play Again';
    overlay.classList.remove('hidden');
  }

  function step() {
    if (queue.length > 0) {
      dir = queue.shift();
    }
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      endGame();
      return;
    }
    const willEat = head.x === food.x && head.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);
    if (bodyToCheck.some((seg) => seg.x === head.x && seg.y === head.y)) {
      endGame();
      return;
    }
    snake.unshift(head);
    if (willEat) {
      score += 10;
      scoreEl.textContent = String(score);
      beep(660, 0.09, 'triangle');
      spawnFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function draw() {
    ctx.fillStyle = '#090e1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#131c31';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(canvas.width, y * CELL);
      ctx.stroke();
    }

    // Food cube
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6, 4);
    ctx.fill();

    // Snake segments
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#34d399' : '#10b981';
      ctx.beginPath();
      ctx.roundRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4, idx === 0 ? 5 : 4);
      ctx.fill();
    });
  }

  function enqueueDirection(next) {
    const last = queue.length > 0 ? queue[queue.length - 1] : dir;
    if (last.x + next.x === 0 && last.y + next.y === 0) return;
    if (last.x === next.x && last.y === next.y) return;
    if (queue.length < 2) queue.push(next);
  }

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      e.preventDefault();
    }
    if (key === ' ') {
      if (state === 'PLAYING' || state === 'PAUSED') togglePause();
      return;
    }
    if (state !== 'PLAYING') return;
    if (key === 'arrowup' || key === 'w') enqueueDirection({ x: 0, y: -1 });
    else if (key === 'arrowdown' || key === 's') enqueueDirection({ x: 0, y: 1 });
    else if (key === 'arrowleft' || key === 'a') enqueueDirection({ x: -1, y: 0 });
    else if (key === 'arrowright' || key === 'd') enqueueDirection({ x: 1, y: 0 });
  });

  padBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state !== 'PLAYING') return;
      const d = btn.dataset.dir;
      if (d === 'up') enqueueDirection({ x: 0, y: -1 });
      else if (d === 'down') enqueueDirection({ x: 0, y: 1 });
      else if (d === 'left') enqueueDirection({ x: -1, y: 0 });
      else if (d === 'right') enqueueDirection({ x: 1, y: 0 });
    });
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speedBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      tickMs = Number(btn.dataset.speed);
      speedLabel.textContent = btn.textContent;
    });
  });

  startBtn.addEventListener('click', () => {
    if (state === 'PAUSED') togglePause();
    else startGame();
  });

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? 'Muted' : 'Sound On';
  });

  resetGame();
})();
