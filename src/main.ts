import { bounceBallOffSideWalls, createBall, drawBall, isBallOutOfBottom, isBallOutOfTop, moveBall } from './ball.ts';
import { breakFirstBrickHitByBall, createBricks, drawBricks, totalBricks } from './bricks.ts';
import { heldDirection, listenForHeldKeys } from './keyboard.ts';
import { bounceBallOffPaddle, createPaddle, drawPaddle, movePaddle } from './paddle.ts';
import { startLeaderboard, submitScore } from './scores.ts';

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;
const scoreElement = document.querySelector<HTMLSpanElement>('#score')!;

const longestFrameInSeconds = 0.05;
const wonMessage = 'you won!!11!1!';
const brokeOutMessage = 'YOU BROKE OUT.';
const missedPaddleMessage = 'GAME OVER.';
const drawingColour = 'white';
const headlineFont = '30px monospace';
const subtitleFont = '16px monospace';
const subtitleGap = 30;

interface ScreenMessage {
    headline: string;
    subtitle: string;
}

function createGame() {
    return {
        ball: createBall(),
        paddle: createPaddle(canvas.width, canvas.height),
        bricks: createBricks(canvas.width),
    };
}

let game = createGame();
let screenMessage: ScreenMessage | null = { headline: 'brickout', subtitle: 'press space to start' };

function score() {
    return totalBricks - game.bricks.length;
}

function showScore() {
    scoreElement.textContent = String(score());
}

function endGame(headline: string, won = false) {
    screenMessage = { headline, subtitle: `score ${score()} - press space` };
    if (score() > 0) submitScore(score(), won);
}

function playAgain() {
    if (screenMessage === null) return;
    game = createGame();
    screenMessage = null;
    showScore();
}

function drawScreenMessage(message: ScreenMessage) {
    context.textAlign = 'center';
    context.font = headlineFont;
    context.fillText(message.headline, canvas.width / 2, canvas.height / 2);
    context.font = subtitleFont;
    context.fillText(message.subtitle, canvas.width / 2, canvas.height / 2 + subtitleGap);
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = drawingColour;
    drawBall(context, game.ball);
    drawPaddle(context, game.paddle);
    drawBricks(context, game.bricks);
    if (screenMessage !== null) drawScreenMessage(screenMessage);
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

    if (isBallOutOfTop(ball) && bricks.length === 0) endGame(wonMessage, true);
    else if (isBallOutOfTop(ball)) endGame(brokeOutMessage);
    else if (isBallOutOfBottom(ball, canvas.height)) endGame(missedPaddleMessage);
}

let lastFrameTime = performance.now();

function frame(currentTime: number) {
    const secondsSinceLastFrame = Math.min((currentTime - lastFrameTime) / 1000, longestFrameInSeconds);
    lastFrameTime = currentTime;
    draw();
    if (screenMessage === null) update(secondsSinceLastFrame);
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
