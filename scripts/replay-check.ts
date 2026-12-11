// Plays games through the browser's physics and writes them out for scripts/replay-check.php to replay.
// Usage: node scripts/replay-check.ts games.json [game count] && php scripts/replay-check.php games.json
import { writeFileSync } from 'node:fs';
import { createGame, inputFor, score, step } from '../src/game.ts';
import type { Direction } from '../src/keyboard.ts';

const games = [];
for (let seed = 0; seed < Number(process.argv[3] ?? 300); seed++) {
    const game = createGame(400, 400);
    const aim = (seed % 40) - 20; // a different paddle offset per game, so the ball takes different paths
    let inputs = '';
    let ending = null;
    let landingX = 200;
    let lastSpeedY = 0;
    while (ending === null && inputs.length < 120 * 60 * 10) {
        // Predict where the ball comes down whenever it changes vertical direction, so games last long enough to win.
        if (Math.sign(game.ball.speedY) !== lastSpeedY) {
            lastSpeedY = Math.sign(game.ball.speedY);
            const future = structuredClone(game);
            while (future.ball.centreY < future.paddle.top - 8 && step(future, 0) === null);
            landingX = future.ball.centreX;
        }
        const target = landingX - 25 + aim + (Math.random() - 0.5) * 6;
        const direction: Direction = Math.random() < 0.02 ? 0 : target < game.paddle.left - 2 ? -1 : target > game.paddle.left + 2 ? 1 : 0;
        inputs += inputFor(direction);
        ending = step(game, direction);
    }
    games.push({ inputs, score: score(game), won: ending === 'won' });
}
writeFileSync(process.argv[2], JSON.stringify(games));
console.log(`${games.length} games, ${games.filter((g) => g.won).length} won, longest ${Math.max(...games.map((g) => g.inputs.length))} steps`);
