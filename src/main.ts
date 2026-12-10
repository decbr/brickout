const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;

const ballRadius = 8;
const ballStartX = 200;
const ballStartY = 300;
const ballStartSpeedX = 180;  // pixels per second
const ballStartSpeedY = -180; // pixels per second, negative is up

const paddleWidth = 80;
const paddleHeight = 10;
const paddleDistanceFromBottom = 20;
const paddleSpeed = 300; // pixels per second
const paddleTop = canvas.height - paddleDistanceFromBottom - paddleHeight;

// where the ball lands on the paddle (0 = left edge, 1 = right edge) decides the bounce angle
const paddleZones = [
    { upTo: 2 / 11, degreesFromUp: -60 },
    { upTo: 4 / 11, degreesFromUp: -40 },
    { upTo: 5 / 11, degreesFromUp: -20 },
    { upTo: 6 / 11, degreesFromUp: 0 },
    { upTo: 7 / 11, degreesFromUp: 20 },
    { upTo: 9 / 11, degreesFromUp: 40 },
    { upTo: 1, degreesFromUp: 60 },
];

let ballX = ballStartX;
let ballY = ballStartY;
let speedX = ballStartSpeedX;
let speedY = ballStartSpeedY;
let paddleX = (canvas.width - paddleWidth) / 2;

const heldKeys = new Set<string>();

window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.preventDefault(); // stop the page scrolling
    heldKeys.add(event.key.toLowerCase());
});
window.addEventListener('keyup', (event) => heldKeys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => heldKeys.clear()); // keyup never arrives once focus is gone

// returns the bounce angle in radians, measured from straight up, negative is left
function bounceAngleFor(hitPosition: number) {
    const zone = paddleZones.find((paddleZone) => hitPosition < paddleZone.upTo) ?? paddleZones[paddleZones.length - 1];
    return zone.degreesFromUp * Math.PI / 180;
}

function resetGame() {
    ballX = ballStartX;
    ballY = ballStartY;
    speedX = ballStartSpeedX;
    speedY = ballStartSpeedY;
    paddleX = (canvas.width - paddleWidth) / 2;
}

let lastFrameTime = performance.now();

function frame(currentTime: number) {
    // seconds since the last frame, capped so switching tabs doesn't make the ball jump
    const secondsSinceLastFrame = Math.min((currentTime - lastFrameTime) / 1000, 0.05);
    lastFrameTime = currentTime;

    context.clearRect(0, 0, canvas.width, canvas.height);

    context.beginPath();
    context.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    context.fill();

    context.fillRect(paddleX, paddleTop, paddleWidth, paddleHeight);

    // move the paddle, stopping at the edges
    if (heldKeys.has('arrowleft') || heldKeys.has('a')) paddleX -= paddleSpeed * secondsSinceLastFrame;
    if (heldKeys.has('arrowright') || heldKeys.has('d')) paddleX += paddleSpeed * secondsSinceLastFrame;
    paddleX = Math.min(Math.max(paddleX, 0), canvas.width - paddleWidth);

    ballX += speedX * secondsSinceLastFrame;
    ballY += speedY * secondsSinceLastFrame;

    if (ballX < ballRadius) speedX = Math.abs(speedX);                  // hit left: go right
    if (ballX > canvas.width - ballRadius) speedX = -Math.abs(speedX);  // hit right: go left
    if (ballY < ballRadius) speedY = Math.abs(speedY);                  // hit top: go down

    // hit the paddle: bounce at the angle for where it landed, keeping the same speed
    const movingDown = speedY > 0;
    const touchingPaddleTop = ballY + ballRadius >= paddleTop;
    const overPaddle = ballX + ballRadius >= paddleX && ballX - ballRadius <= paddleX + paddleWidth;
    if (movingDown && touchingPaddleTop && overPaddle) {
        const hitPosition = Math.min(Math.max((ballX - paddleX) / paddleWidth, 0), 1);
        const angle = bounceAngleFor(hitPosition);
        const ballSpeed = Math.hypot(speedX, speedY);
        speedX = ballSpeed * Math.sin(angle);
        speedY = -ballSpeed * Math.cos(angle);
        ballY = paddleTop - ballRadius; // sit on the paddle so it can't hit twice
    }

    if (ballY + ballRadius >= canvas.height) resetGame();

    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
