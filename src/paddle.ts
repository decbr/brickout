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

// Bounce speeds are precomputed literals (ball speed hypot(180, 180) at -60..60 degrees from straight up)
// so the server replay in public/api/includes/replay.php gets bit-identical results: sin/cos/hypot can differ between engines.
const paddleZones = [
    { upToHitPosition: 2 / 11, speedX: -220.45407685048602, speedY: -127.27922061357859 },
    { upToHitPosition: 4 / 11, speedX: -163.62701196193572, speedY: -195.00307935109268 },
    { upToHitPosition: 5 / 11, speedX: -87.0641145532711, speedY: -239.2066887799229 },
    { upToHitPosition: 6 / 11, speedX: 0, speedY: -254.55844122715712 },
    { upToHitPosition: 7 / 11, speedX: 87.0641145532711, speedY: -239.2066887799229 },
    { upToHitPosition: 9 / 11, speedX: 163.62701196193572, speedY: -195.00307935109268 },
    { upToHitPosition: 1, speedX: 220.45407685048602, speedY: -127.27922061357859 },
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

function paddleZoneFor(hitPosition: number) {
    return paddleZones.find((paddleZone) => hitPosition < paddleZone.upToHitPosition) ?? paddleZones[paddleZones.length - 1];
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
    const zone = paddleZoneFor(hitPosition);
    ball.speedX = zone.speedX;
    ball.speedY = zone.speedY;
    ball.centreY = paddle.top - ballRadius;
}

export function drawPaddle(context: CanvasRenderingContext2D, paddle: Paddle) {
    context.fillRect(paddle.left, paddle.top, paddleWidth, paddleHeight);
}
