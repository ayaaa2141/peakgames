(function () {
  const gridEl = document.getElementById('grid');
  const minesLeftEl = document.getElementById('mines-left');
  const timerEl = document.getElementById('timer');
  const modeBtn = document.getElementById('mode-btn');
  const resetBtn = document.getElementById('reset-btn');
  const againBtn = document.getElementById('again-btn');
  const banner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const tabBtns = document.querySelectorAll('.tab-btn');

  let size = 9;
  let totalMines = 10;
  let board = [];
  let generated = false;
  let gameOver = false;
  let flagMode = false;
  let flagsUsed = 0;
  let revealedCount = 0;
  let seconds = 0;
  let clock = null;

  function formatTime(s) {
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  }

  function initGame() {
    clearInterval(clock);
    clock = null;
    seconds = 0;
    generated = false;
    gameOver = false;
    flagsUsed = 0;
    revealedCount = 0;
    timerEl.textContent = '0:00';
    minesLeftEl.textContent = String(totalMines);
    banner.classList.add('hidden');

    board = [];
    gridEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    gridEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    gridEl.innerHTML = '';

    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'cell';
        el.addEventListener('click', () => handleCellClick(r, c));
        el.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          toggleFlag(r, c);
        });
        gridEl.appendChild(el);
        row.push({ r, c, mine: false, open: false, flagged: false, adj: 0, el });
      }
      board.push(row);
    }
  }

  function neighbors(r, c) {
    const res = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) res.push(board[nr][nc]);
      }
    }
    return res;
  }

  function placeMines(safeR, safeC) {
    const candidates = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        candidates.push(board[r][c]);
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    for (let i = 0; i < totalMines && i < candidates.length; i++) {
      candidates[i].mine = true;
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c].mine) continue;
        board[r][c].adj = neighbors(r, c).filter((n) => n.mine).length;
      }
    }
    generated = true;
    clock = setInterval(() => {
      seconds += 1;
      timerEl.textContent = formatTime(seconds);
    }, 1000);
  }

  function toggleFlag(r, c) {
    if (gameOver) return;
    const cell = board[r][c];
    if (cell.open) return;
    cell.flagged = !cell.flagged;
    cell.el.classList.toggle('flagged', cell.flagged);
    cell.el.textContent = cell.flagged ? '⚑' : '';
    flagsUsed += cell.flagged ? 1 : -1;
    minesLeftEl.textContent = String(totalMines - flagsUsed);
  }

  function handleCellClick(r, c) {
    if (gameOver) return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    const cell = board[r][c];
    if (cell.open || cell.flagged) return;
    if (!generated) placeMines(r, c);

    if (cell.mine) {
      revealAllMines();
      endRound(false);
      return;
    }
    floodReveal(cell);
    if (revealedCount === size * size - totalMines) {
      endRound(true);
    }
  }

  function floodReveal(start) {
    const stack = [start];
    while (stack.length > 0) {
      const cell = stack.pop();
      if (cell.open || cell.flagged) continue;
      cell.open = true;
      cell.el.classList.add('open');
      revealedCount += 1;
      if (cell.adj > 0) {
        cell.el.textContent = String(cell.adj);
        cell.el.classList.add(`n${cell.adj}`);
      } else {
        for (const n of neighbors(cell.r, cell.c)) {
          if (!n.open && !n.mine) stack.push(n);
        }
      }
    }
  }

  function revealAllMines() {
    for (const row of board) {
      for (const cell of row) {
        if (cell.mine) {
          cell.el.classList.add('open', 'mine');
          cell.el.textContent = '●';
        }
      }
    }
  }

  function endRound(won) {
    gameOver = true;
    clearInterval(clock);
    statusText.textContent = won
      ? `Cleared in ${formatTime(seconds)}`
      : 'Mine detonated';
    banner.classList.remove('hidden');
  }

  modeBtn.addEventListener('click', () => {
    flagMode = !flagMode;
    modeBtn.classList.toggle('flag-active', flagMode);
    modeBtn.textContent = flagMode ? 'Flag Mode' : 'Reveal Mode';
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      size = Number(btn.dataset.size);
      totalMines = Number(btn.dataset.mines);
      initGame();
    });
  });

  resetBtn.addEventListener('click', initGame);
  againBtn.addEventListener('click', initGame);

  initGame();
})();
