<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';

start_session();
$_SESSION['oauth_state'] = bin2hex(random_bytes(16));

$query = http_build_query([
    'response_type' => 'code',
    'client_id' => DISCORD_CLIENT_ID,
    'scope' => 'identify',
    'state' => $_SESSION['oauth_state'],
    'redirect_uri' => DISCORD_REDIRECT_URI,
], '', '&', PHP_QUERY_RFC3986);

header('Location: https://discord.com/oauth2/authorize?' . $query);
exit;
