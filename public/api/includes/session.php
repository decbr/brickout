<?php

function request_is_https(): bool
{
    return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
}

function configure_session(): void
{
    ini_set('session.use_strict_mode', '1');
    session_name('Brickout');
    session_set_cookie_params([
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => request_is_https(),
    ]);
}

function start_session(): void
{
    configure_session();
    session_start();
}

function resume_session_if_exists(): bool
{
    configure_session();
    if (!isset($_COOKIE[session_name()])) return false;
    session_start();
    return true;
}
