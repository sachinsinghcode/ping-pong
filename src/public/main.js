import { createGameState, stepGame } from './game.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreP1El = document.getElementById('scoreP1');
const scoreP2El = document.getElementById('scoreP2');
const statusBadgeEl = document.getElementById('statusBadge');

let state = createGameState();
let lastFrameTime = performance.now();

const activeKeys = new Set();

function buildInput() {
  return {
    p1Up: activeKeys.has('KeyW'),
    p1Down: activeKeys.has('KeyS'),
    p2Up: activeKeys.has('ArrowUp'),
    p2Down: activeKeys.has('ArrowDown'),
  };
}

function updateHud() {
  scoreP1El.textContent = String(state.scores.p1);
  scoreP2El.textContent = String(state.scores.p2);

  if (state.winner !== null) {
    statusBadgeEl.textContent = `Player ${state.winner} Wins!`;
  } else if (state.paused) {
    statusBadgeEl.textContent = 'Paused';
  } else {
    statusBadgeEl.textContent = 'Match Active';
  }
}

function drawArena() {
  const { config, paddles, ball, winner, paused } = state;

  ctx.fillStyle = '#f8fbff';
  ctx.fillRect(0, 0, config.width, config.height);

  // Center dashed line
  ctx.save();
  ctx.strokeStyle = '#bfdbfe';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(config.width / 2, 0);
  ctx.lineTo(config.width / 2, config.height);
  ctx.stroke();
  ctx.restore();

  // Paddles
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(paddles.p1.x, paddles.p1.y, config.paddleWidth, config.paddleHeight);

  ctx.fillStyle = '#7c3aed';
  ctx.fillRect(paddles.p2.x, paddles.p2.y, config.paddleWidth, config.paddleHeight);

  // Ball
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, config.ballRadius, 0, Math.PI * 2);
  ctx.fill();

  if (winner !== null || paused) {
    ctx.fillStyle = 'rgba(248, 251, 255, 0.82)';
    ctx.fillRect(0, 0, config.width, config.height);

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px system-ui, sans-serif';
    const title = winner !== null ? `Player ${winner} Wins!` : 'Paused';
    ctx.fillText(title, config.width / 2, config.height / 2 - 14);

    ctx.fillStyle = '#475569';
    ctx.font = '18px system-ui, sans-serif';
    const prompt = winner !== null ? 'Press Space to play again' : 'Press Space to resume';
    ctx.fillText(prompt, config.width / 2, config.height / 2 + 28);
  }
}

function frame(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  stepGame(state, buildInput(), dt);
  updateHud();
  drawArena();

  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === 'Space') {
    if (state.winner !== null) {
      state = createGameState();
    } else {
      state.paused = !state.paused;
    }
    updateHud();
    return;
  }

  activeKeys.add(event.code);
});

window.addEventListener('keyup', (event) => {
  activeKeys.delete(event.code);
});

updateHud();
drawArena();
requestAnimationFrame(frame);
