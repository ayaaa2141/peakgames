(function () {
  const boardEl = document.getElementById('board');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const undoBtn = document.getElementById('undo-btn');
  const newBtn = document.getElementById('new-btn');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const continueBtn = document.getElementById('continue-btn');
  const retryBtn = document.getElementById('retry-btn');
  const dirBtns = document.querySelectorAll('.dir-btn');

  const BEST_KEY = 'playbox_tile2048_best';
  let grid = [];
  let score = 0;
  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let prevState = null;
  let wonOnce = false;
  let touchStart = null;

  bestEl.textContent = String(best);

  function emptyGrid() {
    return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  }

  function cloneGrid(g) {
    return g.map((r) => r.slice());
  }

  function addRandomTile() {
    const empty = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (grid[r][c] === 0) empty.push([r, c]);
      }
    }
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  function startNew() {
    grid = emptyGrid();
    score = 0;
    prevState = null;
    wonOnce = false;
    overlay.classList.add('hidden');
    continueBtn.classList.add('hidden');
    addRandomTile();
    addRandomTile();
    render();
  }

  function slideLine(line) {
    const nums = line.filter((n) => n !== 0);
    const out = [];
    let gained = 0;
    for (let i = 0; i < nums.length; i++) {
      if (nums[i] === nums[i + 1]) {
        const merged = nums[i] * 2;
        out.push(merged);
        gained += merged;
        i += 1;
      } else {
        out.push(nums[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return { out, gained };
  }

  function gridsEqual(a, b) {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  }

  function move(direction) {
    if (!overlay.classList.contains('hidden')) return;
    const before = cloneGrid(grid);
    const beforeScore = score;
    let totalGained = 0;

    if (direction === 'left' || direction === 'right') {
      for (let r = 0; r < 4; r++) {
        const row = direction === 'right' ? grid[r].slice().reverse() : grid[r].slice();
        const { out, gained } = slideLine(row);
        totalGained += gained;
        grid[r] = direction === 'right' ? out.reverse() : out;
      }
    } else {
      for (let c = 0; c < 4; c++) {
        const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
        const line = direction === 'down' ? col.reverse() : col;
        const { out, gained } = slideLine(line);
        totalGained += gained;
        const finalCol = direction === 'down' ? out.reverse() : out;
        for (let r = 0; r < 4; r++) grid[r][c] = finalCol[r];
      }
    }

    if (gridsEqual(before, grid)) return;
    prevState = { grid: before, score: beforeScore };
    score += totalGained;
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
      bestEl.textContent = String(best);
    }
    addRandomTile();
    render();
    checkStatus();
  }

  function hasMoves() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = grid[r][c];
        if (v === 0) return true;
        if (r < 3 && grid[r + 1][c] === v) return true;
        if (c < 3 && grid[r][c + 1] === v) return true;
      }
    }
    return false;
  }

  function checkStatus() {
    if (!wonOnce && grid.some((row) => row.includes(2048))) {
      wonOnce = true;
      overlayTitle.textContent = '2048 Reached';
      overlayDesc.textContent = 'You formed the 2048 tile. Keep playing or start fresh.';
      continueBtn.classList.remove('hidden');
      overlay.classList.remove('hidden');
      return;
    }
    if (!hasMoves()) {
      overlayTitle.textContent = 'Game Over';
      overlayDesc.textContent = `Final score: ${score}. No valid moves remain.`;
      continueBtn.classList.add('hidden');
      overlay.classList.remove('hidden');
    }
  }

  function render() {
    scoreEl.textContent = String(score);
    boardEl.innerHTML = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = grid[r][c];
        const cell = document.createElement('div');
        cell.className = 'tile';
        cell.dataset.v = String(val > 2048 ? 2048 : val);
        cell.textContent = val === 0 ? '' : String(val);
        boardEl.appendChild(cell);
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    if (k === 'arrowleft' || k === 'a') move('left');
    else if (k === 'arrowright' || k === 'd') move('right');
    else if (k === 'arrowup' || k === 'w') move('up');
    else if (k === 'arrowdown' || k === 's') move('down');
  });

  boardEl.addEventListener('touchstart', (e) => {
    if (e.touches[0]) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  boardEl.addEventListener('touchend', (e) => {
    if (!touchStart || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  });

  dirBtns.forEach((b) => b.addEventListener('click', () => move(b.dataset.dir)));

  undoBtn.addEventListener('click', () => {
    if (!prevState) return;
    grid = prevState.grid;
    score = prevState.score;
    prevState = null;
    overlay.classList.add('hidden');
    render();
  });

  newBtn.addEventListener('click', startNew);
  retryBtn.addEventListener('click', startNew);
  continueBtn.addEventListener('click', () => overlay.classList.add('hidden'));

  startNew();
})();
