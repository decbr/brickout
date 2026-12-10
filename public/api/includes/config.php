<?php
require dirname(__DIR__, 3) . '/config.secret.php';

const MAXIMUM_SCORE = 35;
const DISCORD_USER_AGENT = 'Brickout/1.0';

function connect_to_database(): mysqli
{
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $connection = mysqli_connect(DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD, DATABASE_NAME);
    mysqli_set_charset($connection, 'utf8mb4');
    return $connection;
}
