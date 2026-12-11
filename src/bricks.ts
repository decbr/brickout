import { ballRadius, type Ball } from './ball.ts';
import { clamp } from './clamp.ts';

export interface Brick {
    left: number;
    top: number;
}

const brickColumns = 7;
const brickRows = 5;
export const totalBricks = brickColumns * brickRows;
const brickWidth = 50;
const brickHeight = 16;
const brickGap = 4;
const brickTopOffset = 40;

export function createBricks(canvasWidth: number): Brick[] {
    const brickLeftOffset = (canvasWidth - brickColumns * brickWidth - (brickColumns - 1) * brickGap) / 2;
    const bricks: Brick[] = [];
    for (let row = 0; row < brickRows; row++) {
        for (let column = 0; column < brickColumns; column++) {
            bricks.push({
                left: brickLeftOffset + column * (brickWidth + brickGap),
                top: brickTopOffset + row * (brickHeight + brickGap),
            });
        }
    }
    return bricks;
}

function ballTouchesBrick(ball: Ball, brick: Brick) {
    const closestX = clamp(ball.centreX, brick.left, brick.left + brickWidth);
    const closestY = clamp(ball.centreY, brick.top, brick.top + brickHeight);
    const distanceX = ball.centreX - closestX;
    const distanceY = ball.centreY - closestY;
    // Squared, not Math.hypot, so the server replay matches bit for bit.
    return distanceX * distanceX + distanceY * distanceY < ballRadius * ballRadius;
}

function wasLevelWithBrick(previousCentreY: number, brick: Brick) {
    return previousCentreY >= brick.top && previousCentreY <= brick.top + brickHeight;
}

function bounceBallAwayFromBrick(ball: Ball, brick: Brick, previousCentreY: number) {
    if (wasLevelWithBrick(previousCentreY, brick)) {
        const ballIsLeftOfBrick = ball.centreX < brick.left + brickWidth / 2;
        ball.speedX = ballIsLeftOfBrick ? -Math.abs(ball.speedX) : Math.abs(ball.speedX);
    } else {
        const ballIsAboveBrick = ball.centreY < brick.top + brickHeight / 2;
        ball.speedY = ballIsAboveBrick ? -Math.abs(ball.speedY) : Math.abs(ball.speedY);
    }
}

export function breakFirstBrickHitByBall(ball: Ball, bricks: Brick[], previousCentreY: number) {
    const hitBrickIndex = bricks.findIndex((brick) => ballTouchesBrick(ball, brick));
    if (hitBrickIndex === -1) return;

    bounceBallAwayFromBrick(ball, bricks[hitBrickIndex], previousCentreY);
    bricks.splice(hitBrickIndex, 1);
}

export function drawBricks(context: CanvasRenderingContext2D, bricks: Brick[]) {
    for (const brick of bricks) context.fillRect(brick.left, brick.top, brickWidth, brickHeight);
}
