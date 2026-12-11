import { drawBall } from './ball.ts';
import { drawBricks } from './bricks.ts';
import { createGame, type Ending, inputFor, score, secondsPerStep, step } from './game.ts';
import { heldDirection, listenForHeldKeys, listenForTouchButtons } from './keyboard.ts';
import { drawPaddle } from './paddle.ts';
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

const endingMessages: Record<Ending, string> = { won: wonMessage, brokeOut: brokeOutMessage, missed: missedPaddleMessage };

let game = createGame(canvas.width, canvas.height);
let inputs = '';
let playedOnTouch = false;
let unsimulatedSeconds = 0;
let screenMessage: ScreenMessage | null = { headline: 'brickout', subtitle: 'press space to start' };

function showScore() {
    scoreElement.textContent = String(score(game));
}

function endGame(ending: Ending) {
    const finalScore = score(game);
    screenMessage = { headline: endingMessages[ending], subtitle: `score ${finalScore} - press space` };
    if (finalScore > 0) submitScore(finalScore, ending === 'won', inputs, playedOnTouch);
}

function playAgain() {
    if (screenMessage === null) return;
    game = createGame(canvas.width, canvas.height);
    inputs = '';
    playedOnTouch = false;
    unsimulatedSeconds = 0;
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
    unsimulatedSeconds += secondsSinceLastFrame;
    while (unsimulatedSeconds >= secondsPerStep) {
        unsimulatedSeconds -= secondsPerStep;
        const direction = heldDirection();
        inputs += inputFor(direction);
        const ending = step(game, direction);
        if (ending !== null) {
            showScore();
            return endGame(ending);
        }
    }
    showScore();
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
listenForTouchButtons(document.querySelectorAll<HTMLButtonElement>('.touch-controls button'), () => {
    playedOnTouch = true;
});
window.addEventListener('keydown', (event) => {
    if (event.key === ' ') playAgain();
});
canvas.addEventListener('click', playAgain);
showScore();
startLeaderboard();
requestAnimationFrame(frame);
