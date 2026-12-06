#!/usr/bin/env bash
cd "$HOME/ping-pong" || exit 1
BRANCH=agent/game
git switch "$BRANCH" 2>/dev/null || git switch -c "$BRANCH"

STAGES=(
 "Read AGENTS.md. Stage 1: create game.js (pure logic, no DOM) and game.test.js. Run node --test until it passes, then commit."
 "Stage 2: create index.html and main.js with canvas rendering, keyboard input (W/S and Up/Down) and the game loop. Commit."
 "Stage 3: add score display, a first-to-7 win screen and Space to restart. Update README.md with how to play. Commit."
)

for i in "${!STAGES[@]}"; do
  n=$((i+1))
  echo "=== Stage $n started $(date) ==="
  timeout 30m agy -p "${STAGES[$i]} Only use allowed commands. Do not run git push."
  echo "agy exit code: $?"
  git add -A && git commit -m "stage $n (auto-commit)" >/dev/null 2>&1
  git push origin "$BRANCH" && echo "pushed stage $n"
  if ! node --test >/dev/null 2>&1; then
    echo "Tests failing after stage $n, stopping."
    exit 1
  fi
done
echo "=== All stages done $(date) ==="
