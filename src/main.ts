import { bounceBallOffSideWalls, createBall, drawBall, isBallOutOfTopOrBottom, moveBall } from './ball.ts';
import { breakFirstBrickHitByBall, createBricks, drawBricks } from './bricks.ts';
import { heldDirection, listenForHeldKeys } from './keyboard.ts';
import { bounceBallOffPaddle, createPaddle, drawPaddle, movePaddle } from './paddle.ts';

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;

const longestFrameInSeconds = 0.05;

function createGame() {
    return {
        ball: createBall(),
        paddle: createPaddle(canvas.width, canvas.height),
        bricks: createBricks(canvas.width),
    };
}

let game = createGame();

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawBall(context, game.ball);
    drawPaddle(context, game.paddle);
    drawBricks(context, game.bricks);
}

function update(secondsSinceLastFrame: number) {
    const { ball, paddle, bricks } = game;
    movePaddle(paddle, heldDirection(), secondsSinceLastFrame, canvas.width);

    const previousCentreY = ball.centreY;
    moveBall(ball, secondsSinceLastFrame);
    bounceBallOffSideWalls(ball, canvas.width);
    breakFirstBrickHitByBall(ball, bricks, previousCentreY);
    bounceBallOffPaddle(ball, paddle);

    if (isBallOutOfTopOrBottom(ball, canvas.height)) game = createGame();
}

let lastFrameTime = performance.now();

function frame(currentTime: number) {
    const secondsSinceLastFrame = Math.min((currentTime - lastFrameTime) / 1000, longestFrameInSeconds);
    lastFrameTime = currentTime;
    draw();
    update(secondsSinceLastFrame);
    requestAnimationFrame(frame);
}

listenForHeldKeys(window);
requestAnimationFrame(frame);
