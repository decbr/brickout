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

const brickColumns = 7;
const brickRows = 5;
const brickWidth = 50;
const brickHeight = 16;
const brickGap = 4;
const brickTopOffset = 40;
const brickLeftOffset = (canvas.width - brickColumns * brickWidth - (brickColumns - 1) * brickGap) / 2;

function createBricks() {
    const newBricks: { left: number; top: number }[] = [];
    for (let row = 0; row < brickRows; row++) {
        for (let column = 0; column < brickColumns; column++) {
            newBricks.push({
                left: brickLeftOffset + column * (brickWidth + brickGap),
                top: brickTopOffset + row * (brickHeight + brickGap),
            });
        }
    }
    return newBricks;
}

let bricks = createBricks();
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
    bricks = createBricks();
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
    for (const brick of bricks) context.fillRect(brick.left, brick.top, brickWidth, brickHeight);

    // move the paddle, stopping at the edges
    if (heldKeys.has('arrowleft') || heldKeys.has('a')) paddleX -= paddleSpeed * secondsSinceLastFrame;
    if (heldKeys.has('arrowright') || heldKeys.has('d')) paddleX += paddleSpeed * secondsSinceLastFrame;
    paddleX = Math.min(Math.max(paddleX, 0), canvas.width - paddleWidth);

    const previousBallY = ballY;
    ballX += speedX * secondsSinceLastFrame;
    ballY += speedY * secondsSinceLastFrame;

    if (ballX < ballRadius) speedX = Math.abs(speedX);                  // hit left: go right
    if (ballX > canvas.width - ballRadius) speedX = -Math.abs(speedX);  // hit right: go left

    // hit a brick: remove it and bounce away from it, one brick per frame
    const hitBrickIndex = bricks.findIndex((brick) => {
        const closestX = Math.min(Math.max(ballX, brick.left), brick.left + brickWidth);
        const closestY = Math.min(Math.max(ballY, brick.top), brick.top + brickHeight);
        return Math.hypot(ballX - closestX, ballY - closestY) < ballRadius;
    });
    if (hitBrickIndex !== -1) {
        const brick = bricks[hitBrickIndex];
        // was level with the brick last frame, so it came in from the side
        const hitSide = previousBallY >= brick.top && previousBallY <= brick.top + brickHeight;
        if (hitSide) speedX = ballX < brick.left + brickWidth / 2 ? -Math.abs(speedX) : Math.abs(speedX);
        else speedY = ballY < brick.top + brickHeight / 2 ? -Math.abs(speedY) : Math.abs(speedY);
        bricks.splice(hitBrickIndex, 1);
    }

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

    // out the top or bottom: game over, start again
    if (ballY - ballRadius <= 0 || ballY + ballRadius >= canvas.height) resetGame();

    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
