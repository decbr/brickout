<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';
require __DIR__ . '/includes/replay.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

const SHOWN_NAME = "CASE WHEN players.username IS NOT NULL
        AND (SELECT COUNT(*) FROM players AS others WHERE others.display_name = players.display_name) > 1
    THEN CONCAT(players.display_name, ' (@', players.username, ')') ELSE players.display_name END";

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function save_score(mysqli $connection, int $player_id, int $score, bool $won, bool $mobile, string $inputs): void
{
    $statement = mysqli_prepare($connection, 'INSERT INTO scores (player_id, score, won, mobile, inputs) VALUES (?, ?, ?, ?, ?)');
    $won_as_number = (int) $won;
    $mobile_as_number = (int) $mobile;
    mysqli_stmt_bind_param($statement, 'iiiis', $player_id, $score, $won_as_number, $mobile_as_number, $inputs);
    mysqli_stmt_execute($statement);
}

const TOP_LIMIT = 10;
const ALL_LIMIT = 1000;

// replay is the first win of theirs that can be watched, or null if none can.
function winners(mysqli $connection, int $player_id, int $limit): array
{
    $statement = mysqli_prepare($connection,
        "SELECT " . SHOWN_NAME . " AS name, DATE_FORMAT(MIN(scores.created_at), '%e %b %Y') AS first_won,
                MIN(CASE WHEN scores.inputs IS NOT NULL THEN scores.id END) AS replay,
                players.id = ? AS mine
         FROM scores JOIN players ON players.id = scores.player_id
         WHERE scores.won
         GROUP BY players.id, players.display_name, players.username
         ORDER BY MIN(scores.created_at), name
         LIMIT ?");
    mysqli_stmt_bind_param($statement, 'ii', $player_id, $limit);
    mysqli_stmt_execute($statement);
    $rows = mysqli_fetch_all(mysqli_stmt_get_result($statement), MYSQLI_ASSOC);
    return array_map(fn(array $row) => [
        'name' => $row['name'],
        'first_won' => $row['first_won'],
        'replay' => $row['replay'] === null ? null : (int) $row['replay'],
        'mine' => (bool) $row['mine'],
    ], $rows);
}

// replay is the earliest game at their best score that can be watched, or null if none can.
function top_scores(mysqli $connection, int $player_id, int $limit): array
{
    $statement = mysqli_prepare($connection,
        'SELECT ' . SHOWN_NAME . ' AS name, bests.best,
                MIN(CASE WHEN scores.inputs IS NOT NULL THEN scores.id END) AS replay,
                players.id = ? AS mine
         FROM (SELECT player_id, MAX(score) AS best FROM scores GROUP BY player_id HAVING MAX(won) = 0) AS bests
         JOIN scores ON scores.player_id = bests.player_id AND scores.score = bests.best
         JOIN players ON players.id = bests.player_id
         GROUP BY players.id, players.display_name, players.username, bests.best
         ORDER BY bests.best DESC, MIN(scores.created_at), name
         LIMIT ?');
    mysqli_stmt_bind_param($statement, 'ii', $player_id, $limit);
    mysqli_stmt_execute($statement);
    $rows = mysqli_fetch_all(mysqli_stmt_get_result($statement), MYSQLI_ASSOC);
    return array_map(fn(array $row) => [
        'name' => $row['name'],
        'best' => (int) $row['best'],
        'replay' => $row['replay'] === null ? null : (int) $row['replay'],
        'mine' => (bool) $row['mine'],
    ], $rows);
}

function best_score(mysqli $connection, int $player_id): ?array
{
    $statement = mysqli_prepare($connection,
        "SELECT score, DATE_FORMAT(created_at, '%e %b %Y') AS played_on
         FROM scores WHERE player_id = ?
         ORDER BY score DESC, created_at
         LIMIT 1");
    mysqli_stmt_bind_param($statement, 'i', $player_id);
    mysqli_stmt_execute($statement);
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($statement));
    return $row === null ? null : ['score' => (int) $row['score'], 'played_on' => $row['played_on']];
}

function saved_run(mysqli $connection, int $score_id): ?array
{
    $statement = mysqli_prepare($connection,
        'SELECT ' . SHOWN_NAME . ' AS name, scores.score, scores.inputs
         FROM scores JOIN players ON players.id = scores.player_id
         WHERE scores.id = ? AND scores.inputs IS NOT NULL');
    mysqli_stmt_bind_param($statement, 'i', $score_id);
    mysqli_stmt_execute($statement);
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($statement));
    return $row === null ? null : ['name' => $row['name'], 'score' => (int) $row['score'], 'inputs' => $row['inputs']];
}

function joined_on(mysqli $connection, int $player_id): ?string
{
    $statement = mysqli_prepare($connection, "SELECT COALESCE(DATE_FORMAT(created_at, '%e %b %Y'), 'unknown') FROM players WHERE id = ?");
    mysqli_stmt_bind_param($statement, 'i', $player_id);
    mysqli_stmt_execute($statement);
    return mysqli_fetch_row(mysqli_stmt_get_result($statement))[0] ?? null;
}

function average_score(mysqli $connection, int $player_id): ?float
{
    $statement = mysqli_prepare($connection, 'SELECT ROUND(AVG(score), 2) AS average FROM scores WHERE player_id = ?');
    mysqli_stmt_bind_param($statement, 'i', $player_id);
    mysqli_stmt_execute($statement);
    $average = mysqli_fetch_assoc(mysqli_stmt_get_result($statement))['average'];
    return $average === null ? null : (float) $average;
}

resume_session_if_exists();
$player_id = $_SESSION['player_id'] ?? null;
$player_name = $_SESSION['player_name'] ?? null;

try {
    $connection = connect_to_database();

    $joined = $player_id === null ? null : joined_on($connection, $player_id);
    if ($player_id !== null && $joined === null) {
        end_session();
        $player_id = null;
        $player_name = null;
    }
    // Release the session lock so a slow request doesn't hold up the next poll.
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();

    if (isset($_GET['replay'])) {
        $run = is_string($_GET['replay']) ? saved_run($connection, (int) $_GET['replay']) : null;
        if ($run === null) respond(404, ['error' => "that game can't be watched"]);
        respond(200, $run);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if ($player_id === null) respond(401, ['error' => 'log in to save your score']);
        $inputs = $_POST['inputs'] ?? '';
        $result = is_string($inputs) ? replay($inputs) : null;
        if ($result === null || $result['score'] === 0) respond(400, ['error' => "that score doesn't look right"]);
        save_score($connection, $player_id, $result['score'], $result['won'], ($_POST['mobile'] ?? '') === '1', $inputs);
    }

    $average = $player_id === null ? null : average_score($connection, $player_id);
    $best = $player_id === null ? null : best_score($connection, $player_id);
    $limit = isset($_GET['all']) ? ALL_LIMIT : TOP_LIMIT;
    $mine_id = $player_id ?? 0;
    respond(200, [
        'name' => $player_name,
        'average' => $average,
        'best' => $best,
        'joined' => $joined,
        'scores' => top_scores($connection, $mine_id, $limit),
        'winners' => winners($connection, $mine_id, $limit),
    ]);
} catch (mysqli_sql_exception) {
    respond(500, ['error' => 'the leaderboard is down']);
}
