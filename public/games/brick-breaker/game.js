(function () {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const levelLabel = document.getElementById('level-label');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const summaryRow = document.getElementById('summary-row');
  const finalScoreEl = document.getElementById('final-score');
  const actionBtn = document.getElementById('action-btn');
  const muteBtn = document.getElementById('mute-btn');

  const W = canvas.width;
  const H = canvas.height;
  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#6366f1'];

  let paddle = { x: W / 2 - 52, y: H - 28, w: 104, h: 12 };
  let ball = { x: W / 2, y: H - 44, vx: 3.4, vy: -3.8, r: 7 };
  let bricks = [];
  let keys = { left: false, right: false };
  let score = 0;
  let lives = 3;
  let level = 1;
  let state = 'MENU';
  let rafId = null;
  let muted = false;
  let audioCtx = null;

  function beep(freq, dur) {
    if (muted) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function buildBricks(lvl) {
    bricks = [];
    const rows = Math.min(4 + lvl, 7);
    const cols = 9;
    const pad = 8;
    const offsetX = 28;
    const offsetY = 46;
    const bw = (W - offsetX * 2 - pad * (cols - 1)) / cols;
    const bh = 20;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (lvl % 2 === 0 && (r + c) % 5 === 0) continue;
        bricks.push({
          x: offsetX + c * (bw + pad),
          y: offsetY + r * (bh + pad),
          w: bw,
          h: bh,
          color: COLORS[r % COLORS.length],
          alive: true,
        });
      }
    }
  }

  function resetBallAndPaddle() {
    paddle.w = Math.max(76, 108 - (level - 1) * 6);
    paddle.x = W / 2 - paddle.w / 2;
    const speed = 4.2 + (level - 1) * 0.45;
    const angle = (Math.random() * 0.7 - 0.35);
    ball.x = W / 2;
    ball.y = paddle.y - 12;
    ball.vx = Math.sin(angle) * speed;
    ball.vy = -Math.cos(angle) * speed;
  }

  function startNewGame() {
    score = 0;
    lives = 3;
    level = 1;
    scoreEl.textContent = '0';
    livesEl.textContent = '3';
    levelLabel.textContent = 'Level 1';
    buildBricks(level);
    resetBallAndPaddle();
    state = 'PLAYING';
    overlay.classList.add('hidden');
    summaryRow.classList.add('hidden');
    loop();
  }

  function loop() {
    if (state !== 'PLAYING') return;
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function update() {
    if (keys.left) paddle.x -= 6.5;
    if (keys.right) paddle.x += 6.5;
    paddle.x = Math.max(8, Math.min(W - paddle.w - 8, paddle.x));

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - ball.r < 0) {
      ball.x = ball.r;
      ball.vx = Math.abs(ball.vx);
      beep(340, 0.05);
    } else if (ball.x + ball.r > W) {
      ball.x = W - ball.r;
      ball.vx = -Math.abs(ball.vx);
      beep(340, 0.05);
    }

    if (ball.y - ball.r < 0) {
      ball.y = ball.r;
      ball.vy = Math.abs(ball.vy);
      beep(340, 0.05);
    }

    // Paddle bounce
    if (
      ball.vy > 0 &&
      ball.y + ball.r >= paddle.y &&
      ball.y - ball.r <= paddle.y + paddle.h &&
      ball.x >= paddle.x - 4 &&
      ball.x <= paddle.x + paddle.w + 4
    ) {
      const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      const speed = Math.hypot(ball.vx, ball.vy);
      const maxAngle = Math.PI / 3;
      const bounceAngle = hit * maxAngle;
      ball.vx = Math.sin(bounceAngle) * speed;
      ball.vy = -Math.cos(bounceAngle) * speed;
      ball.y = paddle.y - ball.r;
      beep(460, 0.06);
    }

    // Bricks
    for (const b of bricks) {
      if (!b.alive) continue;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + b.h
      ) {
        b.alive = false;
        const overlapX = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx = -ball.vx;
        else ball.vy = -ball.vy;
        score += 25;
        scoreEl.textContent = String(score);
        beep(620, 0.07);
        break;
      }
    }

    if (bricks.every((b) => !b.alive)) {
      level += 1;
      levelLabel.textContent = `Level ${level}`;
      buildBricks(level);
      resetBallAndPaddle();
      beep(780, 0.14);
    }

    if (ball.y - ball.r > H) {
      lives -= 1;
      livesEl.textContent = String(lives);
      beep(190, 0.2);
      if (lives <= 0) {
        state = 'OVER';
        cancelAnimationFrame(rafId);
        overlayTitle.textContent = 'Game Over';
        overlayDesc.textContent = `You reached Level ${level}. Try again to push higher.`;
        finalScoreEl.textContent = String(score);
        summaryRow.classList.remove('hidden');
        actionBtn.textContent = 'Play Again';
        overlay.classList.remove('hidden');
      } else {
        resetBallAndPaddle();
      }
    }
  }

  function draw() {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 4);
      ctx.fill();
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 6);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
  }

  function movePaddleClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const x = (clientX - rect.left) * scaleX - paddle.w / 2;
    paddle.x = Math.max(8, Math.min(W - paddle.w - 8, x));
  }

  canvas.addEventListener('mousemove', (e) => {
    if (state === 'PLAYING') movePaddleClientX(e.clientX);
  });

  canvas.addEventListener('touchmove', (e) => {
    if (state === 'PLAYING' && e.touches[0]) {
      e.preventDefault();
      movePaddleClientX(e.touches[0].clientX);
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = true;
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = false;
  });

  actionBtn.addEventListener('click', startNewGame);
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? 'Muted' : 'Sound On';
  });

  buildBricks(1);
  draw();
})();
