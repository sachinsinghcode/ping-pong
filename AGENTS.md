# Ping Pong game

Build a two-player Pong game that runs in a browser with no dependencies or build step.

## Structure
- index.html: canvas, styles, loads game.js and main.js
- game.js: pure game logic (no DOM access). Exports ball/paddle update, collision, scoring.
- main.js: rendering, keyboard input, game loop
- game.test.js: tests for game.js, run with `node --test`

## Rules
- Player 1: W/S. Player 2: Up/Down arrows. First to 7 wins. Space to restart.
- Ball speeds up slightly on each paddle hit. Reset to center after each point.
- Keep files small and readable. No external libraries.
- Do not touch anything outside this repo. Do not run git push.
- Commit after each completed stage with a clear message.
