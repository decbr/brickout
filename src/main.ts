import { drawBall } from './ball.ts';
import { drawBricks } from './bricks.ts';
import { createGame, directionFor, type Ending, inputFor, score, secondsPerStep, step } from './game.ts';
import { heldDirection, listenForHeldKeys, listenForTouchButtons } from './keyboard.ts';
import { drawPaddle } from './paddle.ts';
import './profile.ts';
import { type Replay, startLeaderboard, submitScore } from './scores.ts';

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;
const scoreElement = document.querySelector<HTMLSpanElement>('#score')!;
const watchingElement = document.querySelector<HTMLParagraphElement>('#watching')!;
const watchingNameElement = document.querySelector<HTMLElement>('#watching-name')!;
const speedButtons = document.querySelectorAll<HTMLButtonElement>('[data-speed]');
const stopWatchingButton = document.querySelector<HTMLButtonElement>('#stop-watching')!;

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

interface Watching {
    inputs: string;
    position: number;
}

const endingMessages: Record<Ending, string> = { won: wonMessage, brokeOut: brokeOutMessage, missed: missedPaddleMessage };
const titleMessage: ScreenMessage = { headline: 'brickout', subtitle: 'press space to start' };

let game = createGame(canvas.width, canvas.height);
let inputs = '';
let playedOnTouch = false;
let unsimulatedSeconds = 0;
let screenMessage: ScreenMessage | null = titleMessage;
let watching: Watching | null = null;
let speed = 1;

function showScore() {
    scoreElement.textContent = String(score(game));
}

function isPlaying() {
    return screenMessage === null && watching === null;
}

function updateSpectateButtons() {
    for (const button of document.querySelectorAll<HTMLButtonElement>('.spectate')) button.disabled = isPlaying();
}

function stopWatching() {
    watching = null;
    watchingElement.hidden = true;
}

function endGame(ending: Ending) {
    const finalScore = score(game);
    screenMessage = { headline: endingMessages[ending], subtitle: `score ${finalScore} - press space` };
    if (watching !== null) return stopWatching();
    if (finalScore > 0) submitScore(finalScore, ending === 'won', inputs, playedOnTouch);
    updateSpectateButtons();
}

function playAgain() {
    if (screenMessage === null) return;
    game = createGame(canvas.width, canvas.height);
    inputs = '';
    playedOnTouch = false;
    unsimulatedSeconds = 0;
    screenMessage = null;
    showScore();
    updateSpectateButtons();
}

function watchReplay(replay: Replay) {
    game = createGame(canvas.width, canvas.height);
    unsimulatedSeconds = 0;
    screenMessage = null;
    watching = { inputs: replay.inputs, position: 0 };
    watchingNameElement.textContent = replay.name;
    watchingElement.hidden = false;
    showScore();
}

function setSpeed(newSpeed: number) {
    speed = newSpeed;
    for (const button of speedButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === speed));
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
    unsimulatedSeconds += watching === null ? secondsSinceLastFrame : secondsSinceLastFrame * speed;
    while (unsimulatedSeconds >= secondsPerStep) {
        unsimulatedSeconds -= secondsPerStep;
        let direction;
        if (watching === null) {
            direction = heldDirection();
            inputs += inputFor(direction);
        } else {
            direction = directionFor(watching.inputs[watching.position++]);
        }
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
    if (event.key === ' ' && document.querySelector('dialog[open]') === null) playAgain();
});
canvas.addEventListener('click', playAgain);
for (const button of speedButtons) {
    button.addEventListener('click', () => {
        button.blur();
        setSpeed(Number(button.dataset.speed));
    });
}
stopWatchingButton.addEventListener('click', () => {
    stopWatchingButton.blur();
    stopWatching();
    game = createGame(canvas.width, canvas.height);
    screenMessage = titleMessage;
    showScore();
});
setSpeed(1);
showScore();
startLeaderboard(watchReplay, isPlaying);
requestAnimationFrame(frame);
