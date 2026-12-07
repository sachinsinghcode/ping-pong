import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_CONFIG,
  createGameState,
  resetBall,
  stepGame,
  updatePaddles,
} from '../src/public/game.js';

describe('Ping Pong game logic', () => {
  it('initializes scores, paddles, and ball at center', () => {
    const state = createGameState();
    assert.deepEqual(state.scores, { p1: 0, p2: 0 });
    assert.equal(state.winner, null);
    assert.equal(state.ball.x, GAME_CONFIG.width / 2);
    assert.equal(state.ball.y, GAME_CONFIG.height / 2);
    assert.equal(state.ball.speed, GAME_CONFIG.initialBallSpeed);
  });

  it('clamps paddle movement within arena bounds', () => {
    const state = createGameState();
    updatePaddles(state, { p1Up: true, p2Down: true }, 10);
    assert.equal(state.paddles.p1.y, 0);
    assert.equal(state.paddles.p2.y, GAME_CONFIG.height - GAME_CONFIG.paddleHeight);
  });

  it('bounces the ball off top and bottom walls', () => {
    const state = createGameState();
    state.ball.x = 400;
    state.ball.y = GAME_CONFIG.ballRadius + 1;
    state.ball.vx = 100;
    state.ball.vy = -200;

    const event = stepGame(state, {}, 0.05);
    assert.equal(event, 'wall');
    assert.ok(state.ball.vy > 0);
  });

  it('speeds up the ball slightly on each paddle hit', () => {
    const state = createGameState();
    const initialSpeed = state.ball.speed;

    // Position ball moving left into Player 1's paddle
    state.ball.x = state.paddles.p1.x + GAME_CONFIG.paddleWidth + GAME_CONFIG.ballRadius + 2;
    state.ball.y = state.paddles.p1.y + GAME_CONFIG.paddleHeight / 2;
    state.ball.vx = -300;
    state.ball.vy = 0;

    const event = stepGame(state, {}, 0.02);
    assert.equal(event, 'paddle');
    assert.ok(state.ball.vx > 0);
    assert.equal(state.ball.speed, initialSpeed + GAME_CONFIG.ballSpeedIncrement);
  });

  it('awards a point and resets ball to center after passing a boundary', () => {
    const state = createGameState();
    state.ball.x = -GAME_CONFIG.ballRadius - 5;
    state.ball.vx = -200;

    const event = stepGame(state, {}, 0.016);
    assert.equal(event, 'score');
    assert.equal(state.scores.p2, 1);
    assert.equal(state.ball.x, GAME_CONFIG.width / 2);
    assert.equal(state.ball.y, GAME_CONFIG.height / 2);
  });

  it('declares a winner at 7 points and stops simulation', () => {
    const state = createGameState();
    state.scores.p1 = GAME_CONFIG.winningScore - 1;
    state.ball.x = GAME_CONFIG.width + GAME_CONFIG.ballRadius + 5;
    state.ball.vx = 200;

    const event = stepGame(state, {}, 0.016);
    assert.equal(event, 'win');
    assert.equal(state.scores.p1, GAME_CONFIG.winningScore);
    assert.equal(state.winner, 1);
    assert.equal(stepGame(state, {}, 0.016), null);
  });

  it('resets ball speed when resetBall is called', () => {
    const state = createGameState();
    state.ball.speed = 600;
    resetBall(state, -1, 0);
    assert.equal(state.ball.speed, GAME_CONFIG.initialBallSpeed);
    assert.ok(state.ball.vx < 0);
  });
});
