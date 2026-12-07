/**
 * Pure two-player Pong game state and physics engine (no DOM dependencies).
 * Shared by both the browser client and Node.js unit tests.
 */

export const GAME_CONFIG = Object.freeze({
  width: 800,
  height: 500,
  paddleWidth: 14,
  paddleHeight: 90,
  paddleMargin: 24,
  paddleSpeed: 420,
  ballRadius: 9,
  initialBallSpeed: 340,
  ballSpeedIncrement: 25,
  maxBallSpeed: 760,
  winningScore: 7,
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Create a fresh game state for a two-player match.
 */
export function createGameState(overrides = {}) {
  const config = { ...GAME_CONFIG, ...overrides };
  const centerPaddleY = (config.height - config.paddleHeight) / 2;

  const state = {
    config,
    scores: { p1: 0, p2: 0 },
    paddles: {
      p1: {
        x: config.paddleMargin,
        y: centerPaddleY,
      },
      p2: {
        x: config.width - config.paddleMargin - config.paddleWidth,
        y: centerPaddleY,
      },
    },
    ball: {
      x: config.width / 2,
      y: config.height / 2,
      vx: 0,
      vy: 0,
      speed: config.initialBallSpeed,
    },
    winner: null,
    paused: false,
  };

  resetBall(state, 1);
  return state;
}

/**
 * Reset the ball to the center of the arena and launch it toward `direction` (1 or -1).
 */
export function resetBall(state, direction = 1, angleRatio = 0.25) {
  const { config, ball } = state;
  const dir = direction >= 0 ? 1 : -1;
  const clampedAngle = clamp(angleRatio, -0.75, 0.75) * (Math.PI / 4);

  ball.x = config.width / 2;
  ball.y = config.height / 2;
  ball.speed = config.initialBallSpeed;
  ball.vx = Math.cos(clampedAngle) * ball.speed * dir;
  ball.vy = Math.sin(clampedAngle) * ball.speed;
}

/**
 * Update paddle vertical positions based on player input and elapsed seconds `dt`.
 */
export function updatePaddles(state, input = {}, dt = 0) {
  if (dt <= 0 || state.winner || state.paused) {
    return state;
  }

  const { config, paddles } = state;
  const maxY = config.height - config.paddleHeight;
  const moveDist = config.paddleSpeed * dt;

  const p1Dir = (input.p1Down ? 1 : 0) - (input.p1Up ? 1 : 0);
  const p2Dir = (input.p2Down ? 1 : 0) - (input.p2Up ? 1 : 0);

  paddles.p1.y = clamp(paddles.p1.y + p1Dir * moveDist, 0, maxY);
  paddles.p2.y = clamp(paddles.p2.y + p2Dir * moveDist, 0, maxY);

  return state;
}

function resolvePaddleBounce(state, paddle, direction) {
  const { config, ball } = state;
  const paddleCenterY = paddle.y + config.paddleHeight / 2;
  const relativeOffset = clamp(
    (ball.y - paddleCenterY) / (config.paddleHeight / 2),
    -1,
    1,
  );

  const maxBounceAngle = (60 * Math.PI) / 180;
  const bounceAngle = relativeOffset * maxBounceAngle;

  ball.speed = Math.min(
    ball.speed + config.ballSpeedIncrement,
    config.maxBallSpeed,
  );
  ball.vx = Math.cos(bounceAngle) * ball.speed * direction;
  ball.vy = Math.sin(bounceAngle) * ball.speed;

  if (direction > 0) {
    ball.x = paddle.x + config.paddleWidth + config.ballRadius;
  } else {
    ball.x = paddle.x - config.ballRadius;
  }
}

/**
 * Advance the game simulation by `dt` seconds.
 * Returns an event string when a notable event occurs ('wall', 'paddle', 'score', 'win', or null).
 */
export function stepGame(state, input = {}, dt = 0) {
  if (dt <= 0 || state.winner !== null || state.paused) {
    return null;
  }

  updatePaddles(state, input, dt);

  const { config, ball, paddles, scores } = state;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  let event = null;

  // Top and bottom wall collisions
  if (ball.y - config.ballRadius <= 0) {
    ball.y = config.ballRadius;
    ball.vy = Math.abs(ball.vy);
    event = 'wall';
  } else if (ball.y + config.ballRadius >= config.height) {
    ball.y = config.height - config.ballRadius;
    ball.vy = -Math.abs(ball.vy);
    event = 'wall';
  }

  // Left paddle (Player 1) collision
  if (
    ball.vx < 0 &&
    ball.x - config.ballRadius <= paddles.p1.x + config.paddleWidth &&
    ball.x + config.ballRadius >= paddles.p1.x &&
    ball.y + config.ballRadius >= paddles.p1.y &&
    ball.y - config.ballRadius <= paddles.p1.y + config.paddleHeight
  ) {
    resolvePaddleBounce(state, paddles.p1, 1);
    return 'paddle';
  }

  // Right paddle (Player 2) collision
  if (
    ball.vx > 0 &&
    ball.x + config.ballRadius >= paddles.p2.x &&
    ball.x - config.ballRadius <= paddles.p2.x + config.paddleWidth &&
    ball.y + config.ballRadius >= paddles.p2.y &&
    ball.y - config.ballRadius <= paddles.p2.y + config.paddleHeight
  ) {
    resolvePaddleBounce(state, paddles.p2, -1);
    return 'paddle';
  }

  // Scoring when ball passes left or right boundary
  if (ball.x + config.ballRadius < 0) {
    scores.p2 += 1;
    if (scores.p2 >= config.winningScore) {
      state.winner = 2;
      ball.vx = 0;
      ball.vy = 0;
      return 'win';
    }
    resetBall(state, 1);
    return 'score';
  }

  if (ball.x - config.ballRadius > config.width) {
    scores.p1 += 1;
    if (scores.p1 >= config.winningScore) {
      state.winner = 1;
      ball.vx = 0;
      ball.vy = 0;
      return 'win';
    }
    resetBall(state, -1);
    return 'score';
  }

  return event;
}
