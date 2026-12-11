<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';
require __DIR__ . '/includes/replay.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function save_score(mysqli $connection, int $player_id, int $score, bool $won): void
{
    $statement = mysqli_prepare($connection, 'INSERT INTO scores (player_id, score, won) VALUES (?, ?, ?)');
    $won_as_number = (int) $won;
    mysqli_stmt_bind_param($statement, 'iii', $player_id, $score, $won_as_number);
    mysqli_stmt_execute($statement);
}

// Everyone who has won, earliest first, with the date of their first win.
function winners(mysqli $connection): array
{
    $statement = mysqli_prepare($connection,
        "SELECT players.display_name AS name, DATE_FORMAT(MIN(scores.created_at), '%e %b %Y') AS first_won
         FROM scores JOIN players ON players.id = scores.player_id
         WHERE scores.won
         GROUP BY players.id, players.display_name
         ORDER BY MIN(scores.created_at), name
         LIMIT 10");
    mysqli_stmt_execute($statement);
    return mysqli_fetch_all(mysqli_stmt_get_result($statement), MYSQLI_ASSOC);
}

// Each player's best score only, top 10. Ties go to whoever reached that score first.
function top_scores(mysqli $connection): array
{
    $statement = mysqli_prepare($connection,
        'SELECT players.display_name AS name, bests.best
         FROM (SELECT player_id, MAX(score) AS best FROM scores GROUP BY player_id) AS bests
         JOIN scores ON scores.player_id = bests.player_id AND scores.score = bests.best
         JOIN players ON players.id = bests.player_id
         GROUP BY players.id, players.display_name, bests.best
         ORDER BY bests.best DESC, MIN(scores.created_at), name
         LIMIT 10');
    mysqli_stmt_execute($statement);
    $rows = mysqli_fetch_all(mysqli_stmt_get_result($statement), MYSQLI_ASSOC);
    return array_map(fn(array $row) => ['name' => $row['name'], 'best' => (int) $row['best']], $rows);
}

// Rounded to 2 decimal places; null when the player has no scores yet.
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
// Release the session lock so a slow request doesn't hold up the next poll.
if (session_status() === PHP_SESSION_ACTIVE) session_write_close();

try {
    $connection = connect_to_database();

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if ($player_id === null) respond(401, ['error' => 'log in to save your score']);
        // The score comes from replaying the inputs, never from the browser.
        $inputs = $_POST['inputs'] ?? '';
        $result = is_string($inputs) ? replay($inputs) : null;
        if ($result === null || $result['score'] === 0) respond(400, ['error' => "that score doesn't look right"]);
        save_score($connection, $player_id, $result['score'], $result['won']);
    }

    $average = $player_id === null ? null : average_score($connection, $player_id);
    respond(200, ['name' => $player_name, 'average' => $average, 'scores' => top_scores($connection), 'winners' => winners($connection)]);
} catch (mysqli_sql_exception) {
    respond(500, ['error' => 'the leaderboard is down']);
}
