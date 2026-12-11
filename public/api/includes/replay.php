<?php
const REPLAY_WIDTH = 400.0;
const REPLAY_HEIGHT = 400.0;
const REPLAY_SECONDS_PER_STEP = 1 / 120;
const REPLAY_MAXIMUM_STEPS = 120 * 60 * 10;

const BALL_RADIUS = 8.0;
const BRICK_COLUMNS = 7;
const BRICK_ROWS = 5;
const BRICK_WIDTH = 50.0;
const BRICK_HEIGHT = 16.0;
const BRICK_GAP = 4.0;
const BRICK_TOP_OFFSET = 40.0;
const PADDLE_WIDTH = 50.0;
const PADDLE_HEIGHT = 10.0;
const PADDLE_DISTANCE_FROM_BOTTOM = 20.0;
const PADDLE_SPEED = 150.0;
// [upToHitPosition, speedX, speedY], the same literals as src/paddle.ts.
const PADDLE_ZONES = [
    [2 / 11, -220.45407685048602, -127.27922061357859],
    [4 / 11, -163.62701196193572, -195.00307935109268],
    [5 / 11, -87.0641145532711, -239.2066887799229],
    [6 / 11, 0.0, -254.55844122715712],
    [7 / 11, 87.0641145532711, -239.2066887799229],
    [9 / 11, 163.62701196193572, -195.00307935109268],
    [1.0, 220.45407685048602, -127.27922061357859],
];

function replay_clamp(float $value, float $lowest, float $highest): float
{
    return min(max($value, $lowest), $highest);
}

function replay_ball_touches_brick(array $ball, array $brick): bool
{
    $distance_x = $ball['x'] - replay_clamp($ball['x'], $brick['left'], $brick['left'] + BRICK_WIDTH);
    $distance_y = $ball['y'] - replay_clamp($ball['y'], $brick['top'], $brick['top'] + BRICK_HEIGHT);
    return $distance_x * $distance_x + $distance_y * $distance_y < BALL_RADIUS * BALL_RADIUS;
}

function replay_bounce_off_brick(array &$ball, array $brick, float $previous_y): void
{
    if ($previous_y >= $brick['top'] && $previous_y <= $brick['top'] + BRICK_HEIGHT) {
        $ball_is_left_of_brick = $ball['x'] < $brick['left'] + BRICK_WIDTH / 2;
        $ball['speed_x'] = $ball_is_left_of_brick ? -abs($ball['speed_x']) : abs($ball['speed_x']);
    } else {
        $ball_is_above_brick = $ball['y'] < $brick['top'] + BRICK_HEIGHT / 2;
        $ball['speed_y'] = $ball_is_above_brick ? -abs($ball['speed_y']) : abs($ball['speed_y']);
    }
}

function replay_bounce_off_paddle(array &$ball, float $paddle_left, float $paddle_top): void
{
    $moving_down = $ball['speed_y'] > 0;
    $touching_paddle_top = $ball['y'] + BALL_RADIUS >= $paddle_top;
    $over_paddle = $ball['x'] + BALL_RADIUS >= $paddle_left && $ball['x'] - BALL_RADIUS <= $paddle_left + PADDLE_WIDTH;
    if (!($moving_down && $touching_paddle_top && $over_paddle)) return;

    $hit_position = replay_clamp(($ball['x'] - $paddle_left) / PADDLE_WIDTH, 0.0, 1.0);
    $zone = PADDLE_ZONES[count(PADDLE_ZONES) - 1];
    foreach (PADDLE_ZONES as $candidate) {
        if ($hit_position < $candidate[0]) {
            $zone = $candidate;
            break;
        }
    }
    $ball['speed_x'] = $zone[1];
    $ball['speed_y'] = $zone[2];
    $ball['y'] = $paddle_top - BALL_RADIUS;
}

function replay(string $inputs): ?array
{
    $length = strlen($inputs);
    if ($length === 0 || $length > REPLAY_MAXIMUM_STEPS || strspn($inputs, 'L.R') !== $length) return null;

    $ball = ['x' => 200.0, 'y' => 300.0, 'speed_x' => 180.0, 'speed_y' => -180.0];
    $paddle_left = (REPLAY_WIDTH - PADDLE_WIDTH) / 2;
    $paddle_top = REPLAY_HEIGHT - PADDLE_DISTANCE_FROM_BOTTOM - PADDLE_HEIGHT;
    $brick_left_offset = (REPLAY_WIDTH - BRICK_COLUMNS * BRICK_WIDTH - (BRICK_COLUMNS - 1) * BRICK_GAP) / 2;
    $bricks = [];
    for ($row = 0; $row < BRICK_ROWS; $row++) {
        for ($column = 0; $column < BRICK_COLUMNS; $column++) {
            $bricks[] = [
                'left' => $brick_left_offset + $column * (BRICK_WIDTH + BRICK_GAP),
                'top' => BRICK_TOP_OFFSET + $row * (BRICK_HEIGHT + BRICK_GAP),
            ];
        }
    }
    $total_bricks = count($bricks);
    $last_step = strlen($inputs) - 1;

    for ($step = 0; $step <= $last_step; $step++) {
        $direction = match ($inputs[$step]) { 'L' => -1, 'R' => 1, default => 0 };
        $paddle_left = replay_clamp($paddle_left + $direction * PADDLE_SPEED * REPLAY_SECONDS_PER_STEP, 0.0, REPLAY_WIDTH - PADDLE_WIDTH);

        $previous_y = $ball['y'];
        $ball['x'] += $ball['speed_x'] * REPLAY_SECONDS_PER_STEP;
        $ball['y'] += $ball['speed_y'] * REPLAY_SECONDS_PER_STEP;

        if ($ball['x'] < BALL_RADIUS) $ball['speed_x'] = abs($ball['speed_x']);
        if ($ball['x'] > REPLAY_WIDTH - BALL_RADIUS) $ball['speed_x'] = -abs($ball['speed_x']);

        foreach ($bricks as $index => $brick) {
            if (replay_ball_touches_brick($ball, $brick)) {
                replay_bounce_off_brick($ball, $brick, $previous_y);
                array_splice($bricks, $index, 1);
                break;
            }
        }

        if (count($bricks) === 0) {
            if ($step !== $last_step) return null;
            return ['score' => $total_bricks, 'won' => true];
        }

        replay_bounce_off_paddle($ball, $paddle_left, $paddle_top);

        $out_of_top = $ball['y'] - BALL_RADIUS <= 0;
        $out_of_bottom = $ball['y'] + BALL_RADIUS >= REPLAY_HEIGHT;
        if ($out_of_top || $out_of_bottom) {
            if ($step !== $last_step) return null;
            return ['score' => $total_bricks - count($bricks), 'won' => false];
        }
    }
    return null;
}
