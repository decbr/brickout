import { ballRadius, type Ball } from './ball.ts';
import { clamp } from './clamp.ts';
import type { Direction } from './keyboard.ts';

export interface Paddle {
    left: number;
    top: number;
}

const paddleWidth = 50;
const paddleHeight = 10;
const paddleDistanceFromBottom = 20;
const paddleSpeed = 150;

const paddleZones = [
    { upToHitPosition: 2 / 11, degreesFromStraightUp: -60 },
    { upToHitPosition: 4 / 11, degreesFromStraightUp: -40 },
    { upToHitPosition: 5 / 11, degreesFromStraightUp: -20 },
    { upToHitPosition: 6 / 11, degreesFromStraightUp: 0 },
    { upToHitPosition: 7 / 11, degreesFromStraightUp: 20 },
    { upToHitPosition: 9 / 11, degreesFromStraightUp: 40 },
    { upToHitPosition: 1, degreesFromStraightUp: 60 },
];

export function createPaddle(canvasWidth: number, canvasHeight: number): Paddle {
    return {
        left: (canvasWidth - paddleWidth) / 2,
        top: canvasHeight - paddleDistanceFromBottom - paddleHeight,
    };
}

export function movePaddle(paddle: Paddle, direction: Direction, secondsSinceLastFrame: number, canvasWidth: number) {
    const movedLeft = paddle.left + direction * paddleSpeed * secondsSinceLastFrame;
    paddle.left = clamp(movedLeft, 0, canvasWidth - paddleWidth);
}

export function bounceAngleInRadiansFor(hitPosition: number) {
    const zone = paddleZones.find((paddleZone) => hitPosition < paddleZone.upToHitPosition) ?? paddleZones[paddleZones.length - 1];
    return zone.degreesFromStraightUp * Math.PI / 180;
}

function ballIsLandingOnPaddle(ball: Ball, paddle: Paddle) {
    const movingDown = ball.speedY > 0;
    const touchingPaddleTop = ball.centreY + ballRadius >= paddle.top;
    const overPaddle = ball.centreX + ballRadius >= paddle.left && ball.centreX - ballRadius <= paddle.left + paddleWidth;
    return movingDown && touchingPaddleTop && overPaddle;
}

export function bounceBallOffPaddle(ball: Ball, paddle: Paddle) {
    if (!ballIsLandingOnPaddle(ball, paddle)) return;

    const hitPosition = clamp((ball.centreX - paddle.left) / paddleWidth, 0, 1);
    const angle = bounceAngleInRadiansFor(hitPosition);
    const ballSpeed = Math.hypot(ball.speedX, ball.speedY);
    ball.speedX = ballSpeed * Math.sin(angle);
    ball.speedY = -ballSpeed * Math.cos(angle);
    ball.centreY = paddle.top - ballRadius;
}

export function drawPaddle(context: CanvasRenderingContext2D, paddle: Paddle) {
    context.fillRect(paddle.left, paddle.top, paddleWidth, paddleHeight);
}
