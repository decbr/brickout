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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, ['error' => 'use POST']);
if (!resume_session_if_exists() || !isset($_SESSION['player_id'])) respond(401, ['error' => 'log in to delete your account']);

try {
    $connection = connect_to_database();
    $statement = mysqli_prepare($connection, 'DELETE FROM players WHERE id = ?');
    mysqli_stmt_bind_param($statement, 'i', $_SESSION['player_id']);
    mysqli_stmt_execute($statement);
} catch (mysqli_sql_exception) {
    respond(500, ['error' => "couldn't delete your account right now"]);
}

end_session();
respond(200, ['deleted' => true]);
