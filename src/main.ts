const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;

const ballRadius = 8;
let ballX = 200;
let ballY = 300;
let speedX = 180;  // pixels per second
let speedY = -180; // pixels per second, negative is up

let lastFrameTime = performance.now();

function frame(currentTime: number) {
    // seconds since the last frame, capped so switching tabs doesn't make the ball jump
    const secondsSinceLastFrame = Math.min((currentTime - lastFrameTime) / 1000, 0.05);
    lastFrameTime = currentTime;

    context.clearRect(0, 0, canvas.width, canvas.height);

    context.beginPath();
    context.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    context.fill();

    ballX += speedX * secondsSinceLastFrame;
    ballY += speedY * secondsSinceLastFrame;

    if (ballX < ballRadius) speedX = Math.abs(speedX);                  // hit left: go right
    if (ballX > canvas.width - ballRadius) speedX = -Math.abs(speedX);  // hit right: go left
    if (ballY < ballRadius) speedY = Math.abs(speedY);                  // hit top: go down
    if (ballY > canvas.height - ballRadius) speedY = -Math.abs(speedY); // hit bottom: go up

    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);