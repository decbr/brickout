<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';

if (resume_session_if_exists()) {
    $_SESSION = [];
    $cookie = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 3600,
        'path' => $cookie['path'],
        'httponly' => $cookie['httponly'],
        'samesite' => $cookie['samesite'],
        'secure' => $cookie['secure'],
    ]);
    session_destroy();
}

header('Location: /');
exit;
