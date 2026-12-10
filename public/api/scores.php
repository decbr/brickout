<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function save_score(mysqli $connection, int $player_id, int $score): void
{
    $statement = mysqli_prepare($connection, 'INSERT INTO scores (player_id, score) VALUES (?, ?)');
    mysqli_stmt_bind_param($statement, 'ii', $player_id, $score);
    mysqli_stmt_execute($statement);
}

// Each player's best score only, top 10.
function top_scores(mysqli $connection): array
{
    $statement = mysqli_prepare($connection,
        'SELECT players.display_name AS name, MAX(scores.score) AS best
         FROM scores JOIN players ON players.id = scores.player_id
         GROUP BY players.id, players.display_name
         ORDER BY best DESC, name
         LIMIT 10');
    mysqli_stmt_execute($statement);
    $rows = mysqli_fetch_all(mysqli_stmt_get_result($statement), MYSQLI_ASSOC);
    return array_map(fn(array $row) => ['name' => $row['name'], 'best' => (int) $row['best']], $rows);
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
        $score = filter_var($_POST['score'] ?? '', FILTER_VALIDATE_INT, [
            'options' => ['min_range' => 1, 'max_range' => MAXIMUM_SCORE],
        ]);
        if ($score === false) respond(400, ['error' => "that score doesn't look right"]);
        save_score($connection, $player_id, $score);
    }

    respond(200, ['name' => $player_name, 'scores' => top_scores($connection)]);
} catch (mysqli_sql_exception) {
    respond(500, ['error' => 'the leaderboard is down']);
}
