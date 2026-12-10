export interface Ball {
    centreX: number;
    centreY: number;
    speedX: number;
    speedY: number;
}

export const ballRadius = 8;
const ballStartCentreX = 200;
const ballStartCentreY = 300;
const ballStartSpeedX = 180;
const ballStartSpeedY = -180;

export function createBall(): Ball {
    return {
        centreX: ballStartCentreX,
        centreY: ballStartCentreY,
        speedX: ballStartSpeedX,
        speedY: ballStartSpeedY,
    };
}

export function moveBall(ball: Ball, secondsSinceLastFrame: number) {
    ball.centreX += ball.speedX * secondsSinceLastFrame;
    ball.centreY += ball.speedY * secondsSinceLastFrame;
}

export function bounceBallOffSideWalls(ball: Ball, canvasWidth: number) {
    if (ball.centreX < ballRadius) ball.speedX = Math.abs(ball.speedX);
    if (ball.centreX > canvasWidth - ballRadius) ball.speedX = -Math.abs(ball.speedX);
}

export function isBallOutOfTop(ball: Ball) {
    return ball.centreY - ballRadius <= 0;
}

export function isBallOutOfBottom(ball: Ball, canvasHeight: number) {
    return ball.centreY + ballRadius >= canvasHeight;
}

export function drawBall(context: CanvasRenderingContext2D, ball: Ball) {
    context.beginPath();
    context.arc(ball.centreX, ball.centreY, ballRadius, 0, Math.PI * 2);
    context.fill();
}
