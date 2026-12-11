<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';

function return_to_game(): never
{
    header('Location: /');
    exit;
}

function request_discord(string $url, array $options): ?array
{
    $handle = curl_init($url);
    curl_setopt_array($handle, $options + [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_USERAGENT => DISCORD_USER_AGENT,
        CURLOPT_TIMEOUT => 10,
    ]);
    $body = curl_exec($handle);
    $status = curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    if ($body === false || $status !== 200) return null;
    $decoded = json_decode($body, true);
    return is_array($decoded) ? $decoded : null;
}

function clean_display_name(?string $name): string
{
    $visible = preg_replace('/[\x{0000}-\x{001F}\x{007F}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', '', $name ?? '');
    return mb_substr(trim($visible ?? ''), 0, 32);
}

start_session();

$expected_state = $_SESSION['oauth_state'] ?? '';
$received_state = $_GET['state'] ?? '';
$code = $_GET['code'] ?? '';
unset($_SESSION['oauth_state']);

$state_matches = is_string($received_state) && $expected_state !== '' && hash_equals($expected_state, $received_state);
if (isset($_GET['error']) || !$state_matches || !is_string($code) || $code === '') return_to_game();

$token = request_discord('https://discord.com/api/oauth2/token', [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
    CURLOPT_POSTFIELDS => http_build_query([
        'grant_type' => 'authorization_code',
        'code' => $code,
        'redirect_uri' => DISCORD_REDIRECT_URI,
        'client_id' => DISCORD_CLIENT_ID,
        'client_secret' => DISCORD_CLIENT_SECRET,
    ]),
]);
if (!is_string($token['access_token'] ?? null)) return_to_game();

$user = request_discord('https://discord.com/api/users/@me', [
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $token['access_token']],
]);
unset($token);

$discord_id = $user['id'] ?? null;
if (!is_string($discord_id) || !preg_match('/^\d{1,20}$/', $discord_id)) return_to_game();

$display_name = clean_display_name($user['global_name'] ?? null);
if ($display_name === '') $display_name = clean_display_name($user['username'] ?? null);
if ($display_name === '') $display_name = 'player';
$username = clean_display_name($user['username'] ?? null);
if ($username === '') $username = null;

try {
    $connection = connect_to_database();
    // LAST_INSERT_ID(id) makes mysqli_insert_id return the existing row's id on an update.
    $statement = mysqli_prepare($connection,
        'INSERT INTO players (discord_id, display_name, username) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), username = VALUES(username), id = LAST_INSERT_ID(id)');
    mysqli_stmt_bind_param($statement, 'sss', $discord_id, $display_name, $username);
    mysqli_stmt_execute($statement);
    $player_id = mysqli_insert_id($connection);
} catch (mysqli_sql_exception) {
    return_to_game();
}

session_regenerate_id(true);
$_SESSION['player_id'] = $player_id;
$_SESSION['player_name'] = $display_name;
return_to_game();
