import { bounceBallOffSideWalls, createBall, drawBall, isBallOutOfBottom, isBallOutOfTop, moveBall } from './ball.ts';
import { breakFirstBrickHitByBall, createBricks, drawBricks, totalBricks } from './bricks.ts';
import { heldDirection, listenForHeldKeys } from './keyboard.ts';
import { bounceBallOffPaddle, createPaddle, drawPaddle, movePaddle } from './paddle.ts';
import { startLeaderboard, submitScore } from './scores.ts';

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;
const scoreElement = document.querySelector<HTMLParagraphElement>('#score')!;

const longestFrameInSeconds = 0.05;
const brokeOutMessage = 'YOU BROKE OUT.';
const missedPaddleMessage = 'GAME OVER.';
const gameOverFont = 'bold 32px monospace';

function createGame() {
    return {
        ball: createBall(),
        paddle: createPaddle(canvas.width, canvas.height),
        bricks: createBricks(canvas.width),
    };
}

let game = createGame();
let gameOverMessage: string | null = null;

function score() {
    return totalBricks - game.bricks.length;
}

function showScore() {
    scoreElement.textContent = `score: ${score()}`;
}

function endGame(message: string) {
    gameOverMessage = message;
    if (score() > 0) submitScore(score());
}

function playAgain() {
    if (gameOverMessage === null) return;
    game = createGame();
    gameOverMessage = null;
    showScore();
}

function drawGameOverMessage(message: string) {
    context.font = gameOverFont;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(message, canvas.width / 2, canvas.height / 2);
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawBall(context, game.ball);
    drawPaddle(context, game.paddle);
    drawBricks(context, game.bricks);
    if (gameOverMessage !== null) drawGameOverMessage(gameOverMessage);
}

function update(secondsSinceLastFrame: number) {
    const { ball, paddle, bricks } = game;
    movePaddle(paddle, heldDirection(), secondsSinceLastFrame, canvas.width);

    const previousCentreY = ball.centreY;
    moveBall(ball, secondsSinceLastFrame);
    bounceBallOffSideWalls(ball, canvas.width);
    breakFirstBrickHitByBall(ball, bricks, previousCentreY);
    bounceBallOffPaddle(ball, paddle);
    showScore();

    if (isBallOutOfTop(ball)) endGame(brokeOutMessage);
    else if (isBallOutOfBottom(ball, canvas.height)) endGame(missedPaddleMessage);
}

let lastFrameTime = performance.now();

function frame(currentTime: number) {
    const secondsSinceLastFrame = Math.min((currentTime - lastFrameTime) / 1000, longestFrameInSeconds);
    lastFrameTime = currentTime;
    draw();
    if (gameOverMessage === null) update(secondsSinceLastFrame);
    requestAnimationFrame(frame);
}

listenForHeldKeys(window);
window.addEventListener('keydown', (event) => {
    if (event.key === ' ') playAgain();
});
canvas.addEventListener('click', playAgain);
showScore();
startLeaderboard();
requestAnimationFrame(frame);
