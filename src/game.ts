import { bounceBallOffSideWalls, createBall, isBallOutOfBottom, isBallOutOfTop, moveBall } from './ball.ts';
import { breakFirstBrickHitByBall, createBricks, totalBricks } from './bricks.ts';
import type { Direction } from './keyboard.ts';
import { bounceBallOffPaddle, createPaddle, movePaddle } from './paddle.ts';

// public/api/includes/replay.php mirrors this file

export const secondsPerStep = 1 / 120;

export type Ending = 'won' | 'brokeOut' | 'missed';
export type Game = ReturnType<typeof createGame>;

export function createGame(width: number, height: number) {
    return {
        width,
        height,
        ball: createBall(),
        paddle: createPaddle(width, height),
        bricks: createBricks(width),
    };
}

export function score(game: Game) {
    return totalBricks - game.bricks.length;
}

export function step(game: Game, direction: Direction): Ending | null {
    const { ball, paddle, bricks } = game;
    movePaddle(paddle, direction, secondsPerStep, game.width);
    const previousCentreY = ball.centreY;
    moveBall(ball, secondsPerStep);
    bounceBallOffSideWalls(ball, game.width);
    breakFirstBrickHitByBall(ball, bricks, previousCentreY);
    if (bricks.length === 0) return 'won';
    bounceBallOffPaddle(ball, paddle);
    if (isBallOutOfTop(ball)) return 'brokeOut';
    if (isBallOutOfBottom(ball, game.height)) return 'missed';
    return null;
}

const inputForDirection = { [-1]: 'L', 0: '.', 1: 'R' } as const;

export function inputFor(direction: Direction) {
    return inputForDirection[direction];
}

export function directionFor(input: string): Direction {
    return input === 'L' ? -1 : input === 'R' ? 1 : 0;
}
