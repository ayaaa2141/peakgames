(function () {
  const gridEl = document.getElementById('grid');
  const movesEl = document.getElementById('moves');
  const timerEl = document.getElementById('timer');
  const restartBtn = document.getElementById('restart-btn');
  const playAgainBtn = document.getElementById('play-again-btn');
  const winModal = document.getElementById('win-modal');
  const finalMovesEl = document.getElementById('final-moves');
  const finalTimeEl = document.getElementById('final-time');
  const tabBtns = document.querySelectorAll('.tab-btn');

  const SYMBOLS = [
    { color: '#2563eb', svg: '<circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="24" cy="24" r="4" fill="currentColor"/>' },
    { color: '#e11d48', svg: '<polygon points="24,8 40,24 24,40 8,24" fill="none" stroke="currentColor" stroke-width="3.5"/>' },
    { color: '#d97706', svg: '<polygon points="24,9 40,37 8,37" fill="none" stroke="currentColor" stroke-width="3.5"/>' },
    { color: '#059669', svg: '<rect x="11" y="11" width="26" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="3.5"/>' },
    { color: '#7c3aed', svg: '<path d="M12 12 L36 36 M36 12 L12 36" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' },
    { color: '#0284c7', svg: '<path d="M8 24 Q16 12 24 24 T40 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' },
    { color: '#dc2626', svg: '<polygon points="24,8 28,19 40,19 30,26 34,38 24,31 14,38 18,26 8,19 20,19" fill="none" stroke="currentColor" stroke-width="3"/>' },
    { color: '#0f766e', svg: '<circle cx="17" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="31" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/>' },
    { color: '#ca8a04', svg: '<path d="M24 9 V39 M9 24 H39" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' },
    { color: '#4f46e5', svg: '<polygon points="24,8 38,16 38,32 24,40 10,32 10,16" fill="none" stroke="currentColor" stroke-width="3.5"/>' },
    { color: '#be185d', svg: '<path d="M14 34 L24 12 L34 34 Z M19 26 H29" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' },
    { color: '#15803d', svg: '<rect x="10" y="16" width="28" height="16" rx="8" fill="none" stroke="currentColor" stroke-width="3.5"/>' }
  ];

  let pairCount = 8;
  let cards = [];
  let flipped = [];
  let locked = false;
  let moves = 0;
  let matchedCount = 0;
  let seconds = 0;
  let clock = null;
  let audioCtx = null;

  function chime(freq) {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (_) {}
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startBoard() {
    clearInterval(clock);
    clock = null;
    seconds = 0;
    moves = 0;
    matchedCount = 0;
    flipped = [];
    locked = false;
    movesEl.textContent = '0';
    timerEl.textContent = '0:00';
    winModal.classList.add('hidden');

    const cols = pairCount === 8 ? 4 : pairCount === 10 ? 5 : 6;
    gridEl.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    gridEl.style.maxWidth = cols === 4 ? '400px' : cols === 5 ? '480px' : '560px';

    const chosen = SYMBOLS.slice(0, pairCount);
    const deck = shuffle([...chosen, ...chosen].map((item, idx) => ({ ...item, id: idx, symIdx: chosen.indexOf(item) })));

    gridEl.innerHTML = '';
    cards = deck.map((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card';
      btn.setAttribute('aria-label', 'Memory card');
      btn.innerHTML = `
        <div class="card-inner">
          <div class="card-face card-back"></div>
          <div class="card-face card-front" style="color:${item.color}">
            <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">${item.svg}</svg>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => onFlip(btn, item));
      gridEl.appendChild(btn);
      return btn;
    });
  }

  function onFlip(btn, item) {
    if (locked || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;

    if (!clock) {
      clock = setInterval(() => {
        seconds += 1;
        timerEl.textContent = formatTime(seconds);
      }, 1000);
    }

    btn.classList.add('flipped');
    chime(440);
    flipped.push({ btn, item });

    if (flipped.length === 2) {
      moves += 1;
      movesEl.textContent = String(moves);
      const [a, b] = flipped;
      if (a.item.symIdx === b.item.symIdx) {
        a.btn.classList.add('matched');
        b.btn.classList.add('matched');
        flipped = [];
        matchedCount += 1;
        chime(660);
        if (matchedCount === pairCount) {
          clearInterval(clock);
          setTimeout(() => {
            finalMovesEl.textContent = String(moves);
            finalTimeEl.textContent = formatTime(seconds);
            winModal.classList.remove('hidden');
            chime(880);
          }, 260);
        }
      } else {
        locked = true;
        setTimeout(() => {
          a.btn.classList.remove('flipped');
          b.btn.classList.remove('flipped');
          flipped = [];
          locked = false;
        }, 620);
      }
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      pairCount = Number(btn.dataset.pairs);
      startBoard();
    });
  });

  restartBtn.addEventListener('click', startBoard);
  playAgainBtn.addEventListener('click', startBoard);

  startBoard();
})();
